#!/usr/bin/env python3
"""Encode settings pages with app-9 and save a 64 KiB flash block."""
import argparse
from datetime import datetime
import hashlib
from pathlib import Path
import time

import serial
from serial.tools import list_ports


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variant", type=int, choices=(1, 2))
    parser.add_argument("input", type=Path, help="decoded settings file")
    parser.add_argument("output", nargs="?", type=Path, help="output block file")
    parser.add_argument("--port", help="app-11 serial port")
    parser.add_argument("--timeout", type=float, default=30, help="transfer timeout in seconds")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    length = 128 if args.variant == 1 else 64
    try:
        data = args.input.read_bytes()
    except OSError as exc:
        parser.exit(1, f"Error: {exc}\n")
    if len(data) != length:
        parser.error(f"variant {args.variant} requires exactly {length} input bytes")
    port = args.port
    if not port:
        ports = [p.device for p in list_ports.comports() if (p.vid, p.pid) == (0xcafe, 0x4011)]
        if len(ports) != 1:
            parser.exit(1, f"Expected one app-11 serial port, found {len(ports)}\n")
        port = ports[0]
    output = args.output
    if output is None:
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        output = Path(__file__).resolve().parent.parent / "output" / "app-9" / f"settings-v{args.variant}-{stamp}.bin"
    try:
        with serial.Serial(port, timeout=args.timeout, write_timeout=args.timeout) as device:
            device.reset_input_buffer()
            device.write(f"encode-settings {args.variant}\n".encode())
            reply = device.readline()
            if reply != f"ready {length}\r\n".encode():
                raise ValueError(f"Unexpected response: {reply!r}")
            device.write(data)
            device.flush()
            reply = device.readline()
            if reply != f"data {length}\r\n".encode():
                raise ValueError(f"Unexpected response: {reply!r}")
            device.timeout = min(1, args.timeout)
            encrypted = bytearray()
            deadline = time.monotonic() + args.timeout
            while len(encrypted) < length:
                chunk = device.read(length - len(encrypted))
                if chunk:
                    encrypted.extend(chunk)
                    deadline = time.monotonic() + args.timeout
                elif time.monotonic() >= deadline:
                    raise TimeoutError(f"Incomplete transfer: {len(encrypted)}/{length} bytes")
        block = bytes(encrypted) + b"\xff" * (0x10000 - length)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(block)
    except (OSError, ValueError, TimeoutError, serial.SerialException) as exc:
        parser.exit(1, f"Error: {exc}\n")
    print(f"Saved {len(block)} bytes to {output}")
    print(f"SHA-256: {hashlib.sha256(block).hexdigest()}")


if __name__ == "__main__":
    main()
