#!/usr/bin/env bash
# Receive settings from the combined app; pass variant 1 or 2.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source "$here/usb-venv.sh"
exec "$venv/bin/python" "$here/receive-settings.py" "$@"
