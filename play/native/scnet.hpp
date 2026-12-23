#pragma once
#include "cues.hpp"
#include <onnxruntime_cxx_api.h>

namespace lf {
// Own the run options outside the provider. The cancellation thread can
// terminate a blocking inference while the worker retains the session.
using WindowProgress = std::function<void(int)>;
std::unique_ptr<Provider> scnet(std::span<const std::uint8_t> model,
                                Ort::RunOptions& run, WindowProgress progress);
std::unique_ptr<Provider> scnet(const char* modelPath);
} // namespace lf
