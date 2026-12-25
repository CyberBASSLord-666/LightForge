// Standalone provider contract tests. Run with a canonical stereo PCM16 WAV.
#include "../../native/cues.hpp"

#include <algorithm>
#include <charconv>
#include <filesystem>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <string_view>
#include <utility>
#include <vector>

namespace {
using namespace lf;
using Frame = std::uint64_t;
using Block = std::span<const Stereo>;
using Push = std::function<void(Block, bool, Output&)>;

void expect(bool ok, const char* label) {
    if (!ok) throw std::logic_error(label);
}

struct Adapter final : Provider {
    const char* name;
    unsigned bits;
    Push run;
    Adapter(const char* id, unsigned lanes, Push fn) : name(id), bits(lanes), run(std::move(fn)) {}
    const char* id() const override { return name; }
    unsigned lanes() const override { return bits; }
    void push(Block b, bool final, Output& out) override { run(b, final, out); }
};

void reject(const char* path, Provider& provider, const char* label, Cancel cancel = {}) {
    try {
        analyze(path, provider, cancel);
    } catch (const std::runtime_error&) {
        return;
    }
    throw std::logic_error(label);
}

void checkMix(const char* path, Frame total) {
    auto original = mix();
    const auto baseline = analyze(path, *original);
    Frame offset = 0;
    bool drained = false;
    Adapter split(original->id(), mask(Lane::mix), [&](Block b, bool final, Output& out) {
        expect(!drained && !b.empty(), "empty or repeated final push");
        while (!b.empty()) {
            const auto n = std::min<std::size_t>(b.size(), 113);
            out.write(Lane::mix, offset, b.first(n));
            offset += n;
            b = b.subspan(n);
        }
        expect(final == (offset == total), "incorrect final flag");
        drained = final;
    });
    expect(analyze(path, split) == baseline && drained, "mix changed across partitions");
}

// Emit the same three synthetic impulses with different latency on each lane.
// The last sample exercises the detector's incomplete final window.
std::string render(const char* path, Frame total, bool delayed) {
    Frame fed = 0;
    const auto paired = std::min<Frame>(4095, total / 2);
    struct Signal { Lane lane; Frame lag, impulse; Stereo value; Frame sent = 0; };
    Signal signals[] = {
        {Lane::hat, total, total - 1, {0, 1}},
        {Lane::snare, 97, paired, {1, 0}},
        {Lane::kick, 4410, paired, {1, -1}}
    };
    Adapter stems("test.stems-1", mask(Lane::kick) | mask(Lane::snare) | mask(Lane::hat),
        [&](Block b, bool final, Output& out) {
            fed += b.size();
            for (auto& s : signals) {
                const Frame end = delayed && !final ? fed - std::min(fed, s.lag) : fed;
                while (s.sent < end) {
                    const auto n = std::min<Frame>(end - s.sent, delayed ? 173 : 4096);
                    std::array<Stereo, 4096> buffer;
                    std::fill_n(buffer.begin(), n, Stereo{});
                    if (s.sent <= s.impulse && s.impulse < s.sent + n)
                        buffer[s.impulse - s.sent] = s.value;
                    out.write(s.lane, s.sent, std::span(buffer).first(n));
                    s.sent += n;
                }
            }
        });
    auto result = analyze(path, stems);
    std::string_view rest(result);
    auto consume = [&](const std::string& token) {
        expect(rest.starts_with(token), "incorrect impulse timing, ordering, pan or metadata");
        rest.remove_prefix(token.size());
    };
    consume(R"({"version":1,"provider":"test.stems-1","rate":44100,"frames":)" +
            std::to_string(total) + R"(,"lanes":28,"events":[)");
    auto hit = [&](Frame at, Lane lane, int pan) {
        consume("[" + std::to_string(at) + "," + std::to_string(unsigned(lane)) + ",");
        int weight = 0;
        const auto parsed = std::from_chars(rest.data(), rest.data() + rest.size(), weight);
        expect(parsed.ec == std::errc{} && weight > 0 && weight <= 1000, "invalid attack weight");
        rest.remove_prefix(parsed.ptr - rest.data());
        consume("," + std::to_string(pan) + "]");
    };
    hit(paired, Lane::kick, 0);
    consume(",");
    hit(paired, Lane::snare, -1000);
    consume(",");
    hit(total - 1, Lane::hat, 1000);
    expect(rest == "]}", "unexpected extra events");
    return result;
}

// Seven lanes do not divide the transfer budget evenly. At 40 ms spacing
// this input used to lose five of the final seven simultaneous events.
void dense(const char* path) {
    Frame first = 0;
    constexpr unsigned bits = 127;
    Adapter all("dense", bits, [&](Block b, bool, Output& out) {
        for (unsigned i = 0; i < 7; ++i) out.write(static_cast<Lane>(i), first, b);
        first += b.size();
    });
    const auto result = analyze(path, all);
    const auto count = std::count(result.begin(), result.end(), '[') - 1;
    expect(count > 4000 && count <= 8192 && count % 7 == 0, "partial group at event cap");
    for (unsigned i = 0; i < 7; ++i) {
        const auto last = std::string("[2063880,") + std::to_string(i) + ",";
        expect(result.find(last) != std::string::npos, "missing final lane at event cap");
    }
}

void malformed(const char* path) {
    constexpr auto drums = mask(Lane::drums);
    auto noPush = [](Block, bool, Output&) { throw std::logic_error("invalid provider started"); };
    const std::string longName(81, 'a');
    for (const char* id : std::array<const char*, 4>{nullptr, "", "quoted\"", longName.c_str()}) {
        Adapter bad(id, drums, noPush);
        reject(path, bad, "invalid id");
    }
    for (unsigned bits : {0u, drums | 256u}) {
        Adapter bad("bad", bits, noPush);
        reject(path, bad, "invalid lane mask");
    }
    // Rejection must happen during the write. A later failure for an
    // incomplete stream would otherwise hide an accepted invalid buffer.
    auto invalidWrite = [&](const char* label, Push write) {
        Adapter bad("bad", drums, [&](Block b, bool final, Output& out) {
            write(b, final, out);
            throw std::logic_error(label);
        });
        reject(path, bad, label);
    };
    invalidWrite("empty output", [](Block, bool, Output& o) { o.write(Lane::drums, 0, {}); });
    for (Lane lane : {Lane::bass, static_cast<Lane>(99)})
        invalidWrite("undeclared lane", [lane](Block b, bool, Output& o) { o.write(lane, 0, b); });
    for (Frame at : {Frame{0}, Frame{2}, std::numeric_limits<Frame>::max()})
        invalidWrite("repeated, missing or wrapped time", [at](Block b, bool, Output& o) {
            o.write(Lane::drums, 0, b.first(1));
            o.write(Lane::drums, at, b.first(1));
        });
    invalidWrite("uncompensated delay", [](Block b, bool, Output& o) {
        o.write(Lane::drums, 97, b.first(1));
    });
    invalidWrite("future output", [](Block b, bool, Output& o) {
        std::vector<Stereo> tooMany(b.size() + 1);
        o.write(Lane::drums, 0, tooMany);
    });
    for (float x : {16.01f, -17.f, std::numeric_limits<float>::infinity(),
                    std::numeric_limits<float>::quiet_NaN()}) {
        invalidWrite("invalid sample", [x](Block, bool, Output& o) {
            const Stereo sample{0, x};
            o.write(Lane::drums, 0, Block(&sample, 1));
        });
    }
    for (bool missingLane : {false, true}) {
        Frame cursor = 0;
        Adapter shortStream("short", missingLane ? drums | mask(Lane::bass) : drums,
            [&](Block b, bool final, Output& o) {
                if (final && !missingLane) b = b.first(b.size() - 1);
                if (!b.empty()) o.write(Lane::drums, cursor, b);
                cursor += b.size();
            });
        reject(path, shortStream, missingLane ? "missing lane" : "missing final sample");
    }
}

void cancellation(const char* path) {
    bool stop = true;
    Adapter early("early", mask(Lane::mix), [](Block, bool, Output&) {
        throw std::logic_error("cancelled provider started");
    });
    reject(path, early, "cancel before first push", [&] { return stop; });
    stop = false;
    Adapter active("active", mask(Lane::mix), [&](Block b, bool, Output& o) {
        stop = true;
        expect(o.cancelled(), "provider cannot see cancellation");
        o.write(Lane::mix, 0, b);
        throw std::logic_error("cancelled output accepted");
    });
    reject(path, active, "cancel during write", [&] { return stop; });
    expect(stop, "active cancellation was not tested");
    stop = false;
    Frame cursor = 0;
    Adapter late("late", mask(Lane::mix), [&](Block b, bool final, Output& o) {
        o.write(Lane::mix, cursor, b);
        cursor += b.size();
        stop = final;
    });
    reject(path, late, "published after final cancellation", [&] { return stop; });
    expect(stop, "final cancellation was not tested");
}
} // namespace

int main(int argc, char** argv) {
    if (argc != 2 && argc != 3) return 2;
    try {
        const char* path = argv[1];
        const auto size = std::filesystem::file_size(path);
        expect(size >= 48, "input has no stereo PCM");
        const auto total = (size - 44) / 4;
        checkMix(path, total);
        expect(render(path, total, false) == render(path, total, true), "buffering changed cues");
        malformed(path);
        cancellation(path);
        if (argc == 3) dense(argv[2]);
        std::cout << "PASS: native cue timing, fragmentation, provider failures and cancellation\n";
    } catch (const std::exception& e) {
        std::cerr << "FAIL: " << e.what() << '\n';
        return 1;
    }
}
