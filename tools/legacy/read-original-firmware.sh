#!/usr/bin/env bash
# Read the 64 KiB block at 0x14030000 through bootloader-app.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
if [ "$#" -gt 1 ]; then
    echo "Usage: $0 [output.bin]" >&2
    exit 2
fi
exec "$here/../usb/usb-read.sh" "${1:-firmware_original.bin}" 0x14030000 0x10000
