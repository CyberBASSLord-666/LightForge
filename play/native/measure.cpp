#include "cues.hpp"
#include <iostream>

#ifdef LF_SCNET_EVALUATION
namespace lf { std::unique_ptr<Provider> scnet(const char*); }
#endif

int main(int argc, char** argv) {
    try {
#ifdef LF_SCNET_EVALUATION
        if (argc != 3) return 2;
        auto provider = lf::scnet(argv[2]);
#else
        if (argc != 2) return 2;
        auto provider = lf::mix();
#endif
        std::cout << lf::analyze(argv[1], *provider) << '\n';
    } catch (const std::exception& error) {
        std::cerr << error.what() << '\n';
        return 1;
    }
}
