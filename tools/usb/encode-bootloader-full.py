#!/usr/bin/env python3
"""Encode a bootloader and create both its ROM image and full flash block."""
import argparse
from datetime import datetime
from pathlib import Path
import struct
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
BLOCK_SIZE = 0x10000
# Observed BOOT trailer fields at offsets 8..63 on the reference device.
BOOT_METADATA = bytes.fromhex(
    "fe061f5f030a011933324b5f34335333305f426f6f746c6f"
    "616465725f332e302e322e312d696d007905ffffffffffffffffffffffffffff"
)
assert len(BOOT_METADATA) == 56


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="plaintext bootloader")
    parser.add_argument("output", nargs="?", type=Path, help="output block file")
    parser.add_argument("--device", metavar="BUS:ADDRESS", help="select an app from usb.sh --list")
    parser.add_argument("--timeout", type=float, default=30, help="USB timeout in seconds")
    args = parser.parse_args()

    try:
        length = args.input.stat().st_size
        if not 1 <= length <= 65024:
            raise ValueError("input must be 1..65024 bytes")
        image_length = 16 + ((length + 511) & ~511)
        trailer_offset = ((image_length | 0x3fff) + 1) - 64
        if trailer_offset + 64 > BLOCK_SIZE or image_length > trailer_offset:
            raise ValueError("image overlaps the trailer or exceeds the block")
        trailer = struct.pack("<4sI", b"BOOT", image_length) + BOOT_METADATA

        output = args.output
        if output is None:
            stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
            output = ROOT / "output" / "app-6" / f"bootloader-full-{stamp}.bin"
            image_output = output.with_name(f"bootloader-{stamp}.bin")
        else:
            image_output = output.with_name(f"{output.stem}-image{output.suffix or '.bin'}")
        with tempfile.TemporaryDirectory() as temp_dir:
            image_path = Path(temp_dir) / "image.bin"
            cmd = [sys.executable, str(ROOT / "tools" / "usb" / "encode-bootloader.py"),
                   str(args.input), str(image_path), "--timeout", str(args.timeout)]
            if args.device:
                cmd += ["--device", args.device]
            subprocess.run(cmd, check=True)
            image = image_path.read_bytes()
        if len(image) != image_length:
            raise ValueError("encoded image has an unexpected length")
        image_output.parent.mkdir(parents=True, exist_ok=True)
        image_output.write_bytes(image)
        result = bytearray(b"\xff" * BLOCK_SIZE)
        result[:image_length] = image
        result[trailer_offset:trailer_offset + 64] = trailer
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(result)
        print(f"Saved {len(image)} bytes to {image_output}")
        print(f"Saved {len(result)} bytes to {output}")
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        parser.exit(1, f"Error: {exc}\n")


if __name__ == "__main__":
    main()
