#!/usr/bin/env bash
# Run from anywhere. Defaults to exact layout checks. --benchmark also times one
# whole 60-band host pack + scatter sweep, excluding ONNX sessions and audio.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="${LIGHTFORGE_ROOT:-$(cd "$here/../.." && pwd)}"
tools="${LIGHTFORGE_TOOLCHAIN_DIR:-$root/../toolchain}"
jdk="${LIGHTFORGE_JAVA_HOME:-$tools/jdk17}"
sdk="${ANDROID_SDK_ROOT:-$tools/android-sdk}"
cp="$sdk/platforms/android-36/android.jar:$tools/onnx/classes.jar"
src="$root/android/src/com/cyberbasslord/lightforge"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/lf-rows.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
cp "$src/NativeDeux.java" "$tmp/NativeDeux.java"
patch --silent "$tmp/NativeDeux.java" < "$here/rows.patch"
cat > "$tmp/AppDiagnostics.java" <<'JAVA'
package com.cyberbasslord.lightforge;
final class AppDiagnostics {
    static void log(android.content.Context c,String level,String tag,String message) {}
    static boolean flush(long timeout) { return true; }
}
JAVA
"$jdk/bin/javac" --release 8 -encoding UTF-8 -cp "$cp" -d "$tmp" \
    "$tmp/NativeDeux.java" "$src"/{NativeDeuxTransform,NativeExecutionPolicy,NativePassagePolicy,NativeInferenceProfile}.java \
    "$here/NativeDeuxRowsTest.java" "$tmp/AppDiagnostics.java"
"$jdk/bin/java" -Xmx256m -XX:MaxDirectMemorySize=256m -cp "$tmp:$cp" \
    com.cyberbasslord.lightforge.NativeDeuxRowsTest "$@"
