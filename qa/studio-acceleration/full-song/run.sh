#!/system/bin/sh
# Work only in a newly staged qa/studio-acceleration device directory.
set -eu
umask 077
fail() { echo "$*" >&2; exit 1; }
usage() { fail 'Expected run {demo|track} {htp|cpu} | compare {demo|track} [INDEX ...] | replay {demo|track} {export|verify} | clean'; }
case "$(pwd -P)" in /data/local/tmp/lfstudio.????????) ;; *) fail 'Use a private lfstudio.XXXXXXXX directory' ;; esac
[ "$PWD" = "$(pwd -P)" ] && [ -d qnn ] && [ ! -L qnn ] && [ ! -L deux ] || fail 'Unexpected link or stage'
for dir in qnn/cache qnn/full-*-* qnn/replay-*-*; do
    [ ! -L "$dir" ] || fail 'Unexpected result link'
done
[ "$#" -ge 1 ] || usage
action=$1
shift
case "$action" in
    run) [ "$#" = 2 ] || usage; case "$2" in cpu|htp) ;; *) usage ;; esac; entry=Studio ;;
    compare) [ "$#" -ge 1 ] || usage; entry=Compare ;;
    replay) [ "$#" = 2 ] || usage; case "$2" in export|verify) ;; *) usage ;; esac; entry=Replay ;;
    clean) [ "$#" = 0 ] || usage ;;
    *) usage ;;
esac
mkdir .busy 2>/dev/null || fail 'A benchmark may still be active'
trap 'rmdir .busy' EXIT
trap 'exit 1' HUP INT TERM
if [ "$action" = clean ]; then
    for dir in qnn/full-demo-htp qnn/full-demo-cpu qnn/full-track-htp qnn/full-track-cpu; do
        if [ -d "$dir" ]; then
            rm -f -- "$dir"/[0-9]*.pcm "$dir"/[0-9]*.json "$dir"/[0-9]*.pcm.sha "$dir"/[0-9]*.json.sha
            rm -f -- "$dir"/check*.tmp "$dir"/.native-deux-*.partial
            rmdir "$dir"
        fi
    done
    for dir in qnn/replay-demo-htp qnn/replay-track-htp qnn/replay-stage-*; do
        if [ -d "$dir" ]; then
            rm -f -- "$dir"/vocals.f32 "$dir"/accompaniment.f32 "$dir"/vocals.f32.sha "$dir"/accompaniment.f32.sha "$dir"/check*.tmp
            rmdir "$dir"
        fi
    done
    if [ -d qnn/cache ]; then
        rm -f -- qnn/cache/block-??-time.onnx qnn/cache/block-??-time.onnx.sha qnn/cache/check*.tmp
        rmdir qnn/cache
    fi
    rm -f -- qnn/libQnnHtp.so qnn/libQnnHtpPrepare.so qnn/libQnnHtpV81Skel.so qnn/libQnnHtpV81Stub.so qnn/libQnnSystem.so
    rm -f -- qnn/libonnxruntime.so qnn/libonnxruntime4j_jni.so qnn/epassign.so qnn/spot-*.pcm
    rm -f -- qnn/full.jar qnn/full.sum qnn/track.pin track.wav qnn/run.sh
    rmdir qnn
    exit 0
fi
case "$1" in demo|track) ;; *) usage ;; esac
(cd qnn && sha256sum -c full.sum) || fail 'Transfer checksum failed'
chmod 400 qnn/full.jar
chmod 500 qnn/libonnxruntime*.so qnn/epassign.so
if [ "$action" = run ] && [ "$2" = htp ]; then
    check() {
        [ ! -L "qnn/$1" ] && [ -f "qnn/$1" ] && [ "$(sha256sum "qnn/$1" | cut -d' ' -f1)" = "$2" ] || fail "Invalid $1"
        chmod 500 "qnn/$1"
    }
    check libQnnSystem.so dcdef54ab054072c5713974feada8af8c56558da184b7d9228e2e116aa3c7016
    check libQnnHtp.so 429b74453f3dc95c6b94ca20894b4e5f08fbf8604bf339e37ef30fc17819e542
    check libQnnHtpPrepare.so 6db1ae82a43610030e3be326f36cf5f5323ed0f2adf4bb9222e5445e98b86e03
    check libQnnHtpV81Skel.so 62b289888051553ae9d8d9eb3e37c3db0dc020dffe13e447176d72ec24d134e7
    check libQnnHtpV81Stub.so 2428bc53fe0c1108ab2a0aef784c294755d69caaccbf4f15a7ecedd585a3f62e
    mkdir -p qnn/cache
fi
thermal() {
    status=$(dumpsys thermalservice 2>/dev/null | awk '/Thermal Status: [0-9]/ {print $NF; exit}')
    battery=$(dumpsys battery 2>/dev/null | awk '/temperature: / {print $NF; exit}')
    echo "thermal=$1 status=${status:-NA} batteryTenthsC=${battery:-NA}"
}
thermal start
code=0
(
    export CLASSPATH="$PWD/qnn/full.jar"
    export LD_LIBRARY_PATH="$PWD/qnn"
    export ADSP_LIBRARY_PATH="$PWD/qnn"
    export DSP_LIBRARY_PATH="$PWD/qnn"
    exec app_process64 -Xmx768m -Djava.library.path="$PWD/qnn" /system/bin "com.cyberbasslord.lightforge.$entry" "$@"
) || code=$?
thermal finish
exit "$code"
