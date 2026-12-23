package com.cyberbasslord.lightforge;

/** Loaded on the Advanced worker only, after the installed graph passes verification. */
final class NativeScnet {
    private NativeScnet() {}

    static void load() {
        System.loadLibrary("onnxruntime");
        System.loadLibrary("lightforge_scnet");
    }

    static native String analyze(String wavPath, byte[] verifiedModel, long token);
    static native void cancel(long token);

    private static boolean cancelled(long token) { return ScnetService.cancelled(token); }
    private static void onWindow(long token, int windows) { ScnetService.onWindow(token, windows); }
}
