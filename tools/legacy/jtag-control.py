#!/usr/bin/env python3
"""Read app-10’s startup CREG5 operation and current value."""
import argparse
import serial
from serial.tools import list_ports


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", help="app-10 serial port")
    args = parser.parse_args()
    port = args.port
    if not port:
        ports = [p.device for p in list_ports.comports() if (p.vid, p.pid) == (0xcafe, 0x4010)]
        if len(ports) != 1:
            parser.exit(1, f"Expected one app-10 serial port, found {len(ports)}\n")
        port = ports[0]
    try:
        with serial.Serial(port, timeout=5, write_timeout=5) as device:
            device.reset_input_buffer()
            device.write(b"status\n")
            labels = ("before", "requested", "readback", "current")
            for label in labels:
                line = device.readline().decode(errors="replace").strip()
                if not line.startswith(label + " 0x"):
                    raise ValueError(f"Unexpected response: {line!r}")
                print(line)
    except (OSError, ValueError, serial.SerialException) as exc:
        parser.exit(1, f"Error: {exc}\n")


if __name__ == "__main__":
    main()
