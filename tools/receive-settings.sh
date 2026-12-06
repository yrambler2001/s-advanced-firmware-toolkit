#!/usr/bin/env bash
# Receive settings from app-8; pass variant 1 or 2.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
exec "${BL_VENV:-$here/.venv}/bin/python" "$here/receive-settings.py" "$@"
