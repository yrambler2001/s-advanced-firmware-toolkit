#!/usr/bin/env bash
# Run J-Link Commander commands on the LPC4330 over SWD.
#
#   tools/jlink/jlink.sh "mem32 0xE000ED08,1" "regs"
#
# Each argument is one command; "q" is added at the end. Prints JLinkExe's
# output; exits 1 if the probe or the target can't be reached.
#
# Environment: JLINKEXE (path to JLinkExe), JLINK_SERIAL (pick a probe by
# serial number), JLINK_DEVICE (default LPC4330_M4), JLINK_SPEED (default
# 4000 kHz), JLINK_EXIT_ON_ERROR=1 (stop at the first failing command).
set -euo pipefail

if [ $# -eq 0 ]; then
    sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'
    exit 2
fi

jlinkexe=${JLINKEXE:-}
if [ -z "$jlinkexe" ]; then
    if command -v JLinkExe >/dev/null 2>&1; then
        jlinkexe=$(command -v JLinkExe)
    elif [ -x /Applications/SEGGER/JLink/JLinkExe ]; then
        jlinkexe=/Applications/SEGGER/JLink/JLinkExe
    else
        echo "JLinkExe not found: install the SEGGER J-Link software or set JLINKEXE" >&2
        exit 2
    fi
fi

# A real file: JLinkExe can't read <(...) on macOS.
cmdfile=$(mktemp "${TMPDIR:-/tmp}/bl-jlink.XXXXXX")
log=$(mktemp "${TMPDIR:-/tmp}/bl-jlink-log.XXXXXX")
trap 'rm -f "$cmdfile" "$log"' EXIT
printf '%s\n' "$@" q > "$cmdfile"

args=(-device "${JLINK_DEVICE:-LPC4330_M4}" -if SWD -speed "${JLINK_SPEED:-4000}"
      -autoconnect 1 -NoGui 1)
if [ -n "${JLINK_SERIAL:-}" ]; then
    args=(-SelectEmuBySN "$JLINK_SERIAL" "${args[@]}")
fi
if [ "${JLINK_EXIT_ON_ERROR:-0}" = 1 ]; then
    args+=(-ExitOnError 1)
fi

rc=0
"$jlinkexe" "${args[@]}" -CommandFile "$cmdfile" > "$log" 2>&1 || rc=$?
cat "$log"

if grep -q -E "Connecting to J-Link \.\.\.FAILED|Cannot connect to target|Could not connect|No emulators connected" "$log"; then
    echo "jlink.sh: can't reach the J-Link probe or the target" >&2
    exit 1
fi
exit "$rc"
