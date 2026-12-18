#!/usr/bin/env bash
# Interleaved two-camera session (README Follow-up 4): the Compact PRO 4.18.2.0 on a port outside the
# switch, and the HT-201 on the switch and the J-Link, streamed in turn under the same host conditions.
#
#   PORT_418=2-1.1.2.4 PORT_HT=1-1.4 tools/bench/interleave.sh [seconds] [sequence]
#
# sequence: space-separated 418 | D | D-no37 (default "418 D-no37 418 D 418 D-no37 418 D").
# Every run: 16 reads in flight, credit after each frame, --chunk-log, --hostlog, no J-Link probe
# while streaming. The HT-201 gets its table form and +0x18 = 4 (RAM only) before it streams, and is
# power-cycled back into its bootloader after; the 4.18 board is not power-cycled. The camera not
# being measured is idle. Ports: stream.py --list-cameras. Stops at the first failed run.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
secs=${1:-150}
seq=${2:-"418 D-no37 418 D 418 D-no37 418 D"}
: "${PORT_418:?set PORT_418 (stream.py --list-cameras)}" "${PORT_HT:?set PORT_HT}"
common=(--in-flight 16 --no-probe --chunk-log --hostlog)
i=0
for cam in $seq; do
    i=$((i + 1))
    echo "[$(date -u +%H:%M:%S)] run $i: $cam" >&2
    if [ "$cam" = 418 ]; then
        "$here/measure.sh" stock "$secs" --profile cpro-4.18.2.0 "${common[@]}" --no-power --usb-port "$PORT_418" --label "il$i-418"
    else
        "$here/measure.sh" "$cam" "$secs" "${common[@]}" --w18-once 4 --usb-port "$PORT_HT" --label "il$i"
    fi
done
echo "[$(date -u +%H:%M:%S)] session done" >&2
