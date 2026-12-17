#!/usr/bin/env bash
# Read the preserved 64 KiB bootloader block through bootloader-app.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
if [ "$#" -gt 1 ]; then
    echo "Usage: $0 [output.bin]" >&2
    exit 2
fi
exec "$here/../usb/usb-read.sh" "${1:-bootloader_original.bin}" 0x143f0000 0x10000
