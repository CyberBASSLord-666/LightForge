// Shared Android and Linux SCNet provider. The caller verifies model bytes
// before construction. No runtime or graph is embedded in this library.
#include "../scnet.hpp"

#include <algorithm>
#include <cmath>
#include <complex>
#include <numbers>
#include <stdexcept>
#include <vector>

namespace lf {
namespace {
constexpr int window = 11 * rate, overlap = window / 4, step = window - overlap;
constexpr int fft = 4096, hop = 1024, bins = fft / 2 + 1, steps = 476;
constexpr int padded = (steps - 1) * hop, plane = bins * steps;
constexpr double scale = 1.0 / 64.0; // 1 / sqrt(4096), for both transforms
constexpr std::array<Lane, 4> order{Lane::drums, Lane::bass, Lane::other, Lane::vocals};
constexpr std::array<int64_t, 4> inputShape{1, 4, bins, steps};
constexpr std::array<int64_t, 4> outputShape{1, 16, bins, steps};
static_assert(rate == 44100 && padded >= window && step >= overlap);

void poll(const Output& out) {
    if (out.cancelled()) throw std::runtime_error("SCNet cancelled");
}

// Shared fixed-size transform keeps Android and Linux on the same signal path.
class Transform {
    using Complex = std::complex<double>;
    std::array<Complex, fft / 2> roots{};
    std::array<int, fft> reversal{};
public:
    std::array<Complex, fft> row{};
    Transform() {
        for (int i = 0; i < fft / 2; ++i)
            roots[i] = std::polar(1., -2. * std::numbers::pi * i / fft);
        for (int i = 1; i < fft; ++i)
            reversal[i] = (reversal[i / 2] >> 1) | ((i & 1) * (fft / 2));
    }
    void run(bool inverse) {
        for (int i = 0; i < fft; ++i)
            if (i < reversal[i]) std::swap(row[i], row[reversal[i]]);
        for (int stride = 2; stride <= fft; stride *= 2) {
            for (int pos = 0; pos < fft; pos += stride) {
                for (int j = 0; j < stride / 2; ++j) {
                    const auto w = roots[j * (fft / stride)];
                    auto& a = row[pos + j];
                    auto& b = row[pos + j + stride / 2];
                    const auto t = b * (inverse ? std::conj(w) : w);
                    b = a - t;
                    a += t;
                }
            }
        }
    }
};

Ort::SessionOptions options() {
    Ort::SessionOptions o;
    o.SetIntraOpNumThreads(4).SetInterOpNumThreads(1);
    o.DisableCpuMemArena().DisableMemPattern();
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
    Ort::Session session;
    Ort::RunOptions defaultRun{nullptr};
    Ort::RunOptions& run;
    WindowProgress progress;
    int windows = 0;
    Transform transform;
    std::vector<Stereo> pending;
    std::array<std::vector<Stereo>, 4> tail;
    std::vector<float> spectrum = std::vector<float>(4 * plane);
    std::vector<Stereo> pcm = std::vector<Stereo>(window);
    std::vector<double> sum = std::vector<double>(window);
    std::uint64_t first = 0;
    bool finished = false;

    // The public graph consumes rectangular, centered, orthonormal STFTs,
    // with waveform padding *before* the centered reflect operation.
    void encode(double mean, double deviation, const Output& out) {
        const int valid = static_cast<int>(pending.size());
        for (int c = 0; c < 2; ++c) {
            for (int t = 0; t < steps; ++t) {
                if ((t & 31) == 0) poll(out);
                for (int j = 0; j < fft; ++j) {
                    int pos = t * hop - fft / 2 + j;
                    if (pos < 0) pos = -pos;
                    if (pos >= padded) pos = 2 * padded - 2 - pos;
                    if (pos < window && pos >= valid && valid > window / 2)
                        pos = 2 * valid - 2 - pos;
                    transform.row[j] = pos < valid
                        ? static_cast<float>((pending[pos][c] - mean) / deviation) : 0.f;
                }
                transform.run(false);
                for (int f = 0; f < bins; ++f) {
                    const int i = 2 * c * plane + f * steps + t;
                    spectrum[i] = static_cast<float>(transform.row[f].real() * scale);
                    spectrum[i + plane] = static_cast<float>(transform.row[f].imag() * scale);
                }
            }
        }
    }

    void decode(const float* spec, double deviation, const Output& out) {
        const int valid = static_cast<int>(pending.size());
        for (int c = 0; c < 2; ++c) {
            std::fill_n(sum.begin(), valid, 0.);
            for (int t = 0; t < steps; ++t) {
                if ((t & 31) == 0) poll(out);
                for (int f = 0; f < bins; ++f) {
                    const int i = 2 * c * plane + f * steps + t;
                    if (!std::isfinite(spec[i]) || !std::isfinite(spec[i + plane]))
                        throw std::runtime_error("Invalid SCNet output");
                    transform.row[f] = {spec[i], spec[i + plane]};
                    if (f && f != fft / 2) transform.row[fft - f] = std::conj(transform.row[f]);
                }
                transform.run(true);
                const int start = t * hop - fft / 2;
                for (int j = std::max(0, -start); j < std::min(fft, valid - start); ++j)
                    sum[start + j] += transform.row[j].real();
            }
            for (int i = 0; i < valid; ++i) {
                // Number of rectangular windows covering this PCM sample.
                const int q = (i + fft / 2) / hop;
                const int count = std::min(q + 1, steps) - std::max(0, q - fft / hop + 1);
                pcm[i][c] = static_cast<float>(sum[i] * (scale * deviation) / count);
                if (!std::isfinite(pcm[i][c])) throw std::runtime_error("Invalid SCNet PCM");
            }
        }
    }

    void emit(int lane, bool final, Output& out) {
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
            std::fill(pcm.begin(), pcm.end(), Stereo{});
            for (int lane = 0; lane < 4; ++lane) {
                std::fill_n(pcm.begin(), overlap, Stereo{});
                emit(lane, final, out);
            }
            return;
        }
        // Use stereo energy when the two channels almost cancel in mono.
        const double deviation = std::sqrt((mono < 1e-4 * stereo ? stereo : mono) / denom) + 1e-8;
        encode(mean, deviation, out);
        auto cpu = Ort::MemoryInfo::CreateCpu(OrtArenaAllocator, OrtMemTypeDefault);
        auto in = Ort::Value::CreateTensor<float>(cpu, spectrum.data(), spectrum.size(),
                                                  inputShape.data(), inputShape.size());
        const char* inputNames[]{"mix_spec"};
        const char* outputNames[]{"stems_spec"};
        poll(out);
        auto result = session.Run(run, inputNames, &in, 1, outputNames, 1);
        poll(out);
        checkShape(result.at(0).GetTensorTypeAndShapeInfo().GetConst(), outputShape);
        const float* data = result.at(0).GetTensorData<float>();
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
    const char* id() const override { return "scnet-982289314941-ort1251-w485100-s363825-v1"; }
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
