#!/usr/bin/env python3
"""Talk to bootloader-app or app-1 over USB serial (needs: pip install pyserial).

  python3 tools/usbcmd.py                          # find the device, interactive prompt
  python3 tools/usbcmd.py version                  # run commands, one reply each
  python3 tools/usbcmd.py --write app-1/app-1.bin  # upload into the app slot (0x14300000)
  python3 tools/usbcmd.py --write app-1/app-1.bin boot
  python3 tools/usbcmd.py -p /dev/tty.usbmodem00011 flashinfo

In the interactive prompt, "write <file>" uploads too.
"""
import argparse
import sys
import zlib

import serial
from serial.tools import list_ports

DEVICES = {0x4001: "bootloader-app", 0x4002: "app-1"}   # USB ID cafe:xxxx
VID = 0xCAFE
SLOT_SIZE = 0x10000


def find_port():
    for p in list_ports.comports():
        if p.vid == VID and p.pid in DEVICES:
            return p.device, DEVICES[p.pid]
    sys.exit("no bootloader-app (cafe:4001) or app-1 (cafe:4002) found; pass -p PORT")


def readline(ser, timeout):
    ser.timeout = timeout
    reply = ser.readline()
    ser.timeout = 1
    if not reply:
        return "(no reply within timeout)"
    return reply.decode(errors="replace").rstrip("\r\n")


def command(ser, cmd):
    ser.write(cmd.encode() + b"\n")
    return readline(ser, 2)


def upload(ser, path):
    data = open(path, "rb").read()
    if not 8 <= len(data) <= SLOT_SIZE:
        return f"error: {path} is {len(data)} bytes, must be 8..{SLOT_SIZE}"
    crc = zlib.crc32(data) & 0xFFFFFFFF
    reply = command(ser, f"write {len(data)} {crc:08x}")
    if reply != "ready":
        return reply
    ser.write(data)
    ser.flush()
    return readline(ser, 30)            # erase + program can take a few seconds


def run(ser, line):
    if line.startswith("write ") and len(line.split()) == 2:
        return upload(ser, line.split()[1])
    return command(ser, line)


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-p", "--port", help="serial port (default: find by USB ID)")
    ap.add_argument("--write", metavar="FILE", help="upload FILE into the app slot first")
    ap.add_argument("commands", nargs="*", help="commands to send")
    args = ap.parse_args()

    if args.port:
        port, name = args.port, "device"
    else:
        port, name = find_port()
    # The baud rate means nothing to a USB CDC device; opening the port
    # raises DTR, which the firmware treats as "host connected".
    with serial.Serial(port, timeout=1) as ser:
        if args.write or args.commands:
            ok = True
            if args.write:
                reply = upload(ser, args.write)
                print(reply)
                ok = reply.startswith("ok")
            for cmd in args.commands if ok else []:
                print(command(ser, cmd))
            return 0 if ok else 1
        print(f"connected to {name} on {port}; type 'help', Ctrl-D to quit")
        while True:
            try:
                line = input("> ").strip()
            except EOFError:
                print()
                return 0
            if line:
                print(run(ser, line))


if __name__ == "__main__":
    sys.exit(main())
