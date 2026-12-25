#!/system/bin/sh
# Only in a fresh shell-owned directory created with mktemp as documented.
set -eu
umask 077
fail() { echo "$*" >&2; exit 1; }
usage() { fail "Expected stage | smoke | run {base|tuned} MODE SLOT | resident {arena|direct} | clean"; }
case "$(pwd -P)" in /data/local/tmp/lfstudio.????????) ;; *) fail 'Use a private lfstudio.XXXXXXXX directory' ;; esac
[ "$PWD" = "$(pwd -P)" ] || fail 'Refusing a linked working directory'
[ "$#" -gt 0 ] || usage
case "$1" in
    stage|smoke|clean) [ "$#" = 1 ] || usage; arm=base ;;
    resident)
        [ "$#" = 2 ] || usage
        case "$2" in arena|direct) ;; *) usage ;; esac
        arm=tuned ;;
    run)
        [ "$#" = 4 ] || usage
        case "$2" in base|tuned) arm=$2 ;; *) usage ;; esac
        case "$3" in base|spin[468]|cpu[468]|w[468]|w[468]f[468]|w[48]spin|w[48]spin[468]|noKleidi) ;; *) usage ;; esac
        case "$4" in [0-5]) ;; *) usage ;; esac
        ;;
    *) usage ;;
esac
mkdir .busy 2>/dev/null || fail 'A benchmark may still be active'
trap 'rmdir .busy' EXIT
trap 'exit 1' HUP INT TERM
run_studio() {
    CLASSPATH="$PWD/$arm.jar" LD_LIBRARY_PATH="$PWD" app_process64 -Xmx768m -Djava.library.path="$PWD" \
        /system/bin com.cyberbasslord.lightforge.Studio "$@"
}
thermal() {
    status=$(dumpsys thermalservice 2>/dev/null | awk '/Thermal Status: [0-9]/ {print $NF; exit}')
    battery=$(dumpsys battery 2>/dev/null | awk '/temperature: / {print $NF; exit}')
    echo "thermal=$1 status=${status:-NA} batteryTenthsC=${battery:-NA}"
}
if [ "$1" = clean ]; then
    [ ! -L deux ] || fail 'Unexpected model link'
    rm -f -- deux/block-??-time.onnx deux/block-??-frequency.onnx deux/head-[01].onnx deux/front.onnx deux/manifest.json
    if [ -d deux ]; then rmdir deux; fi
    rm -f -- base-?.sha stage.pcm profile-*.txt extract-*.partial .native-deux-*.partial
    rm -f -- libonnxruntime4j_jni.so libonnxruntime.so demo.wav base.jar tuned.jar SHA256SUMS studio.sh
    exit 0
fi
sha256sum -c SHA256SUMS || fail 'Transfer checksum failed'
chmod 400 base.jar tuned.jar
case "$1" in
    stage)
        apk=$(pm path com.cyberbasslord.lightforge | sed -n 's/^package://p' | head -n 1)
        [ -f "$apk" ] || fail 'The installed LightForge 2.4.6 APK is required'
        run_studio stage "$apk"
        chmod 500 libonnxruntime4j_jni.so libonnxruntime.so
        chmod 400 deux/*.onnx deux/manifest.json demo.wav
        run_studio smoke
        ;;
    smoke) run_studio smoke ;;
    resident)
        thermal start
        code=0
        run_studio resident "$2" || code=$?
        thermal finish
        exit "$code"
        ;;
    run)
        thermal start
        code=0
        run_studio run "$3" "$4" || code=$?
        thermal finish
        exit "$code"
        ;;
esac
