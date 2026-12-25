#!/bin/sh
# Exercise the same monitor and signal handling without an Android runtime.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
. "$here/monitor.sh"
dir=$(mktemp -d)
trap 'rm -rf -- "$dir"' EXIT
test "$(echo 'full avg10=8.25 avg60=2.31' | read_stall)" = 8
test -z "$(echo 'full avg10=oops avg60=2.31' | read_stall)"
test -z "$(echo 'some avg10=3.0' | read_stall)"
heat=1 temp=360 mem=1500000 stall=0
admit_load start
heat=2
if admit_load start; then exit 1; fi
admit_load running
reject() {
    if (heat=$1 temp=$2 mem=$3 stall=$4; admit_load running); then
        echo "Unexpected admission: $*" >&2; exit 1
    fi
}
reject 3 300 1500000 0
reject 0 420 1500000 0
reject 1 340 524287 0
reject 0 340 1500000 10
reject unknown 320 1500000 NA
reject 1 '' 1500000 0
reject 1 320 none 0
reject 1 320 1500000 broken

# Speed up sampling and replace Android readings with a deterministic trace.
sleep() { command sleep 0.06; }
sample_load() {
    heat=0 temp=315 mem=1700000 stall=NA
    if [ -f "$dir/hot" ]; then heat=3; fi
}
run_code() {
    expected=$1; shift
    actual=0
    (guard_trial "$@") > "$dir/log" 2>&1 || actual=$?
    if [ "$expected" != "$actual" ]; then cat "$dir/log"; exit 1; fi
}
# Simulate a failed status write without requiring /dev/full on Android.
if (echo() { return 1; }; guard_trial touch "$dir/unexpected"); then exit 1; fi
test ! -e "$dir/unexpected"
run_code 0 sh -c 'exit 0'
run_code 41 sh -c 'exit 41'
touch "$dir/hot"
run_code 75 touch "$dir/unexpected"
test ! -e "$dir/unexpected"
rm "$dir/hot"
run_code 75 sh -c 'echo $$ > "$1/pid"; touch "$1/hot"; exec sleep 10' sh "$dir"
if kill -0 "$(cat "$dir/pid")" 2>/dev/null; then exit 1; fi
rm "$dir/hot"
run_code 130 sh -c 'echo $$ > "$1/pid"; kill -TERM "$PPID"; exec sleep 10' sh "$dir"
if kill -0 "$(cat "$dir/pid")" 2>/dev/null; then exit 1; fi
echo 'Resource guard and interrupted trial cleanup passed'
