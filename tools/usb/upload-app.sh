#!/usr/bin/env bash
# Upload and start the USB demo (app-2) by default. A supplied file goes
# into the primary app slot, APP_SLOT_BASE, and is started with `boot <addr>`.
#
# bootloader-app must be running: after a reset or power-up it always is.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)

if [ $# -gt 0 ]; then
    app_base=$(awk '$1 == "APP_SLOT_BASE" { print $3 }' "$root/firmware/layout.mk")
    exec "$here/usb.sh" --write "$1" "boot $app_base"
fi

make -C "$root/firmware/standalone/app-2" > /dev/null
app2_base=$(awk '$1 == "APP2_BASE" { print $3 }' "$root/firmware/layout.mk")
"$here/usb-flash.sh" "$root/build/app-2.bin" "$app2_base"
"$here/boot.sh" 2

source "$here/usb-venv.sh"
exec "$venv/bin/python" - <<'PY'
import time
import serial
from serial.tools import list_ports

for _ in range(10):
    time.sleep(1)
    ports = [port.device for port in list_ports.comports() if (port.vid, port.pid) == (0xcafe, 0x4002)]
    if len(ports) == 1:
        with serial.Serial(ports[0], timeout=1, write_timeout=1) as demo:
            demo.write(b"version\n")
            reply = demo.readline().decode().strip()
            if reply.startswith("app-2 "):
                print(reply)
                break
else:
    raise SystemExit("Expected one USB app-2 demo answering version")
PY
