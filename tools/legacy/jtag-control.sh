#!/usr/bin/env bash
# Read app-10’s CREG5 startup operation and current value.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec "${BL_VENV:-$here/../.venv}/bin/python" "$here/jtag-control.py" "$@"
