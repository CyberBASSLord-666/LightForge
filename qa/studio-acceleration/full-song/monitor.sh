# Source from run.sh after verifying the staged files. Monitor only the exact
# child we launch. Never kill an app, modify governors or change thermal policy.
read_stall() {
    awk -F '[ =]' '/^full avg10=/ {
        if ($3 ~ /^[0-9]+([.][0-9]+)?$/) print int($3)
        exit
    }'
}
sample_load() {
    heat=$(dumpsys -t 3 thermalservice 2>/dev/null | awk '/^[[:space:]]*Thermal Status: / {print $NF;exit}')
    temp=$(dumpsys -t 3 battery 2>/dev/null | awk '/^[[:space:]]*temperature: / {print $NF;exit}')
    mem=$(awk '/^MemAvailable:/ {print $2;exit}' /proc/meminfo)
    stall=NA
    if [ -r /proc/pressure/memory ]; then
        stall=$(read_stall < /proc/pressure/memory) || return 1
    fi
}
admit_load() {
    case "$heat" in 0|1|2) ;; *) return 1 ;; esac
    case "$temp" in ''|*[!0-9]*) return 1 ;; esac
    case "$mem" in ''|*[!0-9]*) return 1 ;; esac
    case "$stall" in NA) ;; ''|*[!0-9]*) return 1 ;; *) [ "$stall" -lt 10 ] || return 1 ;; esac
    [ "$mem" -ge 524288 ] && [ "$temp" -lt 420 ] || return 1
    if [ "$1" = start ]; then
        [ "$heat" -le 1 ] && [ "$temp" -le 380 ] && [ "$mem" -ge 1048576 ] || return 1
    fi
}
check_load() {
    heat= temp= mem= stall=
    sample_load || return 1
    echo "thermal=$1 status=${heat:-NA} batteryTenthsC=${temp:-NA} availableKiB=${mem:-NA} fullStallPct=${stall:-NA}" || return 1
    admit_load "$1"
}
stop_child() {
    trap '' HUP INT TERM PIPE
    if [ -n "${trial_pid:-}" ]; then
        kill -TERM "$trial_pid" 2>/dev/null || :
        sleep 1
        kill -KILL "$trial_pid" 2>/dev/null || :
        wait "$trial_pid" 2>/dev/null || :
    fi
    trial_pid=
}
stop_trial() {
    stop_child
    echo "Trial interrupted. Let the device recover, then repeat the command to resume a full run." >&2
    exit "$1"
}
guard_trial() {
    trial_pid=
    trap 'stop_trial 130' HUP INT TERM PIPE
    check_load start || stop_trial 75
    "$@" &
    trial_pid=$!
    while kill -0 "$trial_pid" 2>/dev/null; do
        sleep 5
        kill -0 "$trial_pid" 2>/dev/null || break
        check_load running || stop_trial 75
    done
    code=0
    wait "$trial_pid" || code=$?
    trial_pid=
    trap 'exit 130' HUP INT TERM PIPE
    check_load finish || :
    return "$code"
}
