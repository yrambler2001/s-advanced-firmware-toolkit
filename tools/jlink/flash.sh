#!/usr/bin/env bash
# Program the SPIFI flash over J-Link, verify it, then reset and run.
#
#   tools/jlink/flash.sh                 # make, then all of build/flash-4mb.bin at 0x14000000
#   tools/jlink/flash.sh FILE [ADDR]     # FILE at ADDR (default 0x14000000), e.g.
#   tools/jlink/flash.sh build/bootloader-app.bin 0x14340000
#
# J-Link only rewrites 64 KB blocks that differ, but a block it does touch
# is erased whole: what FILE doesn't cover in it ends up 0xFF.
# build/flash-4mb.bin has an empty app slot; put app-2 back with
# tools/usb/upload-app.sh.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)

if [ $# -eq 0 ]; then
    make -s -C "$root"
    file=$root/build/flash-4mb.bin
    addr=0x14000000
elif [ "$1" = -h ] || [ "$1" = --help ]; then
    sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
    exit 0
else
    file=$1
    addr=${2:-0x14000000}
fi

[ -f "$file" ] || { echo "no such file: $file" >&2; exit 2; }
file=$(cd "$(dirname "$file")" && pwd)/$(basename "$file")
size=$(wc -c < "$file" | tr -d ' ')
if [ $((addr)) -lt $((0x14000000)) ] || [ $((addr + size)) -gt $((0x14400000)) ]; then
    printf 'refusing: %s (%d bytes) at 0x%08X is outside the 4 MB flash 0x14000000-0x143FFFFF\n' \
        "$file" "$size" "$((addr))" >&2
    exit 2
fi

printf 'flashing %s (%d bytes) at 0x%08X ...\n' "$file" "$size" "$((addr))"
rc=0
out=$(JLINK_EXIT_ON_ERROR=1 "$here/jlink.sh" \
        "loadbin \"$file\", $addr" "verifybin \"$file\", $addr" r g) || rc=$?

printf '%s\n' "$out" | tr '\r' '\n' | grep -E "Flash download:|Verify successful|rror|failed" | grep -v "exit on Error" \
    | grep -v "Comparing flash" || true
if [ $rc -ne 0 ] || ! printf '%s\n' "$out" | grep -q "Verify successful"; then
    echo "FAILED. J-Link output:" >&2
    printf '%s\n' "$out" | tail -25 >&2
    exit 1
fi
echo "ok: flashed and verified; the chip was reset and is running"
