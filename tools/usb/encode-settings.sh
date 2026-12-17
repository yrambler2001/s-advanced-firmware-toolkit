#!/usr/bin/env bash
# Encrypt settings with the combined app; pass variant 1 or 2 and the input file.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source "$here/usb-venv.sh"
exec "$venv/bin/python" "$here/encode-settings.py" "$@"
