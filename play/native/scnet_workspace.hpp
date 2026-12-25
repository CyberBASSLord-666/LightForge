#pragma once
#include <algorithm>
#include <array>
#include <cstdlib>
#include <cstdint>
#include <mutex>
#include <sys/mman.h>
#include <onnxruntime_cxx_api.h>

namespace lf::detail {
// Reuse the same address space on every Run, then return the whole mapping
// directly to the OS. No global malloc tuning and no assumption about page size.
// Only large transient tensors live here. Weights and small allocations use
// ordinary aligned storage and are freed normally.
class Workspace final : public OrtAllocator {
    static constexpr size_t alignment = 64;
    static constexpr size_t minimum = 64 * 1024;
    static constexpr size_t capacity = 1152UL * 1024 * 1024;
    struct Span { size_t offset, length; };
    // Sorted live intervals only. Removing one interval also joins its two
    // adjacent holes without extra allocations or freelist metadata.
    std::array<Span, 512> spans{};
    size_t count{}, live{};
    bool trimPending{};
    std::mutex gate;
    Ort::MemoryInfo info{Ort::MemoryInfo::CreateCpu(OrtDeviceAllocator, OrtMemTypeDefault)};
    Ort::Env& env;
    // The pinned graph used 1,145 MiB of transient storage in a host replay
    // of large allocations. Reserve address space only. Extra requests,
    // 32-bit CPUs and devices denying the mapping use aligned heap storage.
    struct Mapping {
        void* base = MAP_FAILED;
        Mapping() {
            if constexpr (sizeof(void*) >= 8)
                base = mmap(nullptr, capacity, PROT_READ | PROT_WRITE,
                            MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
        }
        ~Mapping() { if (base != MAP_FAILED) munmap(base, capacity); }
    } mapping;
    void* const base = mapping.base;

    static void* ordinary(OrtAllocator*, size_t bytes) noexcept {
        void* ptr = nullptr;
        return bytes && posix_memalign(&ptr, alignment, bytes) == 0 ? ptr : nullptr;
    }
    // The recurrent layers briefly require over 1 GiB of live tensors.
    // Late ARM convolutions need up to 644 MiB of additional scratch outside
    // this mapping. Once the recurrent layers finish, discard only complete,
    // unused page ranges. No live span is moved, rounded up or discarded.
    void trimFreePages() noexcept {
        constexpr size_t mask = 64 * 1024 - 1; // whole 4, 16 and 64 KiB pages
        size_t start = 0;
        for (size_t i = 0; i <= count; ++i) {
            const auto end = i == count ? capacity : spans[i].offset;
            const auto a = (start + mask) & ~mask;
            const auto b = end & ~mask;
            if (b >= a + 4 * 1024 * 1024)
                madvise(static_cast<unsigned char*>(base) + a, b - a, MADV_DONTNEED);
            if (i < count) start = end + spans[i].length;
        }
    }
    void* allocate(size_t bytes) noexcept {
        if (base == MAP_FAILED || bytes < minimum || bytes > capacity)
            return ordinary(this, bytes);
        const size_t size = (bytes + alignment - 1) & ~(alignment - 1);
        std::lock_guard lock(gate);
        if (count < spans.size()) {
            size_t start = 0;
            for (size_t i = 0; i <= count; ++i) {
                const size_t end = i == count ? capacity : spans[i].offset;
                if (end - start >= size) {
                    std::move_backward(spans.begin()+i, spans.begin()+count, spans.begin()+count+1);
                    spans[i] = {start, size};
                    ++count;
                    live += size;
                    if (live > 896UL * 1024 * 1024) trimPending = true;
                    return static_cast<unsigned char*>(base) + start;
                }
                if (i < count) start = end + spans[i].length;
            }
        }
        return ordinary(this, bytes);
    }
    void release(void* ptr) noexcept {
        if (!ptr) return;
        const auto offset = reinterpret_cast<uintptr_t>(ptr) - reinterpret_cast<uintptr_t>(base);
        if (base == MAP_FAILED || offset >= capacity) {
            std::free(ptr);
            return;
        }
        std::lock_guard lock(gate);
        for (size_t i = 0; i < count; ++i) {
            if (spans[i].offset == offset) {
                live -= spans[i].length;
                std::move(spans.begin()+i+1, spans.begin()+count, spans.begin()+i);
                --count;
                if (trimPending && live < 416UL * 1024 * 1024) {
                    trimFreePages();
                    trimPending = false;
                }
                return;
            }
        }
    }
public:
    explicit Workspace(Ort::Env& owner) : OrtAllocator{}, env(owner) {
        version = ORT_API_VERSION;
        Info = [](const OrtAllocator* a) -> const OrtMemoryInfo* {
            return static_cast<const Workspace*>(a)->info;
        };
        Alloc = [](OrtAllocator* a, size_t bytes) { return static_cast<Workspace*>(a)->allocate(bytes); };
        Free = [](OrtAllocator* a, void* ptr) { static_cast<Workspace*>(a)->release(ptr); };
        Reserve = ordinary;
        // Only an ORT session opting into env allocators consults this table.
        // Android serializes SCNet jobs and no other app session opts in.
        env.RegisterAllocator(this);
    }
    Workspace(const Workspace&) = delete;
    Workspace& operator=(const Workspace&) = delete;
    ~Workspace() {
        auto status = Ort::GetApi().UnregisterAllocator(env, info);
        if (status) Ort::GetApi().ReleaseStatus(status);
    }
};
} // namespace lf::detail
