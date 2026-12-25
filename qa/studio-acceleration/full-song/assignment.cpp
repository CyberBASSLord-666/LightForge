#include <jni.h>
#include <onnxruntime_c_api.h>
#include <cstring>

namespace {
bool success(const OrtApi* api, OrtStatus* status) {
    if (!status) return true;
    api->ReleaseStatus(status);
    return false;
}
}

// Session is borrowed from the pinned ORT 1.25.1 Java binding. No inference
// or teardown overlaps this call. A missing assignment report fails the trial.
extern "C" JNIEXPORT jintArray JNICALL Java_com_cyberbasslord_lightforge_Studio_assignment(
        JNIEnv* env, jclass, jobject target) {
    const OrtApi* api = OrtGetApiBase()->GetApi(ORT_API_VERSION);
    const jfieldID handle = env->GetFieldID(env->GetObjectClass(target), "nativeHandle", "J");
    if (!handle || !api) return nullptr;
    auto* session = reinterpret_cast<OrtSession*>(env->GetLongField(target, handle));
    const OrtEpAssignedSubgraph* const* graphs = nullptr;
    size_t count = 0;
    if (!session || !success(api, api->Session_GetEpGraphAssignmentInfo(session, &graphs, &count)) ||
            !graphs || !count || count > 100000) return nullptr;
    // CPU and QNN pairs for all ops, matrix ops and restored context nodes.
    jint totals[6]{};
    for (size_t i = 0; i < count; ++i) {
        const char* ep = nullptr;
        const OrtEpAssignedNode* const* nodes = nullptr;
        size_t n = 0;
        if (!success(api, api->EpAssignedSubgraph_GetEpName(graphs[i], &ep)) || !ep) return nullptr;
        if (!success(api, api->EpAssignedSubgraph_GetNodes(graphs[i], &nodes, &n)) ||
                !nodes || n > 100000) return nullptr;
        int q = !std::strcmp(ep, "QNNExecutionProvider");
        if (!q && std::strcmp(ep, "CPUExecutionProvider")) return nullptr;
        totals[q] += static_cast<jint>(n);
        for (size_t j = 0; j < n; ++j) {
            const char* op = nullptr;
            if (!success(api, api->EpAssignedNode_GetOperatorType(nodes[j], &op)) || !op) return nullptr;
            if (std::strstr(op, "MatMul") || std::strstr(op, "Gemm") || std::strstr(op, "Attention"))
                ++totals[2 + q];
            if (std::strstr(op, "EPContext")) ++totals[4 + q];
        }
    }
    jintArray out = env->NewIntArray(6);
    if (out) env->SetIntArrayRegion(out, 0, 6, totals);
    return out;
}
