# Replaying a Studio passage on Android

This opt-in CLI measures the original Float32 Deux separator on the built-in demo from an installed, signed LightForge 2.4.6 APK. It runs in a temporary shell process on an ARM64 device. It does not install an app, contact a server or open personal projects. Allow about 1 GiB of temporary storage for the extracted graphs and runtime. Keep the device idle with sufficient memory headroom.

## Build and stage

Use Linux, Bash, GNU patch, JDK 17, Android SDK platform 36 and build-tools 35.0.0. The build expects the pinned ONNX Runtime 1.25.1 Android Java archive prepared by `tools/bootstrap_native_runtime.py`. Standard toolchain overrides are `LIGHTFORGE_TOOLCHAIN_DIR`, `LIGHTFORGE_JAVA_HOME` and `ANDROID_SDK_ROOT`. Run from the repository root with one authorized ADB device connected.

```bash
work=$(mktemp -d)
bash qa/studio-acceleration/test-studio-schedules.sh
bash qa/studio-acceleration/build-studio.sh "$work/cli"
device=$(adb shell 'umask 077; mktemp -d /data/local/tmp/lfstudio.XXXXXXXX' | tr -d '\r')
[[ "$device" =~ ^/data/local/tmp/lfstudio\.[[:alnum:]]{8}$ ]] || exit 1
adb push "$work/cli/." "$device/"
adb shell "cd '$device' && sh studio.sh stage"
```

Keep the directory name for cleanup. The builder checks the released Java sources, applies `rows.patch`, `split.patch` and `reuse.patch` only to a temporary copy and checks both variants before and after adding the same experimental session options. The launchers use the original file-backed `NativeDeux.predict` path. Staging checks the APK, its own release manifest, 27 graph hashes, demo and both native libraries before the smoke test. On a verification error, stop and check the dependency or APK version. Never substitute a different model.

## Compare

```bash
adb shell "cd '$device' && sh studio.sh run base base 1"
adb shell "cd '$device' && sh studio.sh run tuned w4 1"
adb shell "cd '$device' && sh studio.sh run tuned w6 1"
adb shell "cd '$device' && sh studio.sh run tuned w6f8 1"
```

Arguments select the source (`base` or `tuned`), execution mode and demo slot (0–5). Slot 1 starts at sample 374850, Studio's third passage. Each call processes 573,300 stereo frames with full attention and writes two Float32 streams temporarily. Start with `base base` per slot. Repeat in reverse order under comparable thermal conditions. Each later run must match the first output SHA-256 exactly. Slots 1 and 3 also have digest checks against the previous measurements on the Galaxy S26 Ultra. A different CPU implementation can produce a different digest. Treat such a result as unqualified. A mismatched output, incomplete call count or runtime error returns a nonzero status. Only a successful command with a final `studio-result` line is evidence of completion.

Mode `base` runs the normal sequential batches with spinning off. `spin4`, `spin6` and `spin8` enable intra-op spinning. `cpu6` and `cpu8` change only the thread count. `noKleidi` disables KleidiAI. `w4` and `w8` explicitly request concurrent independent batches with one thread per worker. These experimental modes bypass automatic schedule selection and do not establish production eligibility. Compare one change at a time.

Only the `tuned` arm exposes six workers or different pool sizes for the two graph families. The `w6` mode uses six workers throughout. A mode of the form `wTfF` uses T workers for temporal attention over independent bands and F workers for frequency attention over independent frame batches. T and F can each be 4, 6 or 8 up to the number of available processors. For example, `w6f8` uses six temporal workers and eight frequency workers. The two pools run sequentially, with no change to front or head thread counts, input geometry, batch sizes or model parameters.

For each `tuned` worker run, `temporalMs` and `frequencyMs` measure the elapsed time for each family over all twelve layers. They include worker setup, tensor packing, inference, scatter and teardown. They exclude model initialization, front and reconstruction, and are already part of overall time. The CLI validates worker settings on every layer and cross-checks the session counts in the inference profile. The host scheduling test checks all nine combinations without using a model. It cannot substitute for the on-device PCM and timing checks.

The CLI reports elapsed time, process CPU time, process peak RSS in KiB and intermediate memory samples. The timed region includes graph cache verification, buffers, transforms, sessions, inference and file commit. It excludes staging, process startup, loading native libraries and result inspection. Sequential execution has 335 model calls and the worker pipelines have 1,727. Each completed run creates a unique local profile. Overlapping worker durations cannot be summed as elapsed time. This is one 13-second separation passage. It excludes the rest of the song, beat tracking, note analysis, lighting and export.

## Retain sessions across passages

The optional CPU-only sequence uses the same pinned runtime as the other public CPU tests. Run each arm in a fresh process after staging, with time for the device to cool between commands. The staging directory must be the one created above.

```bash
adb shell "cd '$device' && sh studio.sh resident arena"
adb shell "cd '$device' && sh studio.sh resident direct"
```

These commands force the six-worker schedule on the tuned build for demo slots 1, 3 and 1. They require an appropriate test device with at least six cores. Retaining sessions can consume several GiB and displace other apps. Watch actual memory pressure and device temperature. Stop the probe if the system becomes distressed. The arena arm uses ONNX Runtime's CPU arena and the direct arm turns it off. Neither uses QNN. Each session is keyed by graph name only inside a single process with one model, schedule and provider. Never reuse this key across model or runtime changes.

Require three successful `studio-result` records and the final `studio-sequence` summary. All PCM digests must match the independent pinned controls. The first passage opens 27 sessions. Each later passage runs all graphs, checks all layer counts, opens no sessions and verifies 27 distinct cache hits. The reported high water mark is cumulative. The final elapsed time also includes digest checks, profile writes, and closing the retained sessions.

## Clean up

After the process exits, save only the desired console records or individual text profiles. The extracted models and audio stay on the device. An interrupted run can leave a lock directory. Confirm the process is gone before removing that empty `.busy` directory and cleaning up.

```bash
adb shell "cd '$device' && sh studio.sh clean && cd .. && rmdir '$device'"
```
