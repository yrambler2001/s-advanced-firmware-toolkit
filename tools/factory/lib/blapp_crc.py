#!/usr/bin/env python3
"""Post-conversion verify through bootloader-app (cafe:4101): crc of block 0.

Uses usbcmd.py over the cafe:4101 bulk interface and compares the CRC-32 of
flash block 0 against an expected value computed from the local flashed
first-64 reference + the erased tail.

  tools/factory/lib/blapp_crc.py <expected_crc32_hex>
"""
import subprocess
import sys
import zlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOLS = HERE.parents[1]


def main():
    if len(sys.argv) != 2:
        print("usage: tools/factory/lib/blapp_crc.py <expected_crc32_hex>")
        return 2
    expected = int(sys.argv[1], 16)
    out = subprocess.run(
        [str(TOOLS / "usb" / "usb.sh"), "crc 0x14000000"],   # ONE argv entry: usbcmd sends each positional as its own line
        capture_output=True, text=True, timeout=60,
    )
    text = (out.stdout + out.stderr).strip()
    print("bootloader-app:", text.replace("\n", " | "))
    # reply: "crc <hex32>" or "error: ..."
    for tok in text.split():
        try:
            got = int(tok, 16)
            if len(tok) == 8:
                break
        except ValueError:
            continue
    else:
        print("VERIFY FAIL: no CRC reply from bootloader-app")
        return 1
    if got == expected:
        print("VERIFY OK: block 0 crc32 matches (%08x)" % got)
        return 0
    print("VERIFY FAIL: got %08x, expected %08x" % (got, expected))
    return 1


if __name__ == "__main__":
    sys.exit(main())
