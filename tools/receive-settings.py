#!/usr/bin/env python3
"""Receive raw decoded and firmware-processed settings from app-8."""
import argparse
from datetime import datetime
import hashlib
from pathlib import Path
import time

import serial
from serial.tools import list_ports


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("variant", type=int, choices=(1, 2), help="firmware settings variant")
    parser.add_argument("output", nargs="?", type=Path, help="output filename prefix (without suffix)")
    parser.add_argument("--port", help="app-11 serial port")
    parser.add_argument("--timeout", type=float, default=30, help="transfer timeout in seconds")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    port = args.port
    if not port:
        ports = [p.device for p in list_ports.comports() if (p.vid, p.pid) == (0xcafe, 0x4011)]
        if len(ports) != 1:
            parser.exit(1, f"Expected one app-11 serial port, found {len(ports)}\n")
        port = ports[0]
    output = args.output
    if output is None:
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        output = Path(__file__).resolve().parent.parent / "output" / "app-8" / f"settings-v{args.variant}-{stamp}"
    decoded_path = output.with_name(output.stem + "-decoded.bin")
    processed_path = output.with_name(output.stem + "-decoded-processed-by-fw.bin")
    length = 128 if args.variant == 1 else 64
    transfer_length = length * 2
    try:
        with serial.Serial(port, timeout=args.timeout, write_timeout=args.timeout) as device:
            device.reset_input_buffer()
            device.write(f"dump-settings {args.variant}\n".encode())
            reply = device.readline()
            if reply != f"data {transfer_length}\r\n".encode():
                raise ValueError(f"Unexpected response: {reply!r}")
            device.timeout = min(1, args.timeout)
            data = bytearray()
            deadline = time.monotonic() + args.timeout
            while len(data) < transfer_length:
                chunk = device.read(transfer_length - len(data))
                if chunk:
                    data.extend(chunk)
                    deadline = time.monotonic() + args.timeout
                elif time.monotonic() >= deadline:
                    raise TimeoutError(f"Incomplete transfer: {len(data)}/{transfer_length} bytes")
        output.parent.mkdir(parents=True, exist_ok=True)
        decoded_path.write_bytes(data[:length])
        processed_path.write_bytes(data[length:])
    except (OSError, ValueError, TimeoutError, serial.SerialException) as exc:
        parser.exit(1, f"Error: {exc}\n")
    for label, path, content in (("decoded", decoded_path, data[:length]),
                                 ("processed", processed_path, data[length:])):
        print(f"Saved {len(content)} {label} bytes to {path}")
        print(f"SHA-256: {hashlib.sha256(content).hexdigest()}")


if __name__ == "__main__":
    main()
