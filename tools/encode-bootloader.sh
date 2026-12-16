#!/usr/bin/env bash
# Create a ROM boot image with the combined app.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source "$here/usb-venv.sh"
exec "$venv/bin/python" "$here/encode-bootloader.py" "$@"
