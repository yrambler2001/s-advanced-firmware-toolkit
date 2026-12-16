#!/usr/bin/env python3
"""Receive raw decoded and firmware-processed settings from the combined app."""
import argparse
from datetime import datetime
import hashlib
from pathlib import Path

from usb_bulk import APP, BulkDevice


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variant", type=int, choices=(1, 2), help="firmware settings variant")
    parser.add_argument("output", nargs="?", type=Path, help="output filename prefix (without suffix)")
    parser.add_argument("--device", metavar="BUS:ADDRESS", help="select an app from usb.sh --list")
    parser.add_argument("--timeout", type=float, default=30, help="transfer timeout in seconds")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    output = args.output
    if output is None:
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        output = Path(__file__).resolve().parent.parent / "output" / "app-8" / f"settings-v{args.variant}-{stamp}"
    decoded_path = output.with_name(output.stem + "-decoded.bin")
    processed_path = output.with_name(output.stem + "-decoded-processed-by-fw.bin")
    length = 128 if args.variant == 1 else 64
    transfer_length = length * 2
    try:
        with BulkDevice(args.device, args.timeout, [APP]) as device:
            device.write(f"dump-settings {args.variant}\n".encode())
            reply = device.readline()
            if reply != f"data {transfer_length}\r\n".encode():
                raise ValueError(f"Unexpected response: {reply!r}")
            data = device.read(transfer_length)
        output.parent.mkdir(parents=True, exist_ok=True)
        decoded_path.write_bytes(data[:length])
        processed_path.write_bytes(data[length:])
    except (OSError, ValueError) as exc:
        parser.exit(1, f"Error: {exc}\n")
    for label, path, content in (("decoded", decoded_path, data[:length]),
                                 ("processed", processed_path, data[length:])):
        print(f"Saved {len(content)} {label} bytes to {path}")
        print(f"SHA-256: {hashlib.sha256(content).hexdigest()}")


if __name__ == "__main__":
    main()
