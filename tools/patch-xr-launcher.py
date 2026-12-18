#!/usr/bin/env python3
"""Patch the factory XR 4.8.2.1 getter to enter the app-10 reset vector.

This only builds an experimental image. The launcher must handle the calling
exception context and hardware state before bootloader-app can be started.
"""
import argparse
import hashlib
from pathlib import Path

EXPECTED_SHA256 = "f96ac57eda75bca22791acc3ed21c80bde96c1f538f0ddd2aea6ffe447752882"
OFFSET = 0x34EC
ORIGINAL = bytes.fromhex("0249116002221a8000207047c00d0810")
# ldr r0, [pc, #4]; ldr r0, [r0, #4]; bx r0; nop; .word 0x143d0000
PATCH = bytes.fromhex("01484068004700bf00003d14")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="original decrypted firmware image")
    parser.add_argument("output", type=Path, help="new experimental image")
    args = parser.parse_args()
    data = bytearray(args.input.read_bytes())
    if hashlib.sha256(data).hexdigest() != EXPECTED_SHA256:
        parser.error("input is not the expected factory XR 4.8.2.1 image")
    if data[OFFSET:OFFSET + len(ORIGINAL)] != ORIGINAL:
        parser.error("getter bytes differ from the expected factory bytes")
    if args.output.exists():
        parser.error("output already exists")
    data[OFFSET:OFFSET + len(PATCH)] = PATCH
    args.output.write_bytes(data)
    print(f"wrote {args.output} ({len(data)} bytes), sha256 {hashlib.sha256(data).hexdigest()}")
    print("Experimental image: install app-10 and bootloader-app separately before using the RPC.")


if __name__ == "__main__":
    main()
