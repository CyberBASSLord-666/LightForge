#pragma once
#include <array>
#include <cstdint>
#include <functional>
#include <memory>
#include <span>
#include <string>

namespace lf {
constexpr unsigned rate = 44100;
using Stereo = std::array<float, 2>;
enum class Lane { mix, drums, kick, snare, hat, bass, vocals, other };
constexpr unsigned mask(Lane lane) { return 1u << static_cast<unsigned>(lane); }

// An adapter converts its native buffers and compensates its own measured delay.
// Output is borrowed only during write(). Each declared lane must start at zero,
// remain contiguous and cover exactly the input length after final flush.
struct Output {
    virtual void write(Lane lane, std::uint64_t first, std::span<const Stereo> frames) = 0;
    virtual bool cancelled() const = 0;
    virtual ~Output() = default;
};

struct Provider {
    virtual const char* id() const = 0;  // stable engine/model/config revision
    virtual unsigned lanes() const = 0;
    // A fresh instance processes one track on one thread. A push can emit
    // zero or many output buffers. The final nonempty push must drain the SDK.
    virtual void push(std::span<const Stereo> frames, bool final, Output& out) = 0;
    virtual ~Provider() = default;
};

using Cancel = std::function<bool()>;
std::unique_ptr<Provider> mix();
std::string analyze(const char* path, Provider& provider, const Cancel& cancel = {});
} // namespace lf
