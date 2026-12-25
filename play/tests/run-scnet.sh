#!/usr/bin/env bash
# Linux x86-64 test of real SCNet inference, JNI lifecycle and direct C++ parity.
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp=$(mktemp -d "${TMPDIR:-/tmp}/lightforge-scnet.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
jdk=${LIGHTFORGE_JAVA_HOME:-${JAVA_HOME_17_X64:-${JAVA_HOME:-${LIGHTFORGE_TOOLCHAIN_DIR:-"$PWD/../toolchain"}/jdk17}}}
if [[ ! -x "$jdk/bin/javac" || $("$jdk/bin/javac" -version) != "javac 17."* ]]; then
    echo 'Set LIGHTFORGE_JAVA_HOME to a JDK 17 installation with Linux JNI headers.' >&2
    exit 2
fi
PYTHONPATH=tools python3 - "$tmp" <<'PY'
import json
from pathlib import Path
import sys
import wave
import zipfile

import bootstrap_native_runtime as runtime
import play_runtime
import scnet_native

tmp = Path(sys.argv[1])
host = runtime.prepare(check=True)['host']
scnet_native.headers(tmp / 'headers')
with zipfile.ZipFile(runtime.DEST / host['name']) as jar:
    (tmp / 'libonnxruntime.so').write_bytes(jar.read('ai/onnxruntime/native/linux-x64/libonnxruntime.so'))
(tmp / 'libonnxruntime.so.1').symlink_to('libonnxruntime.so')
model = tmp / 'graph.onnx'
model.write_bytes(play_runtime.scnet().read_bytes())
if not runtime.matches(model, json.loads(play_runtime.CARD.read_text())):
    raise ValueError('Changed SCNet graph')


def write(name, data):
    with wave.open(str(tmp / name), 'wb') as wav:
        wav.setparams((2, 2, 44100, 0, 'NONE', 'not compressed'))
        wav.writeframes(data)


window = 11 * 44100
with wave.open('web/demo/glass-castle.wav', 'rb') as demo:
    write('input.wav', demo.readframes(window))
write('silent.wav', bytes(window * 4))
write('tail.wav', bytes((window + 1) * 4))
PY

cpp=(g++ -std=c++20 -O3 -pthread -DLF_SCNET_DRUM_TREBLE=1 -DLF_SCNET_MELODY=1 -ffp-contract=off -Wall -Wextra -Werror -fPIC -isystem "$tmp/headers")
# Check the streaming melody detector independently of model inference.
"${cpp[@]}" play/tests/native/melody_test.cpp -o "$tmp/melody-test"
"$tmp/melody-test"
"${cpp[@]}" play/tests/native/scnet_dsp_test.cpp -L"$tmp" '-Wl,-rpath,$ORIGIN' -lonnxruntime -o "$tmp/scnet-dsp-test"
"$tmp/scnet-dsp-test"
"${cpp[@]}" -c play/native/cues.cpp -o "$tmp/cues.o"
"${cpp[@]}" -c play/native/evaluation/scnet.cpp -o "$tmp/scnet.o"
link=("$tmp/cues.o" "$tmp/scnet.o" -L"$tmp" '-Wl,-rpath,$ORIGIN' -lonnxruntime)
"${cpp[@]}" -DLF_SCNET_EVALUATION play/native/measure.cpp "${link[@]}" -o "$tmp/measure"
"${cpp[@]}" -shared play/native/scnet_jni.cpp -I"$jdk/include" -I"$jdk/include/linux" \
    "${link[@]}" -o "$tmp/liblightforge_scnet.so"

# Stand in for the Android service, exercising the production NativeScnet class.
cat > "$tmp/ScnetService.java" <<'JAVA'
package com.cyberbasslord.lightforge;
import java.io.InputStream;
import java.nio.file.*;
import java.util.concurrent.*;
import static com.cyberbasslord.lightforge.NativeScnet.analyze;
import static com.cyberbasslord.lightforge.NativeScnet.cancel;

final class ScnetService {
    static int completed;
    static int polls;
    static final CountDownLatch processing = new CountDownLatch(1);
    static final RuntimeException callbackFailure = new RuntimeException("synthetic callback failure");

    static boolean cancelled(long token) {
        if (token == 5 && ++polls == 32) processing.countDown();
        return token == 1;
    }

    static void onWindow(long token, int count) {
        assert count == ++completed;
        if (token == 3) throw callbackFailure;
        if (token == 4) cancel(token);
        if (token == 6) cancel(token - 1);
    }

    public static void main(String[] args) throws Exception {
        byte[] graph;
        try (InputStream input = Files.newInputStream(Paths.get("graph.onnx"))) {
            graph = ScnetInput.verifiedModel(input);
        }
        NativeScnet.load();
        cancel(1);
        assert analyze("input.wav", graph, 1) == null;
        assert analyze("input.wav", graph, 0) == null;
        assert analyze("input.wav", new byte[1], 2) == null;
        assert analyze("input.wav", new byte[graph.length], 2) == null;
        assert analyze("graph.onnx", graph, 2) == null;
        assert completed == 0;
        try {
            analyze("silent.wav", graph, 3);
            throw new AssertionError("Missing callback exception");
        } catch (RuntimeException error) {
            assert error == callbackFailure;
        }
        assert completed == 1;
        completed = 0;
        assert analyze("tail.wav", graph, 4) == null;
        assert completed == 1;
        completed = 0;
        FutureTask<String> running = new FutureTask<>(() -> analyze("input.wav", graph, 5));
        new Thread(running).start();
        assert processing.await(20, TimeUnit.SECONDS);
        // During the expensive first window the owner must reject other work.
        assert analyze("silent.wav", graph, 88) == null;
        Thread.sleep(250);
        cancel(5);
        assert running.get(20, TimeUnit.SECONDS) == null;
        assert completed == 0;
        String silent = analyze("silent.wav", graph, 6);
        assert completed == 1 && silent.endsWith("\"events\":[],\"melody\":[]}");
        completed = 0;
        String tail = analyze("tail.wav", graph, 7);
        assert completed == 2 && tail.contains("\"frames\":485101,") && tail.endsWith("\"events\":[],\"melody\":[]}");
        completed = 0;
        String result = analyze("input.wav", graph, 8);
        assert completed == 1 && result != null;
        System.out.println(result);
    }
}
JAVA
"$jdk/bin/javac" --release 8 -encoding UTF-8 -Xlint:all -Werror -d "$tmp" \
    android/src/com/cyberbasslord/lightforge/{ScnetInput,NativeScnet}.java "$tmp/ScnetService.java"
cd "$tmp"
timeout 180 "$jdk/bin/java" -Xcheck:jni -ea -Djava.library.path=. -cp . \
    com.cyberbasslord.lightforge.ScnetService > jni.json
timeout 120 ./measure input.wav graph.onnx > direct.json
cmp jni.json direct.json
python3 - <<'PY'
import json
from pathlib import Path

cues = json.loads(Path('jni.json').read_text())
if (cues['version'], cues['rate'], cues['frames'], cues['lanes']) != (1, 44100, 485100, 226):
    raise ValueError('Unexpected SCNet timeline')
if cues['provider'] != 'scnet-982289314941-ort1251-w485100-s363825-v1-treble-v2-melody-v1':
    raise ValueError('Unexpected SCNet provider')
notes = cues['melody']
if not notes or len(notes) > 4096 or any(
        not (0 <= f < cues['frames'] and lane in (6, 7) and 0 < power <= 1000 and
             30 <= midi <= 96 and abs(pan) <= 1000) for f, lane, power, midi, pan in notes):
    raise ValueError('Unexpected SCNet note candidates')
events = cues['events']
if not events or any(e[1] not in (1, 5, 6, 7) or not 0 <= e[0] < cues['frames'] for e in events):
    raise ValueError('Unexpected SCNet events')
print(f'PASS: JNI and direct SCNet agree on {len(events)} events, with cancellation, progress and restart checks')
PY
