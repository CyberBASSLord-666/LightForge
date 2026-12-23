// Standalone, deterministic PCM fixtures. These exercise the note detector
// independently from SCNet and do not establish recognition accuracy on songs.
#include "../../native/melody.hpp"

#include <iostream>
#include <limits>
#include <random>
#include <tuple>

namespace {
using namespace lf;
using Audio = std::vector<Stereo>;
using Events = std::vector<MelodyEvent>;
using Frame = std::uint64_t;
constexpr double tau = 2 * std::numbers::pi;

void expect(bool ok, const char* label) {
    if (!ok) throw std::logic_error(label);
}

void rejects(auto task) {
    try { task(); } catch (const std::runtime_error&) { return; }
    throw std::logic_error("invalid input was accepted");
}

void feed(Melody& detector, Lane lane, std::span<const Stereo> audio, Frame start = 0) {
    while (!audio.empty()) {
        const auto count = std::min<std::size_t>(4096, audio.size());
        detector.write(lane, start, audio.first(count));
        start += count;
        audio = audio.subspan(count);
    }
}

Events detect(const Audio& audio) {
    Melody detector;
    feed(detector, Lane::other, audio);
    return detector.finish();
}

void validate(const Events& rows, Frame end) {
    expect(rows.size() <= 4096, "too many notes");
    Frame previous[2]{};
    for (std::size_t i = 0; i < rows.size(); ++i) {
        const auto& e = rows[i];
        expect(e.frame < end && (e.lane == 6 || e.lane == 7), "invalid time or lane");
        expect(e.strength >= 1 && e.strength <= 1000 && e.midi >= 30 && e.midi <= 96 &&
               e.pan >= -1000 && e.pan <= 1000, "invalid pitch, strength or pan");
        if (i) {
            const auto& p = rows[i-1];
            expect(std::tie(p.frame, p.lane) < std::tie(e.frame, e.lane), "unordered melody");
        }
        expect(e.frame >= previous[e.lane-6], "duplicate attack");
        previous[e.lane-6] = e.frame + rate * 9 / 100;
    }
}

void arrivals() {
    constexpr int notes[]{45, 47, 49, 54, 59, 66, 70, 74, 78, 84, 88, 91, 82, 72, 60, 52};
    constexpr unsigned period = 12007, offset = 4091;
    Audio voice(period * std::size(notes) + offset), chords(voice.size());
    double phase = 0;
    for (unsigned i = offset; i < voice.size(); ++i) {
        const int note = notes[(i-offset)/period];
        phase += tau * 440 * std::exp2((note-69)/12.) / rate;
        const float x = .12f * std::sin(phase);
        voice[i] = {x, -x};  // legato, opposite polarity
        if ((i-offset)%period < period*2/3) {
            const float y = x + .05f * (std::sin(phase*1.25) + std::sin(phase*1.5));
            chords[i] = {y, 0.f};
        }
    }
    Melody linear, mixed;
    feed(linear, Lane::vocals, voice);
    feed(linear, Lane::other, chords);
    constexpr std::size_t sizes[]{1, 4096, 287, 3, 987, 441, 700};
    for (std::size_t start = 0, i = 0; start < voice.size(); ++i) {
        const auto n = std::min(sizes[i % std::size(sizes)], voice.size() - start);
        mixed.write(Lane::other, start, std::span(chords).subspan(start, n));
        mixed.write(Lane::vocals, start, std::span(voice).subspan(start, n));
        start += n;
    }
    auto rows = linear.finish(), other = mixed.finish();
    validate(rows, voice.size());
    expect(std::equal(rows.begin(), rows.end(), other.begin(), other.end(),
        [](const auto& a, const auto& b) {
            return std::tie(a.frame,a.lane,a.strength,a.midi,a.pan) ==
                   std::tie(b.frame,b.lane,b.strength,b.midi,b.pan);
        }), "partition or lane order changed results");
    int matched[2]{};
    for (const auto& e : rows) {
        const int i = (int(e.frame) - int(offset) + int(period)/2) / int(period);
        expect(i >= 0 && i < int(std::size(notes)), "spurious final attack");
        expect(std::abs(int(e.frame)-int(offset+period*i)) <= int(rate/50), "timing outside one show frame");
        expect(e.pan == (e.lane == 6 ? 0 : -1000), "stereo energy mismatch");
        if (e.midi == notes[i]) ++matched[e.lane-6];
    }
    std::cout << "Legato " << matched[0] << ", chord roots " << matched[1] << " of "
              << std::size(notes) << " within 20 ms\n";
    expect(matched[0] >= 15 && matched[1] >= 14, "pitch coverage");
}

void repeated() {
    constexpr unsigned period = 9001, count = 16;
    Audio pulses((count-1)*period + rate/16);
    for (unsigned i=0; i<pulses.size(); ++i) {
        const float x = i%period < 4600 ? .17f*std::sin(tau*440*i/rate) : 0;
        pulses[i] = {0.f, x};
    }
    const auto events = detect(pulses);
    validate(events, pulses.size());
    expect(events.size() == count, "same-note articulation or end flush");
    for (unsigned j=0; j<count; ++j) {
        const auto& e = events[j];
        expect(e.pan == 1000 && e.midi == 69 && std::abs(int(e.frame)-int(period*j)) <= int(rate/50),
               "repeated pitch, pan or clock");
    }
}

void rejection() {
    Audio audio(6*rate);
    expect(detect(audio).empty(), "silence");
    std::mt19937 rng(82);
    for (int mode = 0; mode < 4; ++mode) {
        for (unsigned i = 0; i < audio.size(); ++i) {
            const double t = double(i) / rate, local = double(i%(rate/2)) / rate;
            const double noise = double(rng()) / rng.max() - .5;
            double v = 0;
            if (mode == 0) v = local < .10 ? noise : 0;
            if (mode == 1) v = noise * std::exp(-35*local);
            if (mode == 2) v = .4*std::sin(tau*(60*local-5*std::exp(-40*local)))*std::exp(-19*local);
            if (mode == 3) v = .1*std::sin(tau*440*t + 1.6*std::sin(tau*6*t));
            audio[i] = {float(v), float(v)};
        }
        auto rows = detect(audio);
        if (mode < 3) expect(rows.empty(), "noise or drum sweep became a melody");
        else expect(rows.size() == 1 && rows.front().midi == 69, "held vibrato chatter");
    }
}

void capacity() {
    // Exceed the per-lane and combined caps. Keep input memory constant.
    Melody detector;
    constexpr unsigned beats = 4200;
    Audio beat(rate/8);
    for (unsigned i=0; i<beat.size()*3/5; ++i) {
        float x = .1f * std::sin(tau*440*i/rate);
        beat[i] = {x,x};
    }
    for (unsigned i=0; i<beats; ++i) {
        feed(detector, Lane::vocals, beat, i*beat.size());
        if (!(i%2)) feed(detector, Lane::other, beat, i/2*beat.size());
    }
    auto rows = detector.finish();
    validate(rows, beats*beat.size());
    expect(rows.size() >= 2000, "excessive pruning");
    for (int lane : {6,7}) {
        const auto end = (lane==6 ? beats : beats/2) * beat.size();
        const auto near = [&](Frame t) {
            return std::any_of(rows.begin(), rows.end(), [&](const auto& e) {
                return e.lane == lane && e.frame >= t && e.frame < t+rate;
            });
        };
        expect(near(0) && near(end-rate), "lost first or last second under pressure");
    }
}

void malformed() {
    Melody detector;
    Audio block(1);
    rejects([&]{ detector.write(Lane::drums, 0, block); });
    rejects([&]{ detector.write(Lane::other, 1, block); });
    detector.write(Lane::other, 0, block);
    rejects([&]{ detector.write(Lane::other, 0, block); });
    for (float invalid : {std::numeric_limits<float>::quiet_NaN(),
                          std::numeric_limits<float>::infinity(), -17.f}) {
        block[0][0] = invalid;
        rejects([&]{ detector.write(Lane::vocals, 0, block); });
    }
    expect(detector.finish().empty(), "spurious attack in partial window");
    rejects([&]{ detector.finish(); });
    rejects([&]{ detector.write(Lane::other, 1, block); });
}
} // namespace

int main() {
    arrivals();
    repeated();
    rejection();
    malformed();
    capacity();
    std::cout << "PASS: stereo melody, partition invariance, repeated attacks, noise rejection, bounded output\n";
}
