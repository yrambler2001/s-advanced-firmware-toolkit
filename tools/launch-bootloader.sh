#!/usr/bin/env bash
# Invoke the patched XR GetShutterPolarity RPC and wait for bootloader USB.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
venv=${BL_VENV:-$here/.venv}
if ! "$venv/bin/python" -c 'import usb.core' 2>/dev/null; then
    echo "setting up $venv with pyusb ..." >&2
    python3 -m venv "$venv"
    "$venv/bin/pip" install -q --disable-pip-version-check pyusb
fi
exec "$venv/bin/python" -u "$here/launch-bootloader.py" "$@"
