#!/usr/bin/env bash
# Read 4 MiB from 0x14000000 through bootloader-app.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
if [ "$#" -gt 1 ]; then
    echo "Usage: $0 [output.bin]" >&2
    exit 2
fi
exec "$here/../usb/usb-read.sh" "${1:-flash_full.bin}" 0x14000000 0x400000
