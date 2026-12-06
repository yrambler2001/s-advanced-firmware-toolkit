#!/usr/bin/env bash
# Encode a firmware update with app-3.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec "${BL_VENV:-$here/.venv}/bin/python" "$here/encode-firmware-update.py" "$@"
