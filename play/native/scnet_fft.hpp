#pragma once
#include <array>
#include <cmath>
#include <complex>
#include <numbers>
#include <utility>

namespace lf::detail {
// Keep twiddles contiguous at each radix-2 stage. Specializing the stride
// lets the compiler vectorize butterflies without changing their order.
// Input is already in bit-reversed order for the shared forward/inverse pass.
template<typename T, int size>
class ButterflyPlan {
    static_assert(size >= 2 && (size & (size - 1)) == 0);
    using Complex = std::complex<T>;
    std::array<Complex, size> roots{};

    template<int stride, bool inverse>
    void stage(std::array<Complex, size>& row) const {
        for (int pos = 0; pos < size; pos += stride) {
            for (int j = 0; j < stride / 2; ++j) {
                const auto w = roots[stride / 2 + j];
                auto& a = row[pos + j];
                auto& b = row[pos + j + stride / 2];
                const T wi = inverse ? -w.imag() : w.imag();
                const Complex t{b.real() * w.real() - b.imag() * wi,
                                b.real() * wi + b.imag() * w.real()};
                b = a - t;
                a += t;
            }
        }
        if constexpr (stride < size) stage<stride * 2, inverse>(row);
    }
public:
    std::array<int, size> reversal{};
    ButterflyPlan() {
        for (int stride = 2; stride <= size; stride *= 2)
            for (int j = 0; j < stride / 2; ++j)
                roots[stride / 2 + j] = std::polar(T(1),
                    T(-2) * std::numbers::pi_v<T> * (j * (size / stride)) / size);
        for (int i = 1; i < size; ++i)
            reversal[i] = (reversal[i / 2] >> 1) | ((i & 1) * (size / 2));
    }
    template<bool inverse>
    void apply(std::array<Complex, size>& row) const { stage<2, inverse>(row); }
};

class StereoTransform {
    static constexpr int fft = 4096;
    using Complex = std::complex<double>;
    ButterflyPlan<double, fft> plan;
public:
    std::array<Complex, fft> row{};
    static constexpr int size = fft;
    // For the transform of L + iR, recover each real channel from a bin
    // and its mirrored partner. Return real/imaginary pairs in graph order.
    std::array<double, 4> bin(int f) const noexcept {
        const auto a = row[f], b = row[(fft - f) % fft];
        return {(a.real()+b.real()) * .5, (a.imag()-b.imag()) * .5,
                (a.imag()+b.imag()) * .5, (b.real()-a.real()) * .5};
    }
    void put(int f, double lr, double li, double rr, double ri) noexcept {
        // DC and Nyquist are self-conjugate. Their imaginary residuals must
        // never leak into the opposite channel.
        if (!f || f == fft/2) row[f] = {lr, rr};
        else {
            row[f] = {lr - ri, li + rr};
            row[fft - f] = {lr + ri, rr - li};
        }
    }
    void run(bool inverse) {
        for (int i = 0; i < fft; ++i)
            if (i < plan.reversal[i]) std::swap(row[i], row[plan.reversal[i]]);
        if (inverse) plan.apply<true>(row);
        else plan.apply<false>(row);
    }
};
} // namespace lf::detail
