#!/usr/bin/env bash
# Receive the decrypted firmware from the combined app.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source "$here/usb-venv.sh"
exec env IMAGE_DUMP_APP=5 "$venv/bin/python" "$here/receive-image.py" "$@"
