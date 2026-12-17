#!/usr/bin/env bash
# One frame-rate measurement of the HT-201 (firmware 3.10.1.25), end to end.
#
#   tools/bench/measure.sh <stock|A|B|D|D-no37> <seconds> [--in-flight N] [--no-probe]
#                          [--credit-delay-ms N] [--probe-hz N] [--leave-running] [--label TEXT]
#
# --in-flight N: bulk INs the host keeps queued (default 4: the host never makes the
# camera wait; 1: one read at a time, as the website's seek-fps checker reads).
# --raw-windows 'a-b,...': also save raw frames (all non-pictures, pictures in the windows).
# --profile NAME: another build's profile, tools/bench/profile-NAME.json (default: forms.json, the HT-201).
# --poke-schedule 't:v,...': SENSOR-SETTING TEST, runs blank_rows_test.py in place of the
# probe: settings word +0x18 (RAM only) set to v (4 or 76) at t s after the probe starts.
# --fix: also put the transfer fix (code_patch.py, transfer-fix.json) into RAM after the form.
# --early-credit first-chunk|spare: the host credits ahead (stream.py); without --fix only as a
# short check (stock 3.10.1.25 cancels on it).
# --chunk-log: stream.py also writes chunks.csv (every bulk transfer's arrival) and credits.csv.
#
# Power-cycles the camera (USB switch), starts the bl-jmp app, boot-firmware,
# writes the form into the running table in RAM (ram_patch.py; never flash),
# starts the J-Link probe, streams for <seconds> and writes the summary under
# output/bench/<UTC timestamp>-<form>[-label]/. Ends by power-cycling the camera
# back into the USB bootloader (unless --leave-running).
#
# Environment: SWITCH_DIR (the rp2040 switch checkout, default
# ../../usb-port-switch-rp2040 from the repository root), CAM_CH (camera channel, default 2),
# JLINK_SERIAL (pick a probe).
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
py="$here/.venv/bin/python"
switch_dir=${SWITCH_DIR:-$root/../../usb-port-switch-rp2040}
cam_ch=${CAM_CH:-2}

form=${1:-}; seconds=${2:-}
[ -n "$form" ] && [ -n "$seconds" ] || { sed -n '2,27p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }
shift 2
probe=1; delay=0; probe_hz=20; leave=0; label=; inflight=4; poke=; rawwin=; fix=0; early=off; chunklog=
while [ $# -gt 0 ]; do
    case $1 in
        --no-probe) probe=0 ;;
        --credit-delay-ms) delay=$2; shift ;;
        --probe-hz) probe_hz=$2; shift ;;
        --in-flight) inflight=$2; shift ;;
        --poke-schedule) poke=$2; shift ;;
        --raw-windows) rawwin=$2; shift ;;
        --fix) fix=1 ;;
        --early-credit) early=$2; shift ;;
        --chunk-log) chunklog=--chunk-log ;;
        --profile) export BENCH_PROFILE=$2; shift ;;
        --leave-running) leave=1 ;;
        --label) label=-$2; shift ;;
        *) echo "unknown option $1" >&2; exit 2 ;;
    esac
    shift
done
if [ -n "${BENCH_PROFILE:-}" ]; then
    forms=$(python3 -c "import json,sys; print(' '.join(json.load(open(sys.argv[1]))['forms']))" "$here/profile-$BENCH_PROFILE.json") \
        || { echo "no profile $here/profile-$BENCH_PROFILE.json" >&2; exit 2; }
    case " $forms " in *" $form "*) ;; *) echo "form must be one of: $forms" >&2; exit 2 ;; esac
else
    case $form in stock|A|B|D|D-no37) ;; *) echo "form must be stock, A, B, D or D-no37 (a test form)" >&2; exit 2 ;; esac
fi
[ -x "$py" ] || { echo "no $py: python3 -m venv tools/bench/.venv && tools/bench/.venv/bin/pip install pylink-square pyusb" >&2; exit 2; }

# The bench is shared: stop if another J-Link, switch or camera client runs.
# The J-Link DLL leaves JLinkGUIServerExe running for about 5 s after its user exits
# (a previous run's probe), so wait up to 20 s for a match to clear before refusing.
# Our own ancestors (a shell whose command line names this pattern) do not count.
ancestors=" $(p=$$; while [ "${p:-1}" -gt 1 ]; do printf '%s ' "$p"; p=$(ps -o ppid= -p "$p" | tr -d ' '); done)"
for _ in 1 2 3 4 5 6 7 8 9 10; do
    busy=$(pgrep -fl -i "jlink|seek-fps|usbcmd|switch.js|picotool" | awk -v a="$ancestors" 'index(a, " " $1 " ") == 0' || true)
    [ -z "$busy" ] && break
    sleep 2
done
if [ -n "$busy" ]; then echo "bench busy, not starting:" >&2; echo "$busy" >&2; exit 3; fi

ts=$(date -u +%Y%m%dT%H%M%SZ)
out="$root/output/bench/$ts-$form$label"
mkdir -p "$out"
log() { echo "[$(date -u +%H:%M:%S)] $*" | tee -a "$out/measure.log" >&2; }
app() { (cd "$root" && npm run --silent app -- "$@"); }
wait_for() {  # wait_for <vid:pid> <seconds>
    local end=$((SECONDS + $2))
    while [ $SECONDS -lt $end ]; do
        if app list 2>/dev/null | grep -q "$1"; then return 0; fi
        sleep 0.5
    done
    return 1
}
wait_camera() {  # the Seek firmware enumerates as 289d:0011
    "$py" - "$1" <<'EOF'
import sys, time, usb.core
end = time.monotonic() + float(sys.argv[1])
while time.monotonic() < end:
    if usb.core.find(idVendor=0x289D, idProduct=0x0011) is not None:
        sys.exit(0)
    time.sleep(0.25)
sys.exit(1)
EOF
}
cycle() { (cd "$switch_dir" && node switch.js cycle "$cam_ch" 2000) >> "$out/measure.log"; sleep 3; }

cat > "$out/run.json" <<EOF
{"form": "$form", "seconds": $seconds, "probe": $probe, "probe_hz": $probe_hz, "credit_delay_ms": $delay, "in_flight": $inflight, "fix": $fix, "early_credit": "$early", "profile": "${BENCH_PROFILE:-ht201}", "poke_schedule": "$poke", "raw_windows": "$rawwin",
 "started_utc": "$ts", "bl_jmp_rev": "$(git -C "$root" rev-parse --short HEAD)"}
EOF

# boot: "bl-jmp" (the HT-201: bootloader -> start-app -> boot-firmware) or "direct" (a Seek
# camera whose own bootloader starts the firmware at power-up), from the profile.
boot=bl-jmp
[ -n "${BENCH_PROFILE:-}" ] && boot=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1])).get('boot', 'bl-jmp'))" "$here/profile-$BENCH_PROFILE.json")
log "power-cycling camera (channel $cam_ch)"
cycle
if [ "$boot" = direct ]; then
    wait_camera 25 || { log "the Seek firmware did not enumerate"; exit 1; }
else
    wait_for cafe:4101 20 || { log "no USB bootloader after the power cycle"; exit 1; }
    log "bootloader up; starting the app"
    app bootloader start-app --yes >> "$out/measure.log" 2>&1
    wait_for cafe:4111 15 || { log "app did not enumerate"; exit 1; }
    app patch identify >> "$out/measure.log" 2>&1 || true
    log "boot-firmware"
    app boot-firmware --yes >> "$out/measure.log" 2>&1
    wait_camera 20 || { log "the Seek firmware did not enumerate"; exit 1; }
fi
sleep 1

if [ "$form" = stock ]; then
    "$py" "$here/ram_patch.py" --identify 2>&1 | tee -a "$out/measure.log" >&2
else
    if ! "$py" "$here/ram_patch.py" "$form" --log "$out/ram_patch.json" 2>&1 | tee -a "$out/measure.log" >&2; then
        log "RAM patch refused or failed; stopping (camera left running the stock flash image)"
        exit 1
    fi
fi

if [ "$fix" = 1 ]; then
    if ! "$py" "$here/code_patch.py" --log "$out/code_patch.json" 2>&1 | tee -a "$out/measure.log" >&2; then
        log "transfer fix refused or failed; power-cycling the camera and stopping"
        cycle
        exit 1
    fi
fi
"$py" "$here/code_patch.py" --identify 2>&1 | tee -a "$out/measure.log" >&2 || true

probe_pid=
if [ -n "$poke" ]; then
    log "SENSOR-SETTING TEST: +0x18 schedule $poke (RAM only)"
    "$py" "$here/blank_rows_test.py" --schedule "$poke" --hz "$probe_hz" --out "$out/probe.csv" \
        --pokes "$out/pokes.json" 2>> "$out/measure.log" &
    probe_pid=$!
    sleep 1.5
elif [ "$probe" = 1 ]; then
    "$py" "$here/probe.py" --hz "$probe_hz" --out "$out/probe.csv" 2>> "$out/measure.log" &
    probe_pid=$!
    sleep 1.5
fi
log "streaming $seconds s (in flight $inflight, credit delay $delay ms, early credit $early, fix $fix, probe $probe)"
rc=0
"$py" "$here/stream.py" --seconds "$seconds" --out "$out" --credit-delay-ms "$delay" --in-flight "$inflight" --early-credit "$early" $chunklog ${rawwin:+--raw-windows "$rawwin"} 2>&1 | tee -a "$out/measure.log" >&2 || rc=$?
if [ -n "$probe_pid" ]; then sleep 1; kill -TERM "$probe_pid" 2>/dev/null || true; wait "$probe_pid" 2>/dev/null || true; fi

if [ "$leave" = 0 ]; then
    log "power-cycling camera"
    cycle
    if [ "$boot" = direct ]; then
        wait_camera 25 || log "WARNING: the camera did not enumerate after the final power cycle"
    else
        wait_for cafe:4101 20 || log "WARNING: no USB bootloader after the final power cycle"
    fi
fi
python3 "$here/analyze.py" "$out" --form "$form"
log "done: $out"
exit $rc
