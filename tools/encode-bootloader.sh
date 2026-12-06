#!/usr/bin/env bash
# Create a ROM boot image with app-6.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec "${BL_VENV:-$here/.venv}/bin/python" "$here/encode-bootloader.py" "$@"
