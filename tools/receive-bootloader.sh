#!/usr/bin/env bash
# Receive the decrypted bootloader from app-4.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec env IMAGE_DUMP_APP=4 "${BL_VENV:-$here/.venv}/bin/python" "$here/receive-image.py" "$@"
