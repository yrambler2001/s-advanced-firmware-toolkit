#!/usr/bin/env python3
"""Receive an authenticated image from the combined app.

Use receive-bootloader.sh or receive-firmware.sh.
"""
import argparse
import hashlib
from datetime import datetime
import os
import re
from pathlib import Path

from usb_bulk import APP, BulkDevice


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, nargs="?", help="destination binary file")
    parser.add_argument("--device", metavar="BUS:ADDRESS", help="select an app from usb.sh --list")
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

    try:
        with BulkDevice(args.device, args.timeout, [APP]) as device:
            device.write(b"dump-bootloader\n" if app == "4" else b"dump-firmware\n")
            reply = device.readline()
            match = re.fullmatch(rb"data ([0-9]+)\r\n", reply)
            if not match:
                raise ValueError(f"Unexpected response: {reply.decode(errors='replace').strip()!r}")
            length = int(match.group(1))
            if not 0 < length <= 0x20000 or length % 512:
                raise ValueError(f"Invalid image length: {length}")

            data = device.read(length)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_bytes(data)
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Error: {exc}\n")

    print(f"Saved {len(data)} bytes to {args.output}")
    print(f"SHA-256: {hashlib.sha256(data).hexdigest()}")


if __name__ == "__main__":
    main()
