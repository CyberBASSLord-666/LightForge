#!/usr/bin/env bash
# Linux host tests for the portable C++20 provider and the real Java/JNI boundary.
set -euo pipefail
cd "$(dirname "$0")/../.."
tmp=$(mktemp -d "${TMPDIR:-/tmp}/lightforge-native.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT

jdk=${LIGHTFORGE_JAVA_HOME:-${JAVA_HOME_17_X64:-${JAVA_HOME:-${LIGHTFORGE_TOOLCHAIN_DIR:-"$PWD/../toolchain"}/jdk17}}}
if [[ ! -x "$jdk/bin/javac" || $("$jdk/bin/javac" -version) != "javac 17."* ]]; then
    echo 'Set LIGHTFORGE_JAVA_HOME to a JDK 17 installation with Linux JNI headers.' >&2
    exit 2
fi
cpp=(g++ -std=c++20 -O3 -Wall -Wextra -Wpedantic -Werror -ffp-contract=off -fPIC)
"${cpp[@]}" -c play/native/cues.cpp -o "$tmp/cues.o"
"${cpp[@]}" "$tmp/cues.o" play/tests/native/cues_test.cpp -o "$tmp/cues_test"
"${cpp[@]}" "$tmp/cues.o" play/native/measure.cpp -o "$tmp/measure"
"${cpp[@]}" -shared "$tmp/cues.o" play/native/jni.cpp -I"$jdk/include" -I"$jdk/include/linux" \
    -o "$tmp/liblightforge_cues.so"
# Exercise malformed inputs without treating a crashed JVM as a successful rejection.
cat > "$tmp/RejectInvalid.java" <<'JAVA'
package com.cyberbasslord.lightforge;
import java.nio.file.*;
import java.util.concurrent.TimeUnit;
public final class RejectInvalid {
    public static void main(String[] inputs) throws Exception {
        Path projects = Files.createTempDirectory(Paths.get(inputs[0]).getParent(), "projects");
        Path audio = Files.createDirectory(projects.resolve("test")).resolve("audio.wav");
        try (NativeCueJob job = new NativeCueJob()) {
            for (String input : inputs) {
                Files.copy(Paths.get(input), audio, StandardCopyOption.REPLACE_EXISTING);
                String token = job.start(projects.toFile(), "test");
                if (token.isEmpty() && Files.size(audio) > 44)
                    throw new AssertionError("Malformed header did not reach JNI");
                long start = System.nanoTime();
                String value;
                while ((value = job.poll(token)).isEmpty()) {
                    if (System.nanoTime() - start > TimeUnit.SECONDS.toNanos(5))
                        throw new AssertionError("Stalled malformed input");
                    Thread.sleep(5);
                }
                if (!"null".equals(value)) throw new AssertionError("Accepted malformed input");
            }
        }
    }
}
JAVA
"$jdk/bin/javac" --release 8 -encoding UTF-8 -Xlint:all -Werror -d "$tmp" \
    android/src/com/cyberbasslord/lightforge/NativeCueJob.java play/tests/native/NativeCueJobTest.java \
    "$tmp/RejectInvalid.java"
demo=web/demo/glass-castle.wav

python3 - "$tmp" "$jdk/bin/java" "$demo" <<'PY'
import json
import math
from pathlib import Path
import struct
import subprocess
import sys
import wave

tmp, java, demo = map(Path, sys.argv[1:])
jni = [java, '-Xcheck:jni', '-ea', '-Djava.library.path=' + str(tmp), '-cp', tmp,
       'com.cyberbasslord.lightforge.NativeCueJobTest']


def compare(path):
    direct = subprocess.check_output([tmp / 'measure', path], timeout=30)
    bridge = subprocess.check_output([*jni, path], timeout=30)
    if direct != bridge:
        raise ValueError(f'{path.name} differed between C++ and JNI')
    data = json.loads(direct)
    with wave.open(str(path), 'rb') as wav:
        if (data['rate'], data['frames']) != (wav.getframerate(), wav.getnframes()):
            raise ValueError('Sample clock mismatch')
    return data['events']


def write_pcm(path, frames, impulses):
    pcm = bytearray(4 * frames)
    for sample, left, right in impulses:
        struct.pack_into('<hh', pcm, 4 * sample, left, right)
    with wave.open(str(path), 'wb') as wav:
        wav.setparams((2, 2, 44100, 0, 'NONE', 'not compressed'))
        wav.writeframes(pcm)


dense = tmp / 'dense.wav'
write_pcm(dense, 2063881, [(i, 25000, 25000) for i in range(0, 2063881, 1764)])
subprocess.run([tmp / 'cues_test', demo, dense], check=True, timeout=30)
demo_events = compare(demo)
if not demo_events:
    raise ValueError('Demo returned no cues')

# Isolated impulses vary in power and cross both 88-frame detector windows and
# 4096-frame read boundaries. The final sample belongs to a partial window.
impulses = [(0, 4096, 4096), (4095, 16384, 16384), (8192, 30000, 30000),
            (12408, 16384, -16384), (16407, 18000, 0), (20507, 0, -18000),
            (24987, 8000, 16000), (28820, -16000, 8000), (34122, -24000, 24000)]
signal = tmp / 'stereo.wav'
write_pcm(signal, impulses[-1][0] + 1, impulses)
events = compare(signal)
if [(t, lane) for t, lane, _, _ in events] != [(t, 0) for t, _, _ in impulses]:
    raise ValueError('Impulse timing or lane mismatch')
if [pan for _, _, _, pan in events] != [0, 0, 0, 0, -1000, 1000, 600, -600, 0]:
    raise ValueError('Stereo energy or phase mismatch')
if not (0 < events[0][2] < events[1][2] < events[2][2] <= 1000):
    raise ValueError('Increasing pulse power did not increase attack strength')
# Invert only the right channel. Keep timing and prior adaptation identical.
inverted = tmp / 'inverted.wav'
write_pcm(inverted, impulses[-1][0] + 1, [(t, left, -right) for t, left, right in impulses])
if events != compare(inverted):
    raise ValueError('Polarity inversion changed attack strength')

# A quiet bright attack under sustained bass must remain a mix cue.
# Cross the 4096-sample input boundary without double-counting the attack.
bed = tmp / 'held-note.wav'
start = 4096 * 4 - 7
samples = []
for i in range(26000):
    tone = round(9000 * math.sin(math.tau * 73 * i / 44100))
    high = (1450 if i % 2 else -1450) if start <= i < start + 320 else 0
    samples.append((i, tone, tone + high))
write_pcm(bed, len(samples), samples)
bright = [e for e in compare(bed) if abs(e[0]-start) < 1764]
if len(bright) != 1 or bright[0][1] != 0 or abs(bright[0][0]-start) > 2 or bright[0][3] < 900:
    raise ValueError(f'Masked attack missing, duplicated, mistimed or misclassified: {bright}')
if not 480 <= bright[0][2] <= 650:
    raise ValueError('Treble-only contribution exceeds its allowed range')
write_pcm(bed, len(samples), [(i, left, left) for i, left, _ in samples])
if any(abs(e[0]-start) < 1764 for e in compare(bed)):
    raise ValueError('A held tone created a spurious attack at a buffer boundary')
print('PASS: a masked treble attack produced one stereo mix cue with no extra impulse on a held note')

empty = tmp / 'zero-frames.wav'
bad = tmp / 'bad-header.wav'
write_pcm(empty, 0, [])
bad.write_bytes(b'FAIL' + signal.read_bytes()[4:])
for path in (empty, bad):
    rejection = subprocess.run([tmp / 'measure', path], capture_output=True, timeout=10)
    if rejection.returncode != 1 or rejection.stdout:
        raise ValueError(f'{path.name} did not fail cleanly')
subprocess.run([*jni[:-1], 'com.cyberbasslord.lightforge.RejectInvalid', empty, bad],
               check=True, timeout=15)
print(f'PASS: C++ and JNI agree for {len(demo_events)} demo events and {len(events)} exact stereo impulses')
print('PASS: rejected empty and corrupt WAVs without emitting cues')
PY
