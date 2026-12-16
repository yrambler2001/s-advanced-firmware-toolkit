#!/usr/bin/env python3
"""Send a plaintext bootloader to the combined app and save its ROM image."""
import argparse
from datetime import datetime
import hashlib
from pathlib import Path
import re

from usb_bulk import APP, BulkDevice


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="plaintext bootloader file")
    parser.add_argument("output", nargs="?", type=Path, help="output image file")
    parser.add_argument("--device", metavar="BUS:ADDRESS", help="select an app from usb.sh --list")
    parser.add_argument("--timeout", type=float, default=30, help="response timeout in seconds")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    data = args.input.read_bytes()
    if not 1 <= len(data) <= 65024:
        parser.error("input must be 1..65024 bytes")
    output = args.output
    if output is None:
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        output = Path(__file__).resolve().parent.parent / "output" / "app-6" / f"bootloader-{stamp}.bin"
    try:
        with BulkDevice(args.device, args.timeout, [APP]) as device:
            device.write(f"encode-bootloader {len(data)}\n".encode())
            reply = device.readline()
            if reply != f"ready {len(data)}\r\n".encode():
                raise ValueError(f"Unexpected response: {reply!r}")
            device.write(data)
            reply = device.readline()
            match = re.fullmatch(rb"data ([0-9]+)\r\n", reply)
            size = 16 + ((len(data) + 511) & ~511)
            if not match or int(match.group(1)) != size:
                raise ValueError(f"Unexpected response: {reply!r}")
            result = device.read(size)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(result)
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Error: {exc}\n")
    print(f"Saved {len(result)} bytes to {output}")
    print(f"SHA-256: {hashlib.sha256(result).hexdigest()}")


if __name__ == "__main__":
    main()
