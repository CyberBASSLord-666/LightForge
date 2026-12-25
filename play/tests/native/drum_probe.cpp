// Supply exactly the same samples to every lane. Any differences must come
// from the detector alone. Deliberately vary the provider's block partitions.
#include "../../native/cues.hpp"

#include <algorithm>
#include <iostream>
#include <stdexcept>

namespace {
using namespace lf;
class Probe final : public Provider {
    std::uint64_t frame = 0;
    const std::size_t split;
public:
    explicit Probe(std::size_t n) : split(n) {}
    const char* id() const override { return "test.copy"; }
    unsigned lanes() const override {
        return mask(Lane::drums) | mask(Lane::bass) | mask(Lane::vocals) | mask(Lane::other);
    }

    void push(std::span<const Stereo> samples, bool, Output& out) override {
        while (!samples.empty()) {
            const auto n = std::min(samples.size(), split);
            for (Lane lane : {Lane::other, Lane::drums, Lane::vocals, Lane::bass})
                out.write(lane, frame, samples.first(n));
            samples = samples.subspan(n);
            frame += n;
        }
    }
};
} // namespace

int main(int argc, char** argv) {
    if (argc != 2) return 2;
    Probe regular(4096), fragmented(73);
    auto stereo = lf::mix();
    const auto four = lf::analyze(argv[1], regular);
    if (four != lf::analyze(argv[1], fragmented)) throw std::logic_error("Detector is partition dependent");
    std::cout << four << '\n' << lf::analyze(argv[1], *stereo) << '\n';
}
