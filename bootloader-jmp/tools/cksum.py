#!/usr/bin/env python3
"""Store the LPC-style vector checksum at offset 0x1C (words 0..7 sum to 0).

The LPC43xx internal-flash parts check this. On SPIFI boot the ROM may
not, but filling it costs nothing, and the core ignores vector 7.
"""
import struct
import sys

path = sys.argv[1]
img = bytearray(open(path, "rb").read())
words = struct.unpack_from("<7I", img, 0)
struct.pack_into("<I", img, 0x1C, (-sum(words)) & 0xFFFFFFFF)
open(path, "wb").write(img)
print(f"{path}: checksum 0x{struct.unpack_from('<I', img, 0x1C)[0]:08X} at 0x1C")
