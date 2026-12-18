#!/usr/bin/env bash
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
usage() {
    echo "Usage: $0 app|1-11" >&2
    exit 2
}
[ "$#" -eq 1 ] || usage
case "$1" in
    app|11) key=APP11_BASE ;;
    1) key=APP_SLOT_BASE ;;
    10)
        echo 'app-10 requires the patched XR GetShutterPolarity RPC; direct boot is unsupported' >&2
        exit 1
        ;;
    [2-9]) key=APP${1}_BASE ;;
    *) usage ;;
esac
addr=$(awk -v key="$key" '$1 == key { print $3 }' "$here/../../firmware/layout.mk")
if [[ ! $addr =~ ^0x[0-9a-fA-F]{8}$ ]]; then
    echo "error: missing or invalid $key in firmware/layout.mk" >&2
    exit 1
fi
exec "$here/usb.sh" "boot $addr"
