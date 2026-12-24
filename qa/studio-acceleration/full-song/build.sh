#!/usr/bin/env bash
# Host checks use the existing Android CPU bindings. Building the device CLI is opt-in.
set -euo pipefail
umask 077
here="$(cd "$(dirname "$0")" && pwd)"
root="${LIGHTFORGE_ROOT:-$(cd "$here/../../.." && pwd)}"
tools="${LIGHTFORGE_TOOLCHAIN_DIR:-$root/../toolchain}"
jdk="${LIGHTFORGE_JAVA_HOME:-$tools/jdk17}"
sdk="${ANDROID_SDK_ROOT:-$tools/android-sdk}"
ndk="${ANDROID_NDK_HOME:-$tools/android-ndk-r28c}"
android="$sdk/platforms/android-36/android.jar"
d8="$sdk/build-tools/35.0.0/d8"
ort="$tools/onnx/classes.jar"
src="$root/android/src/com/cyberbasslord/lightforge"
qa="$root/qa/studio-acceleration"
export JAVA_HOME="$jdk"
export PATH="$jdk/bin:$PATH"
if [[ $# != 1 ]]; then echo 'Usage: build.sh test | NEW_OUTPUT_DIRECTORY' >&2; exit 2; fi
out=$1
[[ "$out" == test || ( ! -e "$out" && ! -L "$out" ) ]] || { echo 'Choose a new output directory' >&2; exit 2; }
tmp=$(mktemp -d "${TMPDIR:-/tmp}/lf-full.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
sh "$here/test-monitor.sh"
"$jdk/bin/javac" -version | grep -E '^javac 17[.]'
check() {
    local got
    got=$(sha256sum < "$1")
    [[ ${got%% *} == "$2" ]] || { echo "Unexpected SHA-256 for ${1##*/}" >&2; exit 1; }
}
check "$ort" 3755d307aaa566daa1ebd4e9e792303fac78ea8517f29bfa49da5eb9a7a6051b
cp "$src"/{NativeDeux,NativeDeuxTransform,NativeExecutionPolicy,NativePassagePolicy,NativeInferenceProfile}.java "$tmp/"
check "$qa/rows.patch" 8b94e597e4fc824971bb90241e08b1f2893d4dd4b9f6eb0db9ab8aa9b0471569
check "$qa/split.patch" ef3e830c93d48eefc8aeb02d7bc945dc9afad69d4875b5e8f5d2ba3c53cbba88
patch --batch --forward --fuzz=0 "$tmp/NativeDeux.java" < "$qa/rows.patch"
patch --batch --forward --fuzz=0 -d "$tmp" -p1 < "$qa/split.patch"
check "$tmp/NativeDeux.java" e210b6f04029b4f7f7aa012a4f7e92b79dc17993d430083133d7517454fdbc89
patch --batch --forward --fuzz=0 "$tmp/NativeDeux.java" < "$here/resident.patch"
check "$tmp/NativeDeux.java" b272f44ae35223ef0da3ddef3cd133952d349cee618656d16a1da72b28c50295
check "$tmp/NativeDeuxTransform.java" 991b06501cfb88b904d0b714a525c389f169f00c231248b0e961b70f257e90b5
check "$tmp/NativeExecutionPolicy.java" cfa2b265e34bd3d7680a0d5e0f93782b9f5ede3f41f0dedaf0421d2381be8f33
check "$tmp/NativePassagePolicy.java" bdc42118b4085681ee67cd674a215f3606c49f2ce521ac792ce3370af58a2d41
check "$tmp/NativeInferenceProfile.java" 2ab362d4554676b1281427d0fbea922061ebc980ff99af132f6d2e3eb45f1e4c
mkdir "$tmp"/{classes,test,outputs}
"$jdk/bin/javac" --release 8 -encoding UTF-8 -cp "$android:$ort" -d "$tmp/classes" \
    "$tmp/"*.java "$here/"{Studio,Compare,Replay}.java
"$jdk/bin/javac" --release 8 -encoding UTF-8 -cp "$tmp/classes:$android:$ort" -d "$tmp/test" "$here/Verify.java"
"$jdk/bin/java" -Xmx240m -cp "$tmp/test:$tmp/classes:$android:$ort" com.cyberbasslord.lightforge.Verify "$tmp/test"
[[ "$out" == test ]] && exit 0

# No network access. Use a separately supplied ORT-QNN archive for headers and ABI.
aar="${ORT_QNN_AAR:?Set ORT_QNN_AAR to the local onnxruntime-android-qnn-1.25.1.aar}"
check "$aar" 1b43d86e5b08a43f11f72bac76bedc85e6536fd821f5f6655a9f5ce06ccb9459
unzip -q "$aar" 'headers/*' 'jni/arm64-v8a/*.so' -d "$tmp"
cp "$tmp/jni/arm64-v8a/"*.so "$tmp/outputs/"
clang="$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/aarch64-linux-android28-clang++"
"$clang" -std=c++20 -fPIC -shared -nostdlib++ -I"$tmp/headers" -O3 -fno-exceptions -fno-rtti \
    -fvisibility=hidden -Wl,-z,max-page-size=16384,-z,now,-z,relro,-z,noexecstack,-s \
    -Wall -Wextra -Werror "$here/assignment.cpp" -L"$tmp/outputs" -lonnxruntime -o "$tmp/outputs/epassign.so"
"$d8" --lib "$android" --min-api 28 --release --output "$tmp/outputs/full.jar" \
    "$tmp/classes/com/cyberbasslord/lightforge/"*.class "$ort"
cp "$here/run.sh" "$here/monitor.sh" "$tmp/outputs/"
(cd "$tmp/outputs" && sha256sum full.jar *.so run.sh monitor.sh >full.sum)
mkdir -- "$out"
cp "$tmp/outputs/"* "$out/"
(cd "$out" && sha256sum --check full.sum)
