#!/usr/bin/env bash
# Build two CLI DEX archives without modifying application sources or running a phone.
set -euo pipefail
umask 077
if (( $# != 1 )); then echo 'Usage: build-studio.sh NEW_OUTPUT_DIRECTORY' >&2; exit 2; fi
here="$(cd "$(dirname "$0")" && pwd)"
root="${LIGHTFORGE_ROOT:-$(cd "$here/../.." && pwd)}"
tools="${LIGHTFORGE_TOOLCHAIN_DIR:-$root/../toolchain}"
jdk="${LIGHTFORGE_JAVA_HOME:-$tools/jdk17}"
sdk="${ANDROID_SDK_ROOT:-$tools/android-sdk}"
android="$sdk/platforms/android-36/android.jar"
d8="$sdk/build-tools/35.0.0/d8"
ort="$tools/onnx/classes.jar"
src="$root/android/src/com/cyberbasslord/lightforge"
patchfile="$root/qa/studio-acceleration/rows.patch"
out=$1
[[ ! -e "$out" && ! -L "$out" ]] || { echo 'Choose a new output directory' >&2; exit 2; }
export JAVA_HOME="$jdk"
export PATH="$jdk/bin:$PATH"
tmp=$(mktemp -d "${TMPDIR:-/tmp}/lf-studio.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
"$jdk/bin/javac" -version | grep -E '^javac 17[.]'
check() {
    local got
    got=$(sha256sum < "$1")
    [[ ${got%% *} == "$2" ]] || { echo "Unexpected SHA-256 for ${1##*/}" >&2; exit 1; }
}
check "$ort" 3755d307aaa566daa1ebd4e9e792303fac78ea8517f29bfa49da5eb9a7a6051b
cp "$src"/{NativeDeux,NativeDeuxTransform,NativeExecutionPolicy,NativePassagePolicy,NativeInferenceProfile}.java "$tmp/"
check "$tmp/NativeDeux.java" 869a482938c63eab530cc410d9054a0813eddab3b7d70454b06c57af6a28f771
check "$tmp/NativeDeuxTransform.java" 991b06501cfb88b904d0b714a525c389f169f00c231248b0e961b70f257e90b5
check "$tmp/NativeExecutionPolicy.java" 35e5ca193c8ba46157e79a5caa9997370eec1a3fdabc9670bf0d4f8616b62702
check "$tmp/NativePassagePolicy.java" bdc42118b4085681ee67cd674a215f3606c49f2ce521ac792ce3370af58a2d41
check "$tmp/NativeInferenceProfile.java" 34d27ca9183032fe418872083321f185abe2c6981be1ba1bcaaed98cd63f8c15
mkdir "$tmp/out"
for arm in base tuned; do
    mkdir -p "$tmp/$arm/classes"
    if [[ "$arm" == tuned ]]; then
        patch --batch --forward --fuzz=0 "$tmp/NativeDeux.java" < "$patchfile"
        check "$tmp/NativeDeux.java" 94f7a2ea3db04df11b94777882ea058f338e0ceb4f7811494575b72cd18dd77a
        check "$here/split.patch" ef3e830c93d48eefc8aeb02d7bc945dc9afad69d4875b5e8f5d2ba3c53cbba88
        patch --batch --forward --fuzz=0 -d "$tmp" -p1 < "$here/split.patch"
        check "$tmp/NativeDeux.java" e210b6f04029b4f7f7aa012a4f7e92b79dc17993d430083133d7517454fdbc89
        check "$here/reuse.patch" 7606e8b48c0f3329b9f766a5fdb52e1addfaa69f328f46dadcc9d4824fa9e96e
        patch --batch --forward --fuzz=0 "$tmp/NativeDeux.java" < "$here/reuse.patch"
        check "$tmp/NativeDeux.java" 5e021e8a07a6039cda3c71fcd75d25f95cf21f3535b2f4643062d284a6e96c3f
        check "$tmp/NativeExecutionPolicy.java" cfa2b265e34bd3d7680a0d5e0f93782b9f5ede3f41f0dedaf0421d2381be8f33
        check "$tmp/NativeInferenceProfile.java" 2ab362d4554676b1281427d0fbea922061ebc980ff99af132f6d2e3eb45f1e4c
    fi
    # The same optional ORT settings in both arms. Mode "base" leaves original values intact.
    sed -e 's/setIntraOpNumThreads(config.intraThreads)/setIntraOpNumThreads(Studio.intra(config.intraThreads))/' \
        -e 's/"session.intra_op.allow_spinning","0"/"session.intra_op.allow_spinning",Studio.spin()/' \
        -e '/options.addConfigEntry("session.intra_op.allow_spinning"/a\            if(Studio.mode.equals("noKleidi"))options.addConfigEntry("mlas.disable_kleidiai","1");' \
        "$tmp/NativeDeux.java" > "$tmp/$arm/NativeDeux.java"
    if [[ "$arm" == base ]]; then
        check "$tmp/$arm/NativeDeux.java" 083ab22120d79afed452448398450c113b1f4a21e69cdae592e20c0fcf1cfa7b
    else
        check "$tmp/$arm/NativeDeux.java" 4f281f1ac4bd27ea6fe07f9ff477046109990fa8ce3982ebdaa59943b23c8ed6
    fi
    printf 'package com.cyberbasslord.lightforge; final class Arm { static final String NAME = "%s"; }\n' \
        "$arm" > "$tmp/$arm/Arm.java"
    "$jdk/bin/javac" --release 8 -encoding UTF-8 -cp "$android:$ort" -d "$tmp/$arm/classes" \
        "$here/Studio.java" "$tmp/$arm"/{NativeDeux,Arm}.java \
        "$tmp"/{NativeDeuxTransform,NativeExecutionPolicy,NativePassagePolicy,NativeInferenceProfile}.java
    "$d8" --lib "$android" --min-api 26 --release --output "$tmp/out/$arm.jar" \
        "$tmp/$arm/classes/com/cyberbasslord/lightforge/"*.class "$ort"
done
cp "$here/studio.sh" "$tmp/out/"
(cd "$tmp/out" && sha256sum base.jar tuned.jar studio.sh > SHA256SUMS)
mkdir -- "$out"
cp "$tmp/out/"* "$out/"
(cd "$out" && sha256sum --check SHA256SUMS)
