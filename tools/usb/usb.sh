#!/usr/bin/env bash
# Talk to bootloader-app or app-11 over USB bulk.
#
#   tools/usb/usb.sh                         # interactive prompt
#   tools/usb/usb.sh ping version flashinfo  # one reply per command
#   tools/usb/usb.sh --write build/app-1.bin "boot 0x14350000"
#   tools/usb/usb.sh --read 0x14350000 0x10000 slot.bin   # also usb-read.sh
#   tools/usb/usb.sh --flash some.bin 0x14100000          # also usb-flash.sh
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
source "$here/usb-venv.sh"
exec "$venv/bin/python" -u "$here/usbcmd.py" "$@"
