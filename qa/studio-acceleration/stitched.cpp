// Offline comparator. Run only after verifying both checkpoint trees with
// full-song/run.sh. No model runtime or audio outside the local test directory.
#include <algorithm>
#include <bit>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <numbers>
#include <vector>

namespace {
static_assert(std::endian::native == std::endian::little && sizeof(float) == 4);
constexpr int rate = 44100, stride = rate * 5, margin = rate * 3 / 2;
constexpr int core = stride * 2, span = core + margin * 2, frame = rate / 50;

void require(bool ok) {
    if (!ok) {
        std::fputs("Invalid input, checkpoint, or stitched stream\n", stderr);
        std::exit(1);
    }
}

// Rank the whole song to avoid counting an event twice across a window
// boundary. Ties resolve to the earlier frame. Partial frames affect L2 only.
std::vector<int> landmarks(const std::vector<double>& power) {
    std::vector<std::pair<double, int>> rises;
    for (int i = 1; i < static_cast<int>(power.size()); ++i) {
        double rise = std::sqrt(power[i]) - std::sqrt(power[i - 1]);
        if (rise > 0) rises.emplace_back(-rise, i);
    }
    std::sort(rises.begin(), rises.end());
    std::vector<bool> blocked(power.size());
    std::vector<int> selected;
    const auto limit = (power.size() * 12 + 499) / 500;
    for (auto [rank, i] : rises) {
        if (blocked[i]) continue;
        selected.push_back(i);
        if (selected.size() == limit) break;
        for (int j = std::max(0, i - 5); j <= i + 5 && j < int(power.size()); ++j)
            blocked[j] = true;
    }
    std::sort(selected.begin(), selected.end());
    return selected;
}

struct Metrics {
    double energy[2]{}, error{}, dot{}, block[2]{};
    int fill{};
    std::vector<double> power[2];

    void add(double x, double y) {
        require(std::isfinite(x) && std::isfinite(y));
        dot += x * y;
        error += (x - y) * (x - y);
        energy[0] += x * x;
        energy[1] += y * y;
        block[0] += x * x;
        block[1] += y * y;
        if (++fill == frame) {
            for (int arm : {0, 1}) {
                power[arm].push_back(block[arm]);
                block[arm] = 0;
            }
            fill = 0;
        }
    }

    void report() const {
        auto cpu = landmarks(power[0]), htp = landmarks(power[1]);
        int exact = 0, near = 0;
        for (int i : cpu) {
            auto hit = std::lower_bound(htp.begin(), htp.end(), i - 1);
            if (hit != htp.end() && *hit <= i + 1) {
                ++near; // at least six frames between picks, so matches are unique
                if (*hit == i) ++exact;
            }
        }
        std::printf(R"({"relativeL2":%.10g,"cosine":%.10g,"cpuPeaks":%zu,"htpPeaks":%zu,"exact":%d,"within20":%d})",
                    std::sqrt(error / energy[0]), dot / std::sqrt(energy[0] * energy[1]),
                    cpu.size(), htp.size(), exact, near);
    }
};

float input[2][2][span], tail[2][2][stride];
double weights[stride];

void read(int arm, const char* path, int index) {
    char name[1024];
    const int length = std::snprintf(name, sizeof(name), "%s/%d.pcm", path, index);
    require(length > 0 && length < int(sizeof(name)));
    FILE* f = std::fopen(name, "rb");
    require(f && std::fread(input[arm], sizeof(input[arm]), 1, f) == 1);
    require(std::fgetc(f) == EOF && !std::ferror(f));
    require(std::fclose(f) == 0);
}
} // namespace

int main(int argc, char** argv) {
    require(argc == 4);
    char* end = nullptr;
    long samples = std::strtol(argv[1], &end, 10);
    require(*end == 0 && samples > 0 && samples <= 14401L * rate);
    for (int i = 0; i < stride; ++i)
        weights[i] = .5 - .5 * std::cos(std::numbers::pi * (i + .5) / stride);
    Metrics streams[2];
    int index = 0;
    for (long left = samples; left > 0; ++index) {
        read(0, argv[2], index);
        read(1, argv[3], index);
        int count = left > core ? stride : static_cast<int>(left);
        for (int h : {0, 1}) {
            for (int i = 0; i < count; ++i) {
                float mixed[2];
                for (int a : {0, 1}) {
                    auto x = input[a][h][margin + i];
                    mixed[a] = index && i < stride ?
                        float(tail[a][h][i] * (1 - weights[i]) + x * weights[i]) : x;
                }
                streams[h].add(mixed[0], mixed[1]);
            }
            if (left > core) for (int a : {0, 1})
                std::memcpy(tail[a][h], input[a][h] + margin + stride, sizeof(tail[a][h]));
        }
        left -= count;
    }
    for (const auto& stream : streams) require(stream.energy[0] > 0 && stream.energy[1] > 0);
    std::printf(R"({"samplesPerStream":%ld,"passages":%d,"vocals":)", samples, index);
    streams[0].report();
    std::printf(R"(,"accompaniment":)");
    streams[1].report();
    std::puts("}");
}
