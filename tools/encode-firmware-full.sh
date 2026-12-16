#!/usr/bin/env bash
# Create a full firmware block and ROM image using the combined app.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source "$here/usb-venv.sh"
exec "$venv/bin/python" "$here/encode-firmware-full.py" "$@"
