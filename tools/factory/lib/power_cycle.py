#!/usr/bin/env python3
"""Power-cycle the USB power channel on board3 (SEEK-SWITCH-3).

Same wire protocol as the bench switch driver: line "cycle 2 <ms>",
reply starts with "OK ". Uses pyserial from tools/.venv (same venv usb.sh
makes). Channel 2 = device USB power (board3 GP3).

  tools/factory/lib/power_cycle.py [--ms 4000] [--port PATH]
"""
import argparse
import glob
import sys
import time

DEFAULT_PORT_GLOBS = (
    "/dev/cu.usbmodemSEEK_SWITCH_*",
    "/dev/cu.usbmodemUSBSW*",  # this bench's board3 enumerates as USBSW_11
)


def find_port():
    import serial  # from tools/.venv
    del serial
    for pattern in DEFAULT_PORT_GLOBS:
        hits = sorted(glob.glob(pattern))
        if hits:
            return hits[0]
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ms", type=int, default=4000)
    ap.add_argument("--port", default=None)
    a = ap.parse_args()
    port = a.port or find_port()
    if not port:
        print("ERR: no board3 switch port found (%s)" % (DEFAULT_PORT_GLOBS,))
        return 2
    import serial
    with serial.Serial(port, 115200, timeout=4) as ser:
        ser.write(("cycle 2 %d\n" % a.ms).encode())
        deadline = time.monotonic() + 15
        while time.monotonic() < deadline:
            line = ser.readline().decode(errors="replace").strip()
            if not line:
                continue
            print("board3:", line)
            if line.startswith("OK"):
                print("ok: device power cycled (%d ms off)" % a.ms)
                return 0
            if line.startswith("ERR"):
                print("ERR: board3 refused: " + line)
                return 1
        print("ERR: board3 reply timeout")
        return 1


if __name__ == "__main__":
    sys.exit(main())
