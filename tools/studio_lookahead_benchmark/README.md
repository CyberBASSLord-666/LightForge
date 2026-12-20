# Native Studio passage throughput

This opt-in host comparison measures two adjacent passages processed serially
and concurrently. It uses the production `NativeDeux(File)` baseline and
the existing full-passage verification runner. Each passage gets its own
JVM and process-wide inference gate.

Run from the repository root with Python 3.11 or newer and the project
toolchain. The default location is `../toolchain`. The runner respects
`LIGHTFORGE_TOOLCHAIN_DIR`, `LIGHTFORGE_JAVA_HOME` and `ANDROID_SDK_ROOT`.
It uses JDK 17, the SDK 35 platform JAR, `test-json.jar`, and the pinned
ONNX Runtime 1.25.1 host JAR. The compile check requires no model files.

```sh
python3 tools/studio_lookahead_benchmark/run.py --compile-only
```

For a full run, restore the original Deux graphs under
`web/analysis/models/deux` and use an idle host with enough memory for two
inference processes. This command runs twelve full passes.

```sh
python3 tools/studio_lookahead_benchmark/run.py --run > studio-pairs.json
```

The input is the bundled 64-second demo. Zero-based windows 1–2 and 5–6
run concurrently first, while 3–4 run serially first. Each window uses
573,300 stereo frames starting at `index * 220500 - 66150`. Pair timers
include process startup, model loading, prediction, output writes and JVM
shutdown. After each timer stops, the runner checks all 27 graph profiles,
both full Float32 stems, and exact byte equality with serial execution.
Temporary outputs are removed after each pair. The JSON report includes
input hashes, host information, raw pair timings and median paired time
reduction. These host measurements cannot establish Android or whole-song
speed, memory headroom, thermal behavior or service reliability.
