#!/usr/bin/env bash
# Create a full bootloader block and ROM image using app-6.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec "${BL_VENV:-$here/.venv}/bin/python" "$here/encode-bootloader-full.py" "$@"
