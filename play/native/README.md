# Native audio processing for Quick Mix and SCNet qualification

The native Quick Mix build runs a C++20 stereo attack detector alongside the compact rhythm transformer in the web worker. It contains no separator or paid SDK. The [four-stem provider](evaluation/README.md) uses the same C++ interface in a separate library for Android qualification and Linux comparisons. Advanced execution is restricted to the dedicated QA package.

## Reproduce the Android build

Use the [Play build dependencies](../README.md) and Linux x86-64 NDK r28c. The NDK can be installed with the Android SDK manager. From the repository root run

```bash
"$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" "ndk;28.2.13676358"
export ANDROID_NDK_HOME="$ANDROID_HOME/ndk/28.2.13676358"
bash play/tests/run-native.sh
bash tools/build_play.sh --native-cues
```

The unsigned AAB is in `play/app/build/native-cues/outputs/bundle/release/app-release.aab`. Read `build/play/native-cues/verified.json` for the inventory. This variant uses the same version code and package ID as the other candidates. Upload only one. The ordinary Quick Mix and full builds do not require an NDK.

The cross-compiler targets API 26 for ARM64, ARMv7, x86 and x86-64. Each library has 16 KB segment alignment. The native libraries are independently pinned in [runtime.json](runtime.json). The verifier also checks every bundled graph, the existing runtime libraries and the NDK notice. When changing compiled sources, rebuild in a clean directory with the pinned toolchain, review the new binaries and update the four digests together. Preserve the full release's existing runtime verification.

### Exercise SCNet on Linux

The JNI adapter links against the existing ONNX Runtime library. The [SCNet build manifest](scnet-runtime.json) records NDK r28c, five headers from the verified ONNX Runtime 1.25.1 Android archive and the four library digests. The [build script](../../tools/scnet_native.py) checks each staged runtime before linking. Build directories can vary without changing the digests. A change to compiled code or dependencies requires inspecting the new libraries and replacing all affected pins together.

Use a Linux x86-64 host with JDK 17, Python 3.11+, a C++20 compiler and enough memory for the [inference working set](evaluation/README.md). The first command provisions the pinned inputs outside the checkout. The two tests run offline.

```bash
python3 tools/play_runtime.py --unified
python3 -m unittest play/tests/test_scnet_native.py
bash play/tests/run-scnet.sh
```

The test checks the paired stereo transform against independent Fourier sums and verifies the inverse on stereo, opposite-polarity and one-sided inputs. It exercises the tensor allocator under fragmentation, slot exhaustion and page release. The JNI integration test loads the production NativeScnet class and a test double for its Android service. It compares the first 11 seconds of the demo byte for byte between the direct CPU provider and JNI. It exercises cancellation before entry, during processing and from the progress callback, overlapping owners, stale tokens, callback failure, malformed inputs, restart and an extra sample after a full silent window. It does not measure device memory, thermals, music recognition accuracy or the Android service lifecycle.

### How SCNet uses memory

Each 4,096-sample frame uses one complex FFT for both real channels. The provider reconstructs the model's original four planes from conjugate bins. Synthesis combines both channels in one inverse transform per stem. DC and Nyquist ignore imaginary residuals to prevent leakage between channels. The PCM clock, per-window normalization and overlap stay unchanged.

On Arm SME devices, [ONNX Runtime 1.25.1's KleidiAI convolution](https://github.com/microsoft/onnxruntime/blob/v1.25.1/onnxruntime/core/mlas/lib/kleidiai/convolve_kleidiai.cpp#L489-L523) caches input offset tables in thread-local storage. Its key includes a hash of the input data. A different song window can retain another set of tables until thread exit. The provider runs each non-silent inference on a short-lived native thread and joins it before reading the outputs. The same session and internal worker pool serve the whole song. Java progress callbacks and cancellation polling stay on the calling thread. Recheck the need for this workaround when upgrading the runtime.

The session opts into a [CPU tensor workspace](scnet_workspace.hpp) for large temporary allocations. On 64-bit builds it reserves 1,152 MiB of virtual address space, committing physical pages on demand. As the recurrent layers release memory the workspace discards unused pages before later convolutions request scratch buffers. Session teardown releases the mapping. A failed mapping, a 32-bit process or a request that does not fit falls back to aligned heap allocation. The workspace size is **not a process memory limit**. Other memory includes the model, inference kernels, PCM, Java and the editor. Only one SCNet owner may register the allocator at a time.

The Android QA adapter and JNI test build with `-DLF_SCNET_DRUM_TREBLE=1`. That flag enables additional high-frequency attacks on the isolated drum lane and adds `-treble-v2` to the provider ID. Omit the flag to reproduce the original broadband detector controls. Keep it consistent for both `cues.cpp` and `evaluation/scnet.cpp`.

The Melody Lab build additionally defines `LF_SCNET_MELODY=1`. It computes pitch and pan on the two separated vocal and residual streams and appends `-melody-v1` to the provider identifier. The native record adds up to 4,096 rows of `[sample, lane, strength, MIDI, pan]`. The planner checks them against original mix attacks. Cached records from the previous provider cannot silently become new pitch estimates.

The spectrum and inverse reconstruction buffers occupy the same storage at different times. The synchronous inference call must complete and release its input before the synthesis buffers are constructed. Short zero-padded tails skip forward FFTs on pure padding. Every output bin is still checked for finiteness before skipping inaudible inverse rows. The staged radix-2 transforms keep the original operation order and precision.

### SCNet job lifecycle

The service verifies the bundled graph's size and SHA-256, then passes that exact private byte array over JNI. The worker makes a native copy and constructs its session from memory. The graph path is never reopened. The canonical WAV stays on the native side. Only completed v1 events can leave the adapter. The four lanes are drums, bass, vocals and other, giving a mask of 226. Each complete 11-second window, including a silent or padded final window, advances progress exactly once. The stride is 8.25 seconds.

The service marks an interrupted token cancelled before it calls the native cancel method. The worker checks the flag on entry and during processing. A token-specific ONNX Runtime termination request can interrupt a running inference. Session construction and a kernel already in progress can take time to return. Cancellation never hands the session to another thread or releases the slot early. The worker tears down the session and its audio buffers before retiring. No partial timeline is published. Keep Advanced gated pending device qualification and the [distribution review](evaluation/README.md#distribution-review).

### Browser replay

After installing the repo's npm dependencies and Chromium, run

```bash
work=$(mktemp -d)
g++ -std=c++20 -O3 -ffp-contract=off play/native/{cues,measure}.cpp -o "$work/measure"
export LF_TEST_CUES_JSON="$work/demo.json"
"$work/measure" web/demo/glass-castle.wav > "$LF_TEST_CUES_JSON"
node tests/quick-mix-browser.cjs --native-cues
```

This test injects a real host cue record at the WebView boundary. Use the Linux SCNet runner on the same WAV and point the variable to its JSON to check the second provider. The script exercises the shipped compiler, playback, 200-channel export, frame hash, restore and take comparison. The separate JNI test runs the Java job and shared library together. Neither test exercises a phone.

## Follow one song through the app

1. Quick Mix measures the rhythm and phrase structure as usual. For a new analysis the optional edition asks Android for a cue record. The Java job accepts only a current private project and reads its canonical 44.1 kHz stereo PCM16 WAV. Cancellation, a changed source, a stale WebView, timeout, failure or incomplete coverage discards the result. The normal analysis remains available if the provider fails.
2. The detector measures level rises against a local envelope using stereo power in 88-sample blocks. Version 2 adds an independent second-difference filter to reveal short, bright attacks under sustained low notes. It keeps the original broadband candidates, adds treble cues only outside their spacing windows and caps their strength at 650 out of 1,000. Both observations stay on the original mix lane. The directional value is the difference in right and left power divided by total power. Mixed cues can refine a qualified beam attack by at most 12 ms and steer directional details toward clear stereo attacks. They cannot independently create main-beam targets. The detector does not identify instruments or sung notes.
3. An isolated drum, kick or snare lane can propose additional main-beam candidates. The normal energy, context, spacing, priority, manual and output rules still apply. Vocal and bass lanes are retained for evaluation. This release does not convert those attacks into pitches. The native sidecar is consumed only during lighting decisions, leaving movement planning and the semantic analysis unchanged.
4. The saved project includes the provider revision and cues in its compiled input digest. Reopening or comparing takes reuses them. **Stereo accents** in Compose switches between the enhanced and baseline arrangement without another inference pass. An older project requires explicit reanalysis to obtain the cues. The detector thins events on long songs to fit 8,192 rows. The host bridge also caps the transfer at 512 KiB.

## Adding a licensed provider

Implement [Provider](cues.hpp) in a private translation unit. Keep licensed SDKs, headers, credentials and weights outside the public repository. Select the implementation at the factory call in [jni.cpp](jni.cpp) in an appropriately licensed variant. Use the same interface for the host runner. Do not store a client secret in an AAB. Confirm an offline activation arrangement with the vendor before packaging.

- Set a stable ASCII identifier containing model revision, preprocessing and delay policy. Declare the actual lanes. A combined drum stem is lane 1. Claim kick, snare and hat lanes only if independently available. Confirm that a single inference can return separate buses.
- Start one processing instance per song. Each push borrows up to 4,096 interleaved stereo frames. Copy any data retained past the call. Adapters can buffer or emit several blocks per push. Convert planar or device-specific output to floating-point stereo at the original sample rate. The last nonempty push must flush all delayed samples.
- Map processing latency onto the original sample clock before calling Output.write. Use a measured impulse train and check the start, window seams and end. Each declared lane must cover exactly frame zero through the last source frame in order. The collector rejects gaps, repeats, nonfinite values, unannounced lanes and short or excess output. Never publish unverified partial work.
- Check Output.cancelled during processing. A blocking provider call needs its own abort mechanism. The Java timeout invalidates ownership but cannot force a third-party native call to stop. Recheck RAM, heat, cancellation and sustained speed with real ARM64 hardware.
- Retain **Quick Mix** as the fallback. Recheck distribution terms, device activation, 16 KB loading, model provenance, the privacy policy and Play declarations for each licensed package. Compare against [the other candidates](../ANALYZERS.md) on identical material.

### Event format v1

The object records version, provider, rate, frames, lanes and events. The lanes field is a bit mask. Each ordered event is a four-integer row containing the zero-based PCM frame, lane number, relative attack strength from 0 to 1,000 and stereo balance from −1,000 (left) to +1,000 (right). Strength is a detector score, separate from classification confidence.

| Lane | Source | Lane | Source |
| --- | --- | --- | --- |
| 0 | Original mix | 4 | Hi-hat |
| 1 | Drums | 5 | Bass |
| 2 | Kick | 6 | Vocals |
| 3 | Snare | 7 | Other |
