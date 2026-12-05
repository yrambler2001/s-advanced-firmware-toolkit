#!/usr/bin/env python3
"""Assemble a full SPIFI flash image: 0xFF (erased) everywhere except the
parts given.

  mkflash.py OUT BASE SIZE ADDR:FILE[:MAXSIZE] ...

BASE is the CPU address of the flash's first byte (0x14000000); each part
goes at CPU address ADDR. Numbers may be hex (0x...). Fails if a part is
too big, lies outside the flash, or overlaps another part.
"""
import sys


def num(s):
    return int(s, 0)


def main():
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    out, base, size = sys.argv[1], num(sys.argv[2]), num(sys.argv[3])
    image = bytearray(b"\xff" * size)
    used = []

    print(f"{out}: {size} bytes ({size // 1024} KB), erased except:")
    for spec in sys.argv[4:]:
        fields = spec.split(":")
        off, path = num(fields[0]) - base, fields[1]
        if not 0 <= off < size:
            sys.exit(f"error: {path}: 0x{off + base:08X} is outside the flash")
        limit = num(fields[2]) if len(fields) > 2 else size - off
        data = open(path, "rb").read()
        end = off + len(data)
        if len(data) > limit:
            sys.exit(f"error: {path} is {len(data)} bytes, its region holds {limit}")
        if end > size:
            sys.exit(f"error: {path} runs past the end of the image")
        for o, e, p in used:
            if off < e and o < end:
                sys.exit(f"error: {path} overlaps {p}")
        used.append((off, end, path))
        image[off:end] = data
        print(f"  0x{off:06X}-0x{end - 1:06X}  CPU 0x{base + off:08X}  "
              f"{len(data):6d} B  {path}")

    with open(out, "wb") as f:
        f.write(image)


if __name__ == "__main__":
    main()
