#!/usr/bin/env python3
"""Receive an authenticated image from app-4 or app-5 over USB serial.

Use receive-bootloader.sh or receive-firmware.sh.
"""
import argparse
import hashlib
from datetime import datetime
import os
import re
import sys
import time
from pathlib import Path

import serial
from serial.tools import list_ports


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, nargs="?", help="destination binary file")
    parser.add_argument("--port", help="serial port (default: detect app-11)")
    parser.add_argument("--timeout", type=float, default=30,
                        help="seconds to wait for a response or stalled transfer")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be positive")

    app = os.environ.get("IMAGE_DUMP_APP")
    if app not in ("4", "5"):
        parser.error("IMAGE_DUMP_APP must be 4 or 5")
    if args.output is None:
        name = "bootloader" if app == "4" else "firmware"
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        args.output = Path(__file__).resolve().parent.parent / "output" / f"app-{app}" / f"{name}-{stamp}.bin"
    pid = 0x4011
    port = args.port
    if not port:
        ports = [p for p in list_ports.comports()
                 if p.vid == 0xCAFE and p.pid == pid]
        if len(ports) != 1:
            parser.exit(1, f"Expected one app-11 serial port, found {len(ports)}\n")
        port = ports[0].device

    try:
        with serial.Serial(port, timeout=1, write_timeout=5) as device:
            device.reset_input_buffer()
            device.write(b"dump-bootloader\n" if app == "4" else b"dump-firmware\n")
            device.timeout = args.timeout
            reply = device.readline()
            match = re.fullmatch(rb"data ([0-9]+)\r\n", reply)
            if not match:
                raise ValueError(f"Unexpected response: {reply.decode(errors='replace').strip()!r}")
            length = int(match.group(1))
            if not 0 < length <= 0x20000 or length % 512:
                raise ValueError(f"Invalid image length: {length}")

            device.timeout = min(1, args.timeout)
            data = bytearray()
            deadline = time.monotonic() + args.timeout
            while len(data) < length:
                chunk = device.read(min(4096, length - len(data)))
                if chunk:
                    data.extend(chunk)
                    deadline = time.monotonic() + args.timeout
                elif time.monotonic() >= deadline:
                    raise TimeoutError(f"Incomplete transfer: {len(data)}/{length} bytes")
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_bytes(data)
    except (OSError, ValueError, TimeoutError, serial.SerialException) as exc:
        parser.exit(1, f"Error: {exc}\n")

    print(f"Saved {len(data)} bytes to {args.output}")
    print(f"SHA-256: {hashlib.sha256(data).hexdigest()}")


if __name__ == "__main__":
    main()
