# Full-song Studio experiment

This optional Android shell harness runs the 27-graph Deux separator from the installed LightForge 2.4.6 APK. It leaves the app, projects and production build unchanged. The six-worker CPU control uses the same ONNX Runtime build as the hybrid trial. Both keep all 27 sessions resident until teardown. The hybrid arm requests FP16 HTP execution for each of the 12 temporal layers, with CPU fallback. Front, frequency and reconstruction stay on CPU.

Use an authorized ARM64 test phone with at least six available cores and enough free memory and storage. The pinned HTP dependencies target Hexagon V81. Monitor device pressure and temperature throughout. A long song can take many minutes and several GiB of RAM. Each backend keeps 4,586,400 bytes of local PCM per passage, plus metadata. Allow extra storage for staging, contexts and any optional replay.

## Build

Follow [the existing device protocol](../DEVICE.md#build-and-stage) through the successful `studio.sh stage` command. Keep `work` and `device` set in the same host shell. Run from the repository root. The host-only checks below use the existing SDK and Java bindings, with no phone or QNN runtime needed.

```bash
bash qa/studio-acceleration/full-song/build.sh test
```

For the device build, also provide the Android NDK r28c and the local `com.microsoft.onnxruntime:onnxruntime-android-qnn:1.25.1` AAR. The builder uses the Linux x86-64 NDK toolchain, GNU patch and unzip. It applies the existing row and worker patches and this directory's resident patch to temporary sources. It checks the patched input, tests the crossfades, replay and metrics, compiles the C++20 assignment reader and builds a private CLI. It downloads nothing.

```bash
export ORT_QNN_AAR=/path/to/onnxruntime-android-qnn-1.25.1.aar
bash qa/studio-acceleration/full-song/build.sh "$work/qnn"
adb shell "cd '$device' && mkdir -m 700 qnn"
adb push "$work/qnn/." "$device/qnn/"
```

For HTP runs, separately stage the required libraries from an authorized local `com.qualcomm.qti:qnn-runtime:2.42.0` installation. Set `QNN_LIBS` to a directory containing the five named files. The launcher checks each file against its pinned release digest. Keep all third-party components and generated files out of the repository.

```bash
for lib in libQnnSystem.so libQnnHtp.so libQnnHtpPrepare.so libQnnHtpV81Skel.so libQnnHtpV81Stub.so; do
    adb push "$QNN_LIBS/$lib" "$device/qnn/$lib"
done
```

## Measure and compare

```bash
adb shell "cd '$device' && sh qnn/run.sh run demo htp"
adb shell "cd '$device' && sh qnn/run.sh compare demo 2 6 10"
adb shell "cd '$device' && sh qnn/run.sh run demo cpu"
adb shell "cd '$device' && sh qnn/run.sh compare demo"
```

With indices, `compare` computes new CPU controls only for the selected HTP windows. Indices are zero based. Their 10-second cores start at `5 * index` seconds, with 1.5-second margins on each side. Without indices, both complete checkpoint sets must exist. All comparisons use CPU as reference. `head0` is vocals and `head1` is accompaniment. Relative L2 and cosine use the 13-second windows. Peak matching uses the 12 largest positive RMS rises in successive 20 ms frames within each valid core, suppressing five frames either side of each choice. `exactPeaks` counts same-frame matches and `peaks20` includes matches within one frame. Overlapping windows count shared source intervals repeatedly. These metrics measure agreement between providers. They do not establish recognition accuracy or physical lighting latency.

Check the exit status and final `full-result` or `check-result` record. Each passage requires 1,727 calls and correct assignment on every graph. The hybrid arm makes 720 calls per passage to sessions containing HTP work. The assignment reader uses the pinned Java binding's native handle and the ORT execution-provider report. Cold graphs can expose operator counts while restored graphs can expose opaque context nodes. `htpMs` in a passage measures elapsed time for the hybrid temporal family including CPU work, packing and scatter. In a comparison spot, `cpuMs` and `htpMs` are the respective whole passage wall times. Neither is an NPU hardware timer.

`passageMs` sums the timed predictions including setup. `thisProcessMs` also covers checkpoint handling, mixing, checks and session teardown. It excludes staging, initial source checks, native library loading, later musical analysis and lighting. For a fresh trial require `restored=0`. Repeating an interrupted command resumes intact passages. After a restart, `thisProcessMs` covers only the new process, while `passageMs` includes the saved timings. Use a new staging directory for independent trials, and alternate order with cooling between arms.

### Interrupted trials

The launcher samples Android thermal status, battery temperature, available memory and, when readable, the 10-second memory pressure average. These limits apply to the experiment only. A trial can start at status 0 or 1 with a temperature of at most 38 °C and at least 1 GiB available. For long runs, start at status 0 on a cool device. The monitor checks every five seconds and stops its own child on status 3 or higher, battery temperature of 42 °C or higher, less than 512 MiB available, a full memory stall average of 10% or more, or missing required measurements. The Android thermal controls remain unchanged.

Exit 75 means the resource check halted or refused the trial. A signal can also interrupt the launcher. Check that the child has exited. If an abrupt termination left the empty `.busy` directory, follow the [stale lock procedure](../DEVICE.md). After recovery, repeating the original full run checks the sealed passages and replaces any incomplete passage. Keep the original stage intact. A new build has a different checkpoint identity.

In a resumed run, `calls` and `htpRequestedCalls` cover all completed passages. The fields `thisProcessCalls` and `thisProcessHtpRequestedCalls` cover fresh passages only. A fully restored run must report zero fresh calls.

If both arms have finished at least two passages, this example compares only their first two verified pairs without starting inference.

```bash
adb shell "cd '$device' && sh qnn/run.sh compare track --prefix 2"
```

Use `count`, `trackPassages` and `allCheckpoints` together. A short prefix includes startup costs and overlapping source time. It cannot establish whole-song speed or quality. A missing or damaged pair fails the comparison. No automatic prediction fills a gap.

## Optional private fixture and replay

The built-in demo needs no private audio. For another input, stage one authorized canonical 44,100 Hz PCM16 stereo file with a 44-byte WAVE header as `track.wav` in the device working directory. Pin it there once, before running the benchmark. Never reuse that directory for a different input.

```bash
adb shell "cd '$device' && test -f track.wav && test ! -e qnn/track.pin && umask 077 && sha256sum track.wav | cut -c1-64 | tr -d '\\n' >qnn/track.pin && chmod 400 track.wav qnn/track.pin"
adb shell "cd '$device' && sh qnn/run.sh run track htp"
```

The ordinary run checks the complete stitched streams with bounded memory and emits aggregate measurements. To retain the two stitched stems within this same private directory, explicitly request replay after a successful hybrid run. Either fixture works.

```bash
adb shell "cd '$device' && sh qnn/run.sh replay demo export"
adb shell "cd '$device' && sh qnn/run.sh replay demo verify"
```

`export` checks every passage, writes two mono little-endian Float32 files, flushes them, and compares every byte with a second overlap-add pass before publishing the directory atomically. The files are `qnn/replay-demo-htp/vocals.f32` and `accompaniment.f32` for the demo. Each stream has exactly one sample per input frame at 44,100 Hz. `verify` independently repeats the comparison. Both commands require a final successful `replay-result` with zero inference calls. Existing outputs are never overwritten.

## Clean up

Keep audio, input pins, compiled contexts, libraries and checkpoints on the phone. Save only aggregate console measurements. After all commands exit, remove this experiment's files first, then the standard stage. The first command also removes the temporary `track.wav` copy.

```bash
adb shell "cd '$device' && sh qnn/run.sh clean && sh studio.sh clean && cd .. && rmdir '$device'"
```
