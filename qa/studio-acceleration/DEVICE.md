# Replaying a Studio passage on Android

This opt-in CLI measures the original Float32 Deux separator on the built-in demo from an installed, signed LightForge 2.4.6 APK. It runs in a temporary shell process on an ARM64 device. It does not install an app, contact a server or open personal projects. Allow about 1 GiB of temporary storage for the extracted graphs and runtime. Keep the device idle with sufficient memory headroom.

## Build and stage

Use Linux, Bash, GNU patch, JDK 17, Android SDK platform 36 and build-tools 35.0.0. The build expects the pinned ONNX Runtime 1.25.1 Android Java archive prepared by `tools/bootstrap_native_runtime.py`. Standard toolchain overrides are `LIGHTFORGE_TOOLCHAIN_DIR`, `LIGHTFORGE_JAVA_HOME` and `ANDROID_SDK_ROOT`. Run from the repository root with one authorized ADB device connected.

```bash
work=$(mktemp -d)
bash qa/studio-acceleration/build-studio.sh "$work/cli"
device=$(adb shell 'umask 077; mktemp -d /data/local/tmp/lfstudio.XXXXXXXX' | tr -d '\r')
[[ "$device" =~ ^/data/local/tmp/lfstudio\.[[:alnum:]]{8}$ ]] || exit 1
adb push "$work/cli/." "$device/"
adb shell "cd '$device' && sh studio.sh stage"
```

Keep the directory name for cleanup. The builder checks the released Java sources, applies `rows.patch` only to a temporary copy and checks both variants before and after adding the same experimental session options. The launchers use the original file-backed `NativeDeux.predict` path. Staging checks the APK, its own release manifest, 27 graph hashes, demo and both native libraries before the smoke test. On a verification error, stop and check the dependency or APK version. Never substitute a different model.

## Compare

```bash
adb shell "cd '$device' && sh studio.sh run base base 1"
adb shell "cd '$device' && sh studio.sh run tuned base 1"
```

Arguments select the source (`base` or `tuned`), execution mode and demo slot (0–5). Slot 1 starts at sample 374850, Studio's third passage. Each call processes 573,300 stereo frames with full attention and writes two Float32 streams temporarily. Start with `base base` per slot. Repeat in reverse order under comparable thermal conditions. Each later run must match the first output SHA-256 exactly. A mismatched output, incomplete call count or runtime error returns a nonzero status. Only a successful command with a final `studio-result` line is evidence of completion.

Mode `base` runs the normal sequential batches with spinning off. `spin4`, `spin6` and `spin8` enable intra-op spinning. `cpu6` and `cpu8` change only the thread count. `noKleidi` disables KleidiAI. `w4` and `w8` explicitly request concurrent independent batches with one thread per worker. These experimental modes bypass automatic schedule selection and do not establish production eligibility. Compare one change at a time.

The CLI reports elapsed time, process CPU time, process peak RSS in KiB and intermediate memory samples. The timed region includes graph cache verification, buffers, transforms, sessions, inference and file commit. It excludes staging, process startup, loading native libraries and result inspection. Sequential execution has 335 model calls and the worker pipelines have 1,727. Each completed run creates a unique local profile. Overlapping worker durations cannot be summed as elapsed time. This is one 13-second separation passage. It excludes the rest of the song, beat tracking, note analysis, lighting and export.

## Clean up

After the process exits, save only the desired console records or individual text profiles. The extracted models and audio stay on the device. An interrupted run can leave a lock directory. Confirm the process is gone before removing that empty `.busy` directory and cleaning up.

```bash
adb shell "cd '$device' && sh studio.sh clean && cd .. && rmdir '$device'"
```
