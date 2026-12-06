#!/usr/bin/env bash
# Create a full firmware block and ROM image using app-7.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec "${BL_VENV:-$here/.venv}/bin/python" "$here/encode-firmware-full.py" "$@"
