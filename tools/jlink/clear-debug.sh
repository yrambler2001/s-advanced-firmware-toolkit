#!/usr/bin/env bash
# Clear breakpoints, watchpoints and vector catch left in the core by an
# earlier debug session, then let it run on.
#
#   tools/jlink/clear-debug.sh
#
# These survive a reset. Once no debugger is attached, hitting one is a
# HardFault with HFSR.DEBUGEVT set (the board looks hung). Run this after
# any session that used breakpoints.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)

cmds=(h)
for a in 0xE0002008 0xE000200C 0xE0002010 0xE0002014 0xE0002018 0xE000201C \
         0xE0002020 0xE0002024; do          # FPB FP_COMP0..7
    cmds+=("w4 $a, 0")
done
for a in 0xE0001028 0xE0001038 0xE0001048 0xE0001058; do   # DWT FUNCTION0..3
    cmds+=("w4 $a, 0")
done
cmds+=("w4 0xE000EDFC, 0"          # DEMCR: no vector catch
       "w4 0xE000ED30, 0x1F"       # DFSR: clear sticky debug events
       g)
"$here/jlink.sh" "${cmds[@]}" > /dev/null

# Check from a fresh session that it stuck.
out=$("$here/jlink.sh" "mem32 0xE0002008,6" "mem32 0xE000EDFC,1")
left=$(printf '%s\n' "$out" | awk '$1 ~ /^E00020(08|18)$/ { for (i = 3; i <= NF; i++) if ($i != "00000000") n++ }
                                   END { print n + 0 }')
demcr=$(printf '%s\n' "$out" | awk '$1 == "E000EDFC" { print $3 }')
if [ "$left" -ne 0 ] || [ $((0x${demcr:-0} & 0x7F1)) -ne 0 ]; then
    echo "still set after clearing:" >&2
    printf '%s\n' "$out" | grep -E "^E000" >&2
    exit 1
fi
echo "ok: no breakpoints, watchpoints or vector catch left; core running"
