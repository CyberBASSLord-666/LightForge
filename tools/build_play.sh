#!/usr/bin/env bash
# Produce a local unsigned candidate only. Production signing is a separate operation.
set -euo pipefail
cd "$(dirname "$0")/.."
flags=()
quick=false
cues=false
out=build/play
app_build=play/app/build
if [[ $# == 1 && $1 == --quick-only ]]; then
    flags=(--quick-only)
    quick=true
    out+=/quick-only
    app_build+=/quick-only
elif [[ $# == 1 && $1 == --native-cues ]]; then
    flags=(--native-cues)
    quick=true
    cues=true
    out+=/native-cues
    app_build+=/native-cues
elif [[ $# != 0 ]]; then
    echo 'Usage: tools/build_play.sh [--quick-only | --native-cues]' >&2
    exit 2
fi
mkdir -p "$out"
exec 9>build/play/.lock
flock -n 9 || { echo 'Another Play build is running.' >&2; exit 1; }
rm -f "$out/verified.json"
: "${ANDROID_HOME:?Set ANDROID_HOME to an SDK with platform 36 and build tools 35.0.0.}"
[[ -f "$ANDROID_HOME/platforms/android-36/android.jar" ]]
bundletool="${BUNDLETOOL_JAR:-$PWD/build/play/bundletool-all-1.18.2.jar}"
if [[ ! -f "$bundletool" && -z "${BUNDLETOOL_JAR:-}" ]]; then
    curl --fail --location --silent --show-error --retry 2 --max-time 240 \
        https://github.com/google/bundletool/releases/download/1.18.2/bundletool-all-1.18.2.jar \
        -o "$bundletool.part"
    mv "$bundletool.part" "$bundletool"
fi
echo "378b5434cd1378bef6b2bc527b8c7f0ff2584b273830335bce54d6d0813c8584  $bundletool" | sha256sum --check -
python3 tools/sync_version.py --check
python3 tools/bootstrap_native_runtime.py
python3 -m unittest discover -s play/tests
python3 tools/play_bundle.py stage "${flags[@]}"
play/gradlew -p play --no-daemon --console plain "-PlightforgeQuickOnly=$quick" "-PlightforgeNativeCues=$cues" :app:bundleRelease
bundle="$app_build/outputs/bundle/release/app-release.aab"
python3 tools/play_bundle.py verify "$bundle" --bundletool "$bundletool" "${flags[@]}" >"$out/verified.tmp"
mv "$out/verified.tmp" "$out/verified.json"
cat "$out/verified.json"
echo "Verified unsigned candidate at $bundle"
