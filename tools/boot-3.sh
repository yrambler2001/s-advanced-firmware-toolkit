#!/usr/bin/env bash
# Start app-3 at its address in layout.mk.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
addr=$(awk '$1 == "APP3_BASE" { print $3 }' "$here/../layout.mk")
if [ -z "$addr" ]; then
    echo "error: APP3_BASE missing from layout.mk" >&2
    exit 1
fi
exec "$here/usb.sh" "boot $addr"
