#!/usr/bin/env bash
# Produce a local unsigned candidate only. Production signing is a separate operation.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/play
exec 9>build/play/.lock
flock -n 9 || { echo 'Another Play build is running.' >&2; exit 1; }
rm -f build/play/verified.json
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
python3 tools/play_bundle.py stage
play/gradlew -p play --no-daemon --console plain :app:bundleRelease
bundle=play/app/build/outputs/bundle/release/app-release.aab
python3 tools/play_bundle.py verify "$bundle" --bundletool "$bundletool" >build/play/verified.tmp
mv build/play/verified.tmp build/play/verified.json
cat build/play/verified.json
echo "Verified unsigned candidate at $bundle"
