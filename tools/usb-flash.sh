#!/usr/bin/env bash
# Program the flash over USB through bootloader-app (no J-Link), in whole
# 64 KB blocks; the last one is padded with 0xFF. Blocks that already match
# are skipped, and each written block is verified.
#
#   tools/usb-flash.sh                     # make, then all of flash-4mb.bin
#   tools/usb-flash.sh FILE [ADDR]         # FILE at ADDR (default 0x14000000)
#   tools/usb-flash.sh --unlock ...        # also allow the boot blocks
#
# The boot blocks are 0x14000000 (bootloader-jmp), bootloader-main and
# bootloader-app (layout.mk). A bad image there means J-Link to recover.
# bootloader-app's own block is written last; the chip then resets.
# flash-4mb.bin has an empty app slot; put app-1 back with upload-app.sh.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")

unlock=()
if [ "${1:-}" = --unlock ]; then
    unlock=(--unlock)
    shift
fi
if [ "${1:-}" = -h ] || [ "${1:-}" = --help ] || [ $# -gt 2 ]; then
    sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'
    exit 2
fi
if [ $# -eq 0 ]; then
    make -s -C "$root"
    file=$root/flash-4mb.bin
else
    file=$1
fi
addr=${2:-0x14000000}

exec "$here/usb.sh" --flash "$file" "$addr" ${unlock[@]+"${unlock[@]}"}
