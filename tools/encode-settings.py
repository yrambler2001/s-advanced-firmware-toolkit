#!/usr/bin/env python3
"""Encode settings pages with the combined app and save a 64 KiB flash block."""
import argparse
from datetime import datetime
import hashlib
from pathlib import Path

from usb_bulk import APP, BulkDevice


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variant", type=int, choices=(1, 2))
    parser.add_argument("input", type=Path, help="decoded settings file")
    parser.add_argument("output", nargs="?", type=Path, help="output block file")
    parser.add_argument("--device", metavar="BUS:ADDRESS", help="select an app from usb.sh --list")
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
    output = args.output
    if output is None:
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        output = Path(__file__).resolve().parent.parent / "output" / "app-9" / f"settings-v{args.variant}-{stamp}.bin"
    try:
        with BulkDevice(args.device, args.timeout, [APP]) as device:
            device.write(f"encode-settings {args.variant}\n".encode())
            reply = device.readline()
            if reply != f"ready {length}\r\n".encode():
                raise ValueError(f"Unexpected response: {reply!r}")
            device.write(data)
            reply = device.readline()
            if reply != f"data {length}\r\n".encode():
                raise ValueError(f"Unexpected response: {reply!r}")
            encrypted = device.read(length)
        block = bytes(encrypted) + b"\xff" * (0x10000 - length)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(block)
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Error: {exc}\n")
    print(f"Saved {len(block)} bytes to {output}")
    print(f"SHA-256: {hashlib.sha256(block).hexdigest()}")


if __name__ == "__main__":
    main()
