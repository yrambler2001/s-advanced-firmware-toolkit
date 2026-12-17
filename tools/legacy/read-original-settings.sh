#!/usr/bin/env bash
# Read the 64 KiB settings block at 0x141c0000 through bootloader-app.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
if [ "$#" -gt 1 ]; then
    echo "Usage: $0 [output.bin]" >&2
    exit 2
fi
if [ "$#" -eq 1 ]; then
    out=$1
else
    outdir="$here/../../output/original-settings"
    mkdir -p "$outdir"
    out="$outdir/settings-$(date +%Y%m%d-%H%M%S)-$$.bin"
fi
exec "$here/../usb/usb-read.sh" "$out" 0x141c0000 0x10000
