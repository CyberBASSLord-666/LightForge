// PCM stays on the native thread. Only validated, source-clock events leave it.
#include "cues.hpp"
#if defined(LF_SCNET_MELODY) && LF_SCNET_MELODY
#include "melody.hpp"
#endif

#include <algorithm>
#include <bit>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <stdexcept>
#include <vector>

namespace lf {
namespace {
using Frame = std::uint64_t;
constexpr std::size_t maxEvents = 8192;
constexpr unsigned knownLanes = (mask(Lane::other) << 1) - 1;
using Bytes = unsigned char;

void check(bool ok) {
    if (!ok) throw std::runtime_error("Invalid PCM or incomplete cue stream");
}
unsigned u16(const Bytes* p) { return p[0] | (unsigned(p[1]) << 8); }
unsigned u32(const Bytes* p) { return u16(p) | (u16(p + 2) << 16); }
float sample(const Bytes* p) { return std::bit_cast<std::int16_t>(std::uint16_t(u16(p))) / 32768.f; }

class Mixture final : public Provider {
    Frame cursor = 0;
public:
    const char* id() const override { return "stereo-attack-v2"; }
    unsigned lanes() const override { return mask(Lane::mix); }
    void push(std::span<const Stereo> frames, bool, Output& out) override {
        out.write(Lane::mix, cursor, frames);
        cursor += frames.size();
    }
};

struct Event {
    Frame frame;
    unsigned lane;
    int weight;
    int pan;
};

// Each lane has its own adaptive envelope. Work in 2 ms windows. Stereo
// power avoids cancelling out-of-phase attacks when summing the channels.
// Capture the first significant sample of a rising window, not its peak.
class Detector {
    static constexpr unsigned hop = 88;
    unsigned count = 0;
    double left = 0, right = 0;
    float prior = 0, floor = 0;
    std::array<float, hop> peaks{};
public:
    Frame cursor = 0;
    std::vector<Event> events;

    void flush(unsigned lane, Frame spacing) {
        if (!count) return;
        const auto rms = float(std::sqrt((left + right) / (2 * count)));
        const float reference = std::max({.0015f, floor, prior * .85f});
        if (rms > .004f && rms > 1.8f * reference) {
            unsigned first = 0;
            while (first + 1 < count && peaks[first] < rms * .32f) ++first;
            const int weight = int(std::lround(1000 * std::min(1.f, (1 - reference / rms) *
                (.65f + .35f * std::min(1.f, rms / .08f)))));
            const int pan = int(std::lround(1000 * (right - left) / (right + left)));
            const Event hit{cursor - count + first, lane, weight, pan};
            if (events.empty() || hit.frame - events.back().frame >= spacing) {
                events.push_back(hit);
            } else if (hit.frame - events.back().frame < rate / 100) {
                // A ramp can cross several windows. Its first attack owns time.
                if (weight > events.back().weight) {
                    events.back().weight = weight;
                    events.back().pan = pan;
                }
            } else if (weight > events.back().weight) events.back() = hit;
        }
        floor += (rms - floor) * (rms > floor ? .12f : .042f);
        prior = rms;
        count = 0;
        left = right = 0;
    }
    void add(Stereo pair, unsigned lane, Frame spacing) {
        const float peak = std::max(std::abs(pair[0]), std::abs(pair[1]));
        check(std::isfinite(pair[0]) && std::isfinite(pair[1]) && peak <= 16);
        left += pair[0] * pair[0];
        right += pair[1] * pair[1];
        peaks[count++] = peak;
        ++cursor;
        if (count == hop) flush(lane, spacing);
    }
};

class Timeline final : public Output {
#if defined(LF_SCNET_MELODY) && LF_SCNET_MELODY
    Melody melody;
#endif
    std::array<Detector, 8> lanes{};
    // A quiet, bright attack can be hidden under a sustained lower note.
    // In SCNet QA, apply the same independent envelope to the separated
    // drum stream only. Do not label treble as a specific piece of the kit.
#if defined(LF_SCNET_DRUM_TREBLE) && LF_SCNET_DRUM_TREBLE
    const Lane trebleLane;
#else
    static constexpr Lane trebleLane = Lane::mix;
#endif
    Detector treble;
    Stereo prior{}, older{};

    void addTreble(Stereo pair) {
        Stereo high;
        for (unsigned c = 0; c < 2; ++c)
            high[c] = .25f * (pair[c] - 2.f * prior[c] + older[c]);
        older = prior;
        prior = pair;
        treble.add(high, unsigned(trebleLane), spacing);
    }

    void mergeTreble(std::vector<Event>& ordered, const std::vector<Event>& broadband) {
        treble.flush(unsigned(trebleLane), spacing);
        // Fill only unclaimed time in this lane. Keep all broadband hits
        // in place and limit the strength of treble-only additions.
        auto next = broadband.begin();
        for (auto hit : treble.events) {
            if (hit.weight < 480) continue;
            while (next != broadband.end() && next->frame + spacing <= hit.frame) ++next;
            if (next != broadband.end() && next->frame < hit.frame + spacing) continue;
            hit.weight = std::min(hit.weight, 650);
            ordered.push_back(hit);
        }
    }
    const Cancel& cancel;
    const Frame total;
    const unsigned declared;
    const Frame spacing;

    static Frame spacingFor(Frame length, unsigned bits) {
        check(bits && !(bits & ~knownLanes));
        // Reserve whole rows per lane before thinning. A shared resize after
        // sorting can split a simultaneous final attack across lanes.
        const auto perLane = maxEvents / std::popcount(bits);
        return std::max<Frame>(rate / 25, (length + perLane - 1) / perLane);
    }
public:
    Frame fed = 0;
    Timeline(Frame size, unsigned bits, const Cancel& stop)
        :
#if defined(LF_SCNET_DRUM_TREBLE) && LF_SCNET_DRUM_TREBLE
          trebleLane((bits & mask(Lane::mix)) ? Lane::mix : Lane::drums),
#endif
          cancel(stop), total(size), declared(bits), spacing(spacingFor(size, bits)) {}
    bool cancelled() const override { return cancel && cancel(); }
    void write(Lane lane, Frame first, std::span<const Stereo> frames) override {
        const auto index = static_cast<unsigned>(lane);
        check(index < lanes.size() && (declared & mask(lane)));
        auto& state = lanes[index];
        check(first == state.cursor && first <= fed && !frames.empty() && frames.size() <= fed - first);
        for (auto frame : frames) {
            if (!(state.cursor % 4096) && cancelled()) throw std::runtime_error("Cancelled");
            state.add(frame, index, spacing);
            if (lane == trebleLane) addTreble(frame);
        }
#if defined(LF_SCNET_MELODY) && LF_SCNET_MELODY
        if (lane == Lane::vocals || lane == Lane::other) {
            while (!frames.empty()) {
                if (cancelled()) throw std::runtime_error("Cancelled");
                const auto block = frames.first(std::min<std::size_t>(frames.size(), 4096));
                melody.write(lane, first, block);
                first += block.size();
                frames = frames.subspan(block.size());
            }
        }
#endif
    }
    std::string finish(const std::string& engine) {
        check(fed == total && !cancelled());
        std::vector<Event> ordered;
        for (unsigned i = 0; i < lanes.size(); ++i) {
            if (!(declared & (1u << i))) continue;
            auto& lane = lanes[i];
            check(lane.cursor == total);
            lane.flush(i, spacing);
            if (i == unsigned(trebleLane)) mergeTreble(ordered, lane.events);
            ordered.insert(ordered.end(), lane.events.begin(), lane.events.end());
        }
        std::sort(ordered.begin(), ordered.end(), [](auto a, auto b) {
            return a.frame != b.frame ? a.frame < b.frame : a.lane < b.lane;
        });
        check(ordered.size() <= maxEvents);
        std::string result = R"({"version":1,"provider":")" + engine +
            R"(","rate":44100,"frames":)" + std::to_string(total) +
            R"(,"lanes":)" + std::to_string(declared) + R"(,"events":[)";
        for (const auto& hit : ordered) {
            if (result.back() != '[') result += ',';
            result += '[' + std::to_string(hit.frame) + ',' + std::to_string(hit.lane) +
                ',' + std::to_string(hit.weight) + ',' + std::to_string(hit.pan) + ']';
        }
#if defined(LF_SCNET_MELODY) && LF_SCNET_MELODY
        if (declared & (mask(Lane::vocals) | mask(Lane::other))) {
            result += R"(],"melody":[)";
            for (const auto& note : melody.finish()) {
                check(note.frame < total && (note.lane == 6 || note.lane == 7) &&
                      note.strength > 0 && note.strength <= 1000 && note.midi >= 30 &&
                      note.midi <= 96 && std::abs(note.pan) <= 1000);
                if (result.back() != '[') result += ',';
                result += '[' + std::to_string(note.frame) + ',' + std::to_string(note.lane) +
                    ',' + std::to_string(note.strength) + ',' + std::to_string(note.midi) +
                    ',' + std::to_string(note.pan) + ']';
            }
        }
#endif
        return result + "]}";
    }
};
} // namespace

std::unique_ptr<Provider> mix() { return std::make_unique<Mixture>(); }

std::string analyze(const char* path, Provider& provider, const Cancel& cancel) {
    const auto name = provider.id();
    check(path && name);
    const std::string engine(name);
    check(!engine.empty() && engine.size() <= 80 &&
          engine.find_first_not_of("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-") == std::string::npos);
    std::unique_ptr<FILE, int (*)(FILE*)> source(std::fopen(path, "rb"), &std::fclose);
    check(bool(source));
    // Only LightForge's canonical private PCM16 playback file is accepted.
    Bytes h[44];
    check(std::fread(h, 1, sizeof(h), source.get()) == sizeof(h));
    const auto size = u32(h + 40);
    check(!std::memcmp(h, "RIFF", 4) && !std::memcmp(h + 8, "WAVEfmt ", 8) &&
          u32(h + 16) == 16 && u16(h + 20) == 1 && u16(h + 22) == 2 &&
          u32(h + 24) == rate && u32(h + 28) == rate * 4 && u16(h + 32) == 4 &&
          u16(h + 34) == 16 && !std::memcmp(h + 36, "data", 4) && size &&
          size % 4 == 0 && size / 4 <= rate * 14400 && u32(h + 4) == size + 36);
    const Frame length = size / 4;
    Timeline output(length, provider.lanes(), cancel);
    std::array<Stereo, 4096> block{};
    std::array<Bytes, 4096 * 4> bytes{};
    while (output.fed < length) {
        if (output.cancelled()) throw std::runtime_error("Cancelled");
        const auto n = std::min<Frame>(length - output.fed, block.size());
        check(std::fread(bytes.data(), 4, n, source.get()) == n);
        for (std::size_t i = 0; i < n; ++i)
            block[i] = {sample(&bytes[4 * i]), sample(&bytes[4 * i + 2])};
        output.fed += n;
        provider.push(std::span(block).first(n), output.fed == length, output);
    }
    check(std::fgetc(source.get()) == EOF && !std::ferror(source.get()));
    return output.finish(engine);
}
} // namespace lf
