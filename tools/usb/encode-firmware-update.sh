#!/usr/bin/env bash
# Encode a firmware update with the combined app.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source "$here/usb-venv.sh"
exec "$venv/bin/python" "$here/encode-firmware-update.py" "$@"
