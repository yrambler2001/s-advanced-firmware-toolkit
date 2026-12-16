#!/usr/bin/env python3
"""Send a plaintext bootloader to app-6 and save its ROM image."""
import argparse
from datetime import datetime
import hashlib
from pathlib import Path
import re
import time

import serial
from serial.tools import list_ports


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path, help="plaintext bootloader file")
    parser.add_argument("output", nargs="?", type=Path, help="output image file")
    parser.add_argument("--port", help="app-11 serial port")
    parser.add_argument("--timeout", type=float, default=30, help="response timeout in seconds")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("--timeout must be positive")
    data = args.input.read_bytes()
    if not 1 <= len(data) <= 65024:
        parser.error("input must be 1..65024 bytes")
    port = args.port
    if not port:
        ports = [p.device for p in list_ports.comports() if (p.vid, p.pid) == (0xcafe, 0x4011)]
        if len(ports) != 1:
            parser.exit(1, f"Expected one app-11 serial port, found {len(ports)}\n")
        port = ports[0]
    output = args.output
    if output is None:
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        output = Path(__file__).resolve().parent.parent / "output" / "app-6" / f"bootloader-{stamp}.bin"
    try:
        with serial.Serial(port, timeout=args.timeout, write_timeout=args.timeout) as device:
            device.reset_input_buffer()
            device.write(f"encode-bootloader {len(data)}\n".encode())
            reply = device.readline()
            if reply != f"ready {len(data)}\r\n".encode():
                raise ValueError(f"Unexpected response: {reply!r}")
            device.write(data)
            device.flush()
            reply = device.readline()
            match = re.fullmatch(rb"data ([0-9]+)\r\n", reply)
            size = 16 + ((len(data) + 511) & ~511)
            if not match or int(match.group(1)) != size:
                raise ValueError(f"Unexpected response: {reply!r}")
            device.timeout = min(1, args.timeout)
            result = bytearray()
            deadline = time.monotonic() + args.timeout
            while len(result) < size:
                chunk = device.read(min(4096, size - len(result)))
                if chunk:
                    result.extend(chunk)
                    deadline = time.monotonic() + args.timeout
                elif time.monotonic() >= deadline:
                    raise TimeoutError(f"Incomplete transfer: {len(result)}/{size} bytes")
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(result)
    except (OSError, ValueError, TimeoutError, serial.SerialException) as exc:
        parser.exit(1, f"Error: {exc}\n")
    print(f"Saved {len(result)} bytes to {output}")
    print(f"SHA-256: {hashlib.sha256(result).hexdigest()}")


if __name__ == "__main__":
    main()
