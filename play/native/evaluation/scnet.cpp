// Shared Android and Linux SCNet provider. The caller verifies model bytes
// before construction. No runtime or graph is embedded in this library.
#include "../scnet.hpp"

#include <algorithm>
#include <cmath>
#include <complex>
#include <exception>
#include <thread>
#include <stdexcept>
#include <variant>
#include <vector>

#include "../scnet_fft.hpp"
#include "../scnet_workspace.hpp"

namespace lf {
namespace {
constexpr int window = 11 * rate, overlap = window / 4, step = window - overlap;
constexpr int fft = detail::StereoTransform::size, hop = 1024, bins = fft / 2 + 1, steps = 476;
constexpr int padded = (steps - 1) * hop, plane = bins * steps;
constexpr double scale = 1.0 / 64.0; // 1 / sqrt(4096), for both transforms
constexpr std::array<Lane, 4> order{Lane::drums, Lane::bass, Lane::other, Lane::vocals};
constexpr std::array<int64_t, 4> inputShape{1, 4, bins, steps};
constexpr std::array<int64_t, 4> outputShape{1, 16, bins, steps};
static_assert(rate == 44100 && padded >= window && step >= overlap);

void poll(const Output& out) {
    if (out.cancelled()) throw std::runtime_error("SCNet cancelled");
}

Ort::SessionOptions options() {
    Ort::SessionOptions o;
    o.SetIntraOpNumThreads(4).SetInterOpNumThreads(1);
    o.DisableCpuMemArena().DisableMemPattern();
    o.AddConfigEntry("session.use_env_allocators", "1");
    o.AddConfigEntry("session.force_spinning_stop", "1");
    o.SetGraphOptimizationLevel(GraphOptimizationLevel::ORT_ENABLE_ALL);
    return o;
}

void checkShape(const Ort::ConstTensorTypeAndShapeInfo& info, const std::array<int64_t,4>& expected) {
    const auto dims = info.GetShape();
    if (info.GetElementType() != ONNX_TENSOR_ELEMENT_DATA_TYPE_FLOAT ||
        !std::equal(dims.begin(), dims.end(), expected.begin(), expected.end()))
        throw std::runtime_error("SCNet tensor type or shape mismatch");
}

class Scnet final : public Provider {
    Ort::Env env{ORT_LOGGING_LEVEL_ERROR, "lf-scnet"};
    // C++ destroys members in reverse order. All session-owned tensors and
    // the session must be gone before unbinding the CPU workspace.
    detail::Workspace memory{env};
    Ort::Session session;
    Ort::RunOptions defaultRun{nullptr};
    Ort::RunOptions& run;
    WindowProgress progress;
    int windows = 0;
    detail::StereoTransform transform;
    std::vector<Stereo> pending;
    std::array<std::vector<Stereo>, 4> tail;
    // A synchronous Run is the last reader of the input spectrum.
    // Reuse those 14.9 MiB for both synthesis buffers after releasing the
    // input tensor. The variant belongs to this heap-allocated provider.
    using Spectrum = std::array<float, 4 * plane>;
    struct Synthesis {
        std::array<Stereo, window> pcm;
        std::array<std::complex<double>, window> sum;
    };
    static_assert(sizeof(Synthesis) <= sizeof(Spectrum));
    std::variant<std::monostate, Spectrum, Synthesis> scratch;
    std::uint64_t first = 0;
    bool finished = false;

    // The public graph consumes rectangular, centered, orthonormal STFTs,
    // with waveform padding *before* the centered reflect operation.
    // Pack both real channels into one complex FFT.
    void encode(Spectrum& spectrum, double mean, double deviation, const Output& out) {
        const int valid = static_cast<int>(pending.size());
        // Short tails have pure zero padding. A longer tail instead uses
        // reflected audio right up to the window boundary.
        const int active = valid > window / 2 ? steps : (valid + fft / 2 + hop - 1) / hop;
        for (int t = 0; t < active; ++t) {
            if ((t & 31) == 0) poll(out);
            for (int j = 0; j < fft; ++j) {
                int pos = t * hop - fft / 2 + j;
                if (pos < 0) pos = -pos;
                if (pos >= padded) pos = 2 * padded - 2 - pos;
                if (pos < window && pos >= valid && valid > window / 2)
                    pos = 2 * valid - 2 - pos;
                if (pos >= valid) transform.row[j] = 0.;
                else transform.row[j] = {static_cast<float>((pending[pos][0] - mean) / deviation),
                                         static_cast<float>((pending[pos][1] - mean) / deviation)};
            }
            transform.run(false);
            for (int f = 0; f < bins; ++f) {
                const int i = f * steps + t;
                const auto pair = transform.bin(f);
                for (int q = 0; q < 4; ++q)
                    spectrum[i + q * plane] = static_cast<float>(pair[q] * scale);
            }
        }
    }

    void decode(const float* spec, double deviation, const Output& out) {
        const int valid = static_cast<int>(pending.size());
        auto& [pcm, sum] = std::get<Synthesis>(scratch);
        std::fill_n(sum.begin(), valid, std::complex<double>{});
        for (int t = 0; t < steps; ++t) {
            if ((t & 31) == 0) poll(out);
            for (int f = 0; f < bins; ++f) {
                const int i = f * steps + t;
                const double lr = spec[i], li = spec[i + plane];
                const double rr = spec[i + 2 * plane], ri = spec[i + 3 * plane];
                if (!std::isfinite(lr) || !std::isfinite(li) || !std::isfinite(rr) || !std::isfinite(ri))
                    throw std::runtime_error("Invalid SCNet output");
                transform.put(f, lr, li, rr, ri);
            }
            const int start = t * hop - fft / 2;
            // Validate all bins above, but transform only audible rows.
            if (start >= valid) continue;
            transform.run(true);
            for (int j = std::max(0, -start); j < std::min(fft, valid - start); ++j)
                sum[start + j] += transform.row[j];
        }
        for (int i = 0; i < valid; ++i) {
            const int q = (i + fft / 2) / hop;
            const int count = std::min(q + 1, steps) - std::max(0, q - fft / hop + 1);
            pcm[i] = {static_cast<float>(sum[i].real() * (scale * deviation) / count),
                      static_cast<float>(sum[i].imag() * (scale * deviation) / count)};
            if (!std::isfinite(pcm[i][0]) || !std::isfinite(pcm[i][1]))
                throw std::runtime_error("Invalid SCNet PCM");
        }
    }

    void emit(int lane, bool final, Output& out) {
        auto& pcm = std::get<Synthesis>(scratch).pcm;
        auto& previous = tail[lane];
        if (first) {
            for (int i = 0; i < overlap; ++i) {
                const float t = static_cast<float>(i) / (overlap - 1);
                for (int c = 0; c < 2; ++c)
                    pcm[i][c] = std::lerp(previous[i][c], pcm[i][c], t);
            }
        }
        if (!final) previous.assign(pcm.begin() + step, pcm.end());
        const size_t size = final ? pending.size() : step;
        for (size_t i = 0; i < size; i += 4096) {
            poll(out);
            out.write(order[lane], first + i, {pcm.data() + i, std::min<size_t>(4096, size - i)});
        }
    }

    void process(bool final, Output& out) {
        poll(out);
        double mean = 0;
        for (const auto& p : pending) mean += (double(p[0]) + p[1]) * .5;
        mean /= pending.size();
        double mono = 0, stereo = 0;
        for (const auto& p : pending) {
            const double l = p[0] - mean, r = p[1] - mean;
            mono += (l + r) * (l + r) * .25;
            stereo += (l*l + r*r) * .5;
        }
        const double denom = static_cast<double>(std::max<size_t>(1, pending.size() - 1));
        if (stereo <= 1e-16 * denom) {
            auto& pcm = scratch.emplace<Synthesis>().pcm;
            for (int lane = 0; lane < 4; ++lane) {
                std::fill_n(pcm.begin(), overlap, Stereo{});
                emit(lane, final, out);
            }
            return;
        }
        // Use stereo energy when the two channels almost cancel in mono.
        const double deviation = std::sqrt((mono < 1e-4 * stereo ? stereo : mono) / denom) + 1e-8;
        // Value initialization also zeros all skipped STFT columns.
        auto& spectrum = scratch.emplace<Spectrum>();
        encode(spectrum, mean, deviation, out);
        auto cpu = Ort::MemoryInfo::CreateCpu(OrtArenaAllocator, OrtMemTypeDefault);
        auto in = Ort::Value::CreateTensor<float>(cpu, spectrum.data(), spectrum.size(),
                                                  inputShape.data(), inputShape.size());
        const char* inputNames[]{"mix_spec"};
        const char* outputNames[]{"stems_spec"};
        poll(out);
        // On Arm SME, ORT 1.25.1 caches convolution offsets on the calling
        // thread under a hash of the input samples. A song can otherwise
        // accumulate a new offset table per non-silent window. Bound the
        // cache lifetime while retaining the session, its worker pool and
        // the tensor workspace. Never call Java from the temporary thread.
        std::vector<Ort::Value> result;
        std::exception_ptr failure;
        std::thread([&] {
            try {
                result = session.Run(run, inputNames, &in, 1, outputNames, 1);
            } catch (...) {
                failure = std::current_exception();
            }
        }).join();
        if (failure) std::rethrow_exception(failure);
        poll(out);
        checkShape(result.at(0).GetTensorTypeAndShapeInfo().GetConst(), outputShape);
        const float* data = result.at(0).GetTensorData<float>();
        in = Ort::Value{nullptr};
        scratch.emplace<Synthesis>();
        for (int lane = 0; lane < 4; ++lane) {
            decode(data + lane * 4 * plane, deviation, out);
            emit(lane, final, out);
        }
    }

    void windowComplete(const Output& out) {
        poll(out);
        if (progress) progress(++windows);
        poll(out);
    }

    void checkModel() {
        if (session.GetInputCount() != 1 || session.GetOutputCount() != 1)
            throw std::runtime_error("Unexpected SCNet graph");
        checkShape(session.GetInputTypeInfo(0).GetTensorTypeAndShapeInfo(), inputShape);
        checkShape(session.GetOutputTypeInfo(0).GetTensorTypeAndShapeInfo(), outputShape);
        Ort::AllocatorWithDefaultOptions alloc;
        if (std::string(session.GetInputNameAllocated(0, alloc).get()) != "mix_spec" ||
            std::string(session.GetOutputNameAllocated(0, alloc).get()) != "stems_spec")
            throw std::runtime_error("Unexpected SCNet input or output names");
        pending.reserve(window);
    }
public:
    explicit Scnet(const char* path) : session(env, path, options()), run(defaultRun) {
        checkModel();
    }
    Scnet(std::span<const std::uint8_t> model, Ort::RunOptions& opts, WindowProgress notify)
        : session(env, model.data(), model.size(), options()), run(opts), progress(std::move(notify)) {
        checkModel();
    }
    const char* id() const override {
#if defined(LF_SCNET_MELODY) && LF_SCNET_MELODY
        return "scnet-982289314941-ort1251-w485100-s363825-v1-treble-v2-melody-v1";
#elif defined(LF_SCNET_DRUM_TREBLE) && LF_SCNET_DRUM_TREBLE
        return "scnet-982289314941-ort1251-w485100-s363825-v1-treble-v2";
#else
        return "scnet-982289314941-ort1251-w485100-s363825-v1";
#endif
    }
    unsigned lanes() const override {
        return mask(Lane::drums) | mask(Lane::bass) | mask(Lane::other) | mask(Lane::vocals);
    }
    void push(std::span<const Stereo> samples, bool final, Output& out) override {
        if (finished || samples.empty() || samples.size() > 4096)
            throw std::invalid_argument("Invalid SCNet input block");
        poll(out);
        for (const auto& s : samples)
            if (!std::isfinite(s[0]) || !std::isfinite(s[1]))
                throw std::invalid_argument("Non-finite SCNet input");
        // Hold a complete window until another sample proves it is non-final.
        while (!samples.empty()) {
            if (pending.size() == window) {
                process(false, out);
                windowComplete(out);
                pending.erase(pending.begin(), pending.begin() + step);
                first += step;
            }
            const size_t n = std::min(samples.size(), window - pending.size());
            pending.insert(pending.end(), samples.begin(), samples.begin() + n);
            samples = samples.subspan(n);
        }
        if (final) {
            finished = true;
            process(true, out);
            windowComplete(out);
        }
    }
};
} // namespace

std::unique_ptr<Provider> scnet(std::span<const std::uint8_t> model,
                                Ort::RunOptions& run, WindowProgress progress) {
    if (model.size() != 12900277 || Ort::GetVersionString() != "1.25.1")
        throw std::invalid_argument("Unexpected SCNet model size or ONNX Runtime version");
    return std::make_unique<Scnet>(model, run, std::move(progress));
}

std::unique_ptr<Provider> scnet(const char* modelPath) {
    if (!modelPath || !*modelPath) throw std::invalid_argument("SCNet requires a verified model path");
    if (Ort::GetVersionString() != "1.25.1") throw std::runtime_error("Expected ONNX Runtime 1.25.1");
    return std::make_unique<Scnet>(modelPath);
}
} // namespace lf
