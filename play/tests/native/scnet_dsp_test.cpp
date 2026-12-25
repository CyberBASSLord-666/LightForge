#include "../../native/scnet_fft.hpp"
#include "../../native/scnet_workspace.hpp"

#include <cassert>
#include <cstdint>
#include <iostream>
#include <vector>

namespace {

void stereoTransform() {
    using Matrix = lf::detail::StereoTransform;
    using Complex = std::complex<double>;
    constexpr int n = Matrix::size;
    Matrix forward, inverse;
    for (int mode = 0; mode < 3; ++mode) {
        for (int i = 0; i < n; ++i) {
            const double l = std::cos(.0009 * i * i) + .25;
            const double r = std::sin(.13 * i) + .5 * (i % 2 ? -1 : 1);
            if (mode == 0) forward.row[i] = {l, r};
            if (mode == 1) forward.row[i] = {l, -l};
            if (mode == 2) forward.row[i] = {0., double(i == n - 1)};
        }
        const auto input = forward.row;
        forward.run(false);
        // Spot-check each side against independent one-channel DFTs.
        for (int f : {0, 1, 7, 241, 1023, n / 2 - 1, n / 2}) {
            Complex left{}, right{};
            for (int j = 0; j < n; ++j) {
                auto weight = std::polar(1., -2. * std::numbers::pi * f * j / n);
                left += input[j].real() * weight;
                right += input[j].imag() * weight;
            }
            const auto [lr, li, rr, ri] = forward.bin(f);
            assert(std::abs(Complex(lr, li) - left) < 1.e-8);
            assert(std::abs(Complex(rr, ri) - right) < 1.e-8);
        }
        for (int f = 0; f <= n / 2; ++f) {
            auto [lr, li, rr, ri] = forward.bin(f);
            // A model may emit imaginary residuals on self-conjugate bins.
            if (f == 0 || f == n / 2) { li = 5.; ri = -10.; }
            inverse.put(f, lr, li, rr, ri);
        }
        inverse.run(true);
        for (int i = 0; i < n; ++i)
            assert(std::abs(inverse.row[i] / double(n) - input[i]) < 1.e-11);
    }
}

void reuseWorkspace(Ort::Env& env) {
    lf::detail::Workspace arena(env);
    constexpr size_t size = 65537;
    auto aligned = [](void* p) { return p && reinterpret_cast<uintptr_t>(p) % 64 == 0; };
    auto* weight = arena.Reserve(&arena, size);
    assert(aligned(weight));
    std::vector<unsigned char*> blocks;
    // More concurrent large allocations than slots in the workspace tests
    // the aligned fallback and out-of-order release on both sides.
    for (int i = 0; i < 520; ++i) {
        auto* p = static_cast<unsigned char*>(arena.Alloc(&arena, size));
        assert(aligned(p));
        p[0] = i % 253;
        p[size - 1] = 255 - p[0];
        blocks.push_back(p);
    }
    for (int i : {2, 1}) arena.Free(&arena, blocks[i]);
    auto* joined = static_cast<unsigned char*>(arena.Alloc(&arena, 2 * size));
    assert(aligned(joined));
    std::fill_n(joined, 2 * size, 0);
    for (size_t i = 0; i < blocks.size(); ++i) {
        if (i == 1 || i == 2) continue;
        assert(blocks[i][0] == i % 253 && blocks[i][size - 1] == 255 - i % 253);
        arena.Free(&arena, blocks[i]);
    }
    arena.Free(&arena, joined);
    // Cross the release threshold while a live tensor borders either side
    // of the hole. Deliberately misalign both ends relative to OS pages.
    auto* before = static_cast<unsigned char*>(arena.Alloc(&arena, size));
    auto* large = arena.Alloc(&arena, 897UL * 1024 * 1024 + 64);
    auto* after = static_cast<unsigned char*>(arena.Alloc(&arena, size));
    assert(aligned(before) && aligned(large) && aligned(after));
    std::fill_n(before, size, 13);
    std::fill_n(after, size, 97);
    arena.Free(&arena, large);
    for (size_t i = 0; i < size; ++i) assert(before[i] == 13 && after[i] == 97);
    arena.Free(&arena, after);
    arena.Free(&arena, before);
    arena.Free(&arena, weight);
    arena.Free(&arena, nullptr);
}

} // namespace

int main() {
    stereoTransform();
    Ort::Env env{ORT_LOGGING_LEVEL_ERROR, "lf-test"};
    reuseWorkspace(env);
    reuseWorkspace(env);
    std::cout << "PASS: SCNet stereo transform, transient storage, spill and restart\n";
}
