#include "scnet.hpp"
#include <jni.h>

#include <atomic>
#include <mutex>
#include <vector>

namespace {
// Only the owning worker may release its run options. The mutex protects
// publication and termination, never a Java callback or a blocking inference.
struct Job;
std::mutex gate;
Job* current = nullptr;

struct Job {
    const jlong token;
    std::atomic<bool> stop{false};
    Ort::RunOptions run;

    explicit Job(jlong id) : token(id) {
        std::lock_guard lock(gate);
        if (current) throw std::runtime_error("Separation already active");
        current = this;
    }
    ~Job() {
        std::lock_guard lock(gate);
        if (current == this) current = nullptr;
    }
    bool retire() {
        std::lock_guard lock(gate);
        current = nullptr;
        return !stop.load();
    }
};

jstring analyze(JNIEnv* env, jclass cls, const char* path, jbyteArray bytes, jlong token) {
    const auto check = env->GetStaticMethodID(cls, "cancelled", "(J)Z");
    if (!check) return nullptr;
    const auto report = env->GetStaticMethodID(cls, "onWindow", "(JI)V");
    if (!report) return nullptr;
    Job job(token);
    const auto stopped = [&] {
        if (job.stop.load() || env->ExceptionCheck()) return true;
        const auto result = env->CallStaticBooleanMethod(cls, check, token);
        return env->ExceptionCheck() || result != JNI_FALSE;
    };
    if (stopped()) return nullptr; // covers cancel before the worker entered JNI
    std::string result;
    {
        const auto length = env->GetArrayLength(bytes);
        if (length != 12900277) return nullptr;
        std::vector<std::uint8_t> graph(length);
        env->GetByteArrayRegion(bytes, 0, length, reinterpret_cast<jbyte*>(graph.data()));
        if (stopped()) return nullptr;
        auto provider = lf::scnet(graph, job.run, [&](int windows) {
            env->CallStaticVoidMethod(cls, report, token, static_cast<jint>(windows));
            if (env->ExceptionCheck()) throw std::runtime_error("Window reporting failed");
        });
        if (stopped()) return nullptr;
        result = lf::analyze(path, *provider, stopped);
    } // Destroy the session and all retained PCM before yielding ownership.
    if (stopped() || result.size() > 512 * 1024) return nullptr;
    const auto value = env->NewStringUTF(result.c_str());
    return job.retire() ? value : nullptr;
}
} // namespace

extern "C" JNIEXPORT jstring JNICALL
Java_com_cyberbasslord_lightforge_NativeScnet_analyze(
        JNIEnv* env, jclass cls, jstring path, jbyteArray model, jlong token) {
    if (!path || !model || token <= 0) return nullptr;
    const auto file = env->GetStringUTFChars(path, nullptr);
    if (!file) return nullptr;
    jstring answer = nullptr;
    try {
        answer = analyze(env, cls, file, model, token);
    } catch (...) {
        // Failed or cancelled work cannot publish a partial timeline.
    }
    env->ReleaseStringUTFChars(path, file);
    return answer;
}

extern "C" JNIEXPORT void JNICALL
Java_com_cyberbasslord_lightforge_NativeScnet_cancel(JNIEnv*, jclass, jlong token) {
    try {
        std::lock_guard lock(gate);
        if (current && current->token == token && !current->stop.exchange(true))
            current->run.SetTerminate();
    } catch (...) {
        // A failed ORT termination leaves the stop flag set. The worker still
        // owns cleanup and its result is discarded at the next polling point.
    }
}
