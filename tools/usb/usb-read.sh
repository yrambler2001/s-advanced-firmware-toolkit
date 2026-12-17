#!/usr/bin/env bash
# Read the flash over USB into a file, through bootloader-app (no J-Link),
# in whole 64 KB blocks.
#
#   tools/usb/usb-read.sh OUT                  # whole 4 MB
#   tools/usb/usb-read.sh OUT ADDR LEN         # e.g. OUT 0x14350000 0x10000
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)

if [ $# -ne 1 ] && [ $# -ne 3 ]; then
    sed -n '2,6p' "$0" | sed 's/^# \{0,1\}//'
    exit 2
fi
out=$1
addr=${2:-0x14000000}
len=${3:-0x400000}

"$here/usb.sh" --read "$addr" "$len" "$out"
shasum -a 256 "$out"
