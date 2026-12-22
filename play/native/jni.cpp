#include "cues.hpp"
#include <jni.h>

extern "C" JNIEXPORT jstring JNICALL
Java_com_cyberbasslord_lightforge_NativeCueJob_runNative(JNIEnv* env, jclass job, jstring path) {
    if (!path) return nullptr;
    const auto stopped = env->GetStaticMethodID(job, "cancelled", "()Z");
    if (!stopped) return nullptr;
    const auto file = env->GetStringUTFChars(path, nullptr);
    if (!file) return nullptr;
    jstring answer = nullptr;
    try {
        auto provider = lf::mix();
        auto data = lf::analyze(file, *provider, [&] {
            const auto stop = env->CallStaticBooleanMethod(job, stopped);
            return stop || env->ExceptionCheck();
        });
        if (!env->ExceptionCheck()) answer = env->NewStringUTF(data.c_str());
    } catch (...) {
        // A provider error never publishes a partial analysis or crosses JNI.
    }
    env->ReleaseStringUTFChars(path, file);
    return answer;
}
