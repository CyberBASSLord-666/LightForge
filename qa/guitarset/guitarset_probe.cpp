// Read PCM16 little-endian mono at 44100 Hz. Mirror the native 4096-frame
// boundary and feed the same normalized signal to both channels.
#include "melody.hpp"
#include <iostream>

int main() {
    lf::Melody detector;
    std::array<unsigned char, 8192> bytes{};
    std::array<lf::Stereo, 4096> frames{};
    std::uint64_t pos = 0;
    while (std::cin) {
        std::cin.read(reinterpret_cast<char*>(bytes.data()), bytes.size());
        if (std::cin.bad() || std::cin.gcount()%2) return 1;
        const std::size_t n = std::cin.gcount()/2;
        for (std::size_t i = 0; i < n; ++i) {
            const int value = bytes[i*2] + bytes[i*2+1]*256;
            const float sample = (value > 32767 ? value - 65536 : value) / 32768.f;
            frames[i] = {sample,sample};
        }
        if (n) detector.write(lf::Lane::other, pos, std::span(frames).first(n));
        pos += n;
    }
    if (!pos) return 1;
    for (const auto& row : detector.finish())
        std::cout << row.frame << ' ' << row.midi << '\n';
    return std::cout ? 0 : 1;
}
