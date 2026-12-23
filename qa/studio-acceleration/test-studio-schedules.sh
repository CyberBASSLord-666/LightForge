#!/usr/bin/env bash
set -euo pipefail
umask 077
here="$(cd "$(dirname "$0")" && pwd)"
root="${LIGHTFORGE_ROOT:-$(cd "$here/../.." && pwd)}"
tools="${LIGHTFORGE_TOOLCHAIN_DIR:-$root/../toolchain}"
jdk="${LIGHTFORGE_JAVA_HOME:-$tools/jdk17}"
sdk="${ANDROID_SDK_ROOT:-$tools/android-sdk}"
android="$sdk/platforms/android-36/android.jar"
ort="$tools/onnx/classes.jar"
src="$root/android/src/com/cyberbasslord/lightforge"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/lf-schedules.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
cp "$src"/{NativeDeux,NativeDeuxTransform,NativeExecutionPolicy,NativePassagePolicy,NativeInferenceProfile}.java "$tmp/"
patch --batch --forward --fuzz=0 "$tmp/NativeDeux.java" < "$here/rows.patch"
patch --batch --forward --fuzz=0 -d "$tmp" -p1 < "$here/split.patch"
patch --batch --forward --fuzz=0 "$tmp/NativeDeux.java" < "$here/reuse.patch"
printf 'package com.cyberbasslord.lightforge; final class Arm { static final String NAME = "tuned"; }\n' > "$tmp/Arm.java"
mkdir "$tmp/classes"
"$jdk/bin/javac" --release 8 -cp "$android:$ort" -d "$tmp/classes" \
  "$here"/{Studio,StudioSchedulesTest}.java "$tmp/"*.java
for t in 4 6 8; do
    for f in 4 6 8; do
        "$jdk/bin/java" -cp "$tmp/classes:$android:$ort" com.cyberbasslord.lightforge.StudioSchedulesTest "$t" "$f"
    done
done
