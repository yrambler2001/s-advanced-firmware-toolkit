#!/usr/bin/env bash
# Talk to bootloader-app / app-2 over USB serial: tools/usbcmd.py, run with
# pyserial from a private venv (tools/.venv, made on first use).
#
#   tools/usb.sh                         # interactive prompt
#   tools/usb.sh ping version flashinfo  # one reply per command
#   tools/usb.sh --write app-1/app-1.bin "boot 0x14350000"
#   tools/usb.sh --read 0x14350000 0x10000 slot.bin   # also usb-read.sh
#   tools/usb.sh --flash some.bin 0x14100000          # also usb-flash.sh
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
venv=${BL_VENV:-$here/.venv}

if ! "$venv/bin/python" -c 'import serial' 2>/dev/null; then
    echo "setting up $venv with pyserial ..." >&2
    python3 -m venv "$venv"
    "$venv/bin/pip" install -q --disable-pip-version-check pyserial
fi
exec "$venv/bin/python" -u "$here/usbcmd.py" "$@"
