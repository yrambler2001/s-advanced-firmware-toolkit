#!/usr/bin/env bash
# Read the SPIFI flash over J-Link into a file, without halting the core.
#
#   tools/jlink/dump-flash.sh OUT                  # whole 4 MB (about 20 s)
#   tools/jlink/dump-flash.sh OUT ADDR LEN         # e.g. OUT 0x14350000 0x10000
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)

if [ $# -ne 1 ] && [ $# -ne 3 ]; then
    sed -n '2,5p' "$0" | sed 's/^# \{0,1\}//'
    exit 2
fi
out=$1
addr=${2:-0x14000000}
len=${3:-0x400000}
out=$(cd "$(dirname "$out")" && pwd)/$(basename "$out")

"$here/jlink.sh" "savebin \"$out\", $addr, $len" > /dev/null
got=$(wc -c < "$out" 2>/dev/null | tr -d ' ' || echo 0)
if [ "${got:-0}" -ne $((len)) ]; then
    echo "read failed: got ${got:-0} of $((len)) bytes" >&2
    exit 1
fi
printf 'ok: %s, %d bytes from 0x%08X\n' "$out" "$got" "$((addr))"
shasum -a 256 "$out"
