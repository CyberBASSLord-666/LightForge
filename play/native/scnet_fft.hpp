#pragma once
#include <array>
#include <cmath>
#include <complex>
#include <numbers>
#include <utility>

namespace lf::detail {
// Shared fixed-size transform keeps Android and Linux on the same signal path.
class StereoTransform {
    static constexpr int fft = 4096;
    using Complex = std::complex<double>;
    std::array<Complex, fft / 2> roots{};
    std::array<int, fft> reversal{};
public:
    std::array<Complex, fft> row{};
    static constexpr int size = fft;
    StereoTransform() {
        for (int i = 0; i < fft / 2; ++i)
            roots[i] = std::polar(1., -2. * std::numbers::pi * i / fft);
        for (int i = 1; i < fft; ++i)
            reversal[i] = (reversal[i / 2] >> 1) | ((i & 1) * (fft / 2));
    }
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
            if (i < reversal[i]) std::swap(row[i], row[reversal[i]]);
        for (int stride = 2; stride <= fft; stride *= 2) {
            for (int pos = 0; pos < fft; pos += stride) {
                for (int j = 0; j < stride / 2; ++j) {
                    const auto w = roots[j * (fft / stride)];
                    auto& a = row[pos + j];
                    auto& b = row[pos + j + stride / 2];
                    const double wi = inverse ? -w.imag() : w.imag();
                    const Complex t{b.real() * w.real() - b.imag() * wi,
                                    b.real() * wi + b.imag() * w.real()};
                    b = a - t;
                    a += t;
                }
            }
        }
    }
};
} // namespace lf::detail
