#!/usr/bin/env bash
# Encrypt settings with app-9; pass variant 1 or 2 and the input file.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec "${BL_VENV:-$here/.venv}/bin/python" "$here/encode-settings.py" "$@"
