#!/usr/bin/env python3
"""Verify app-3's 5 KiB binary round trip over USB serial."""
import argparse
from pathlib import Path

from serial import Serial
from serial.tools import list_ports

from usbcmd import command, read_exact, readline

SIZE = 5 * 1024


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, help="5 KiB fixture (default: all 0xFF)")
    parser.add_argument("--output", type=Path, help="save the bytes returned by app-3")
    args = parser.parse_args()
    payload = args.input.read_bytes() if args.input else b"\xff" * SIZE
    if len(payload) != SIZE:
        parser.error(f"the fixture must contain exactly {SIZE} bytes")

    ports = [p.device for p in list_ports.comports() if (p.vid, p.pid) == (0xCAFE, 0x4003)]
    if len(ports) != 1:
        parser.exit(1, f"Expected one app-3 USB serial port, found {len(ports)}\n")
    with Serial(ports[0], timeout=1, write_timeout=5) as ser:
        reply = command(ser, "roundtrip")
        if reply != f"ready {SIZE}":
            parser.exit(1, f"Unexpected handshake: {reply}\n")
        ser.write(payload)
        reply = readline(ser, 5)
        if reply != f"data {SIZE}":
            parser.exit(1, f"Unexpected response: {reply}\n")
        returned = read_exact(ser, SIZE, 5)

    if args.output:
        args.output.write_bytes(returned)
    if returned != payload:
        parser.exit(1, "Round trip mismatch\n")
    print(f"Verified {SIZE} bytes over USB serial")


if __name__ == "__main__":
    main()
