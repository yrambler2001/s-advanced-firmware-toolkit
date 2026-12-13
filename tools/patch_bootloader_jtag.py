#!/usr/bin/env python3
"""Patch a plaintext bootloader with the CREG5 JTAG-enable stub.

Input is the DECRYPTED image (app-4's receive-bootloader.sh output, or
targets/compact_pro_3_10_1_25_bootloader/base/compact_pro_3_10_1_25/
bootloader_to_be_reconstructed.bin). Two byte ranges change:

  file 0x354 (VA 0x10000354)  the reset path's final `B.W 0x1001C084`
                              is retargeted to the stub at 0x10001C24;
  file 0x1C24 (VA 0x10001C24) a 32-byte stub in the image's unused zero
                              tail. It performs the same write the custom
                              bootloader-app does at the top of main():

                                  *creg5 = (*creg5 & ~JTAG_CLEAR_BIT)
                                          | JTAG_ACCESS_BITS;

                              (CREG5 = 0x40043118, JTAG_CLEAR_BIT = bit 7,
                              JTAG_ACCESS_BITS = bits 9|6|5) and then falls
                              through to the untouched C entry.

After this, every boot through the factory bootloader — power-on, watchdog,
`boot <addr>` — enables JTAG/SWD before the C entry runs.

Nothing is written until every check passes: the expected branch encoding,
the zero tail, the assembled stub (when --assemble is given) equal to the
committed bytes, and a refusal to re-patch an already-patched image.
"""
import argparse
import hashlib
import shutil
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

IMAGE_BASE = 0x10000000
BRANCH_OFFSET = 0x354
BRANCH_EXPECTED = bytes.fromhex("1bf096be")  # B.W 0x1001C084
STUB_OFFSET = 0x1C24
STUB_VA = IMAGE_BASE + STUB_OFFSET          # 0x10001C24
C_ENTRY_VA = 0x1001C084
STUB_LEN = 32

STUB_SOURCE = """\
.syntax unified
.cpu cortex-m4
.thumb

.section .text.stub, "ax", %progbits
.type stub, %function
.thumb_func
.globl stub
stub:
  movw r3, #0x3118
  movt r3, #0x4004
  ldr r1, [r3]
  bic r1, r1, #0x2e0
  orr r1, r1, #0x260
  str r1, [r3]
  dsb
  isb
  b.w centry

.section .text.centry, "ax", %progbits
.type centry, %function
.thumb_func
.globl centry
centry:
  nop
"""

# The stub below, linked at 0x10001C24. The B.W at +28 targets the C
# entry and is filled in by patch(); the rest is committed. Verified
# against a fresh assemble in tools/test_bootloader_jtagpatch.py.
STUB_HEAD = bytes.fromhex(
    "43f2"  # movw r3, #0x3118
    "1813"  # movw r3, #0x3118 (low half)
    "c4f2"  # movt r3, #0x4004
    "0403"  # movt r3, #0x4004 (low half)
    "1968"  # ldr  r1, [r3]
    "21f4"  # bic.w r1, r1, #0x2e0
    "3871"  # bic.w r1, r1, #0x2e0 (low half)
    "41f4"  # orr.w r1, r1, #0x260
    "1871"  # orr.w r1, r1, #0x260 (low half)
    "1960"  # str  r1, [r3]
    "bff3"  # dsb
    "4f8f"  # dsb (low half)
    "bff3"  # isb
    "6f8f"  # isb (low half)
    "00f0"  # B.W high half (F000); target filled in by patch()
)


def encode_bw(from_va: int, to_va: int) -> bytes:
    off = to_va - (from_va + 4)
    if off < -(1 << 24) or off >= (1 << 24) or (off & 1):
        raise ValueError(f"branch out of range: {off:#x}")
    s = 1 if off < 0 else 0
    if off < 0:
        off += 1 << 25
    imm10 = (off >> 12) & 0x3FF
    imm11 = (off >> 1) & 0x7FF
    i1 = (off >> 23) & 1
    i2 = (off >> 22) & 1
    j1 = ((~i1) ^ s) & 1
    j2 = ((~i2) ^ s) & 1
    hw1 = 0xF000 | (s << 10) | imm10
    hw2 = 0x9000 | (j1 << 13) | (j2 << 11) | imm11
    return struct.pack("<HH", hw1, hw2)


def decode_bw(hw1: int, hw2: int, pc: int) -> int:
    s = (hw1 >> 10) & 1
    imm10 = hw1 & 0x3FF
    j1 = (hw2 >> 13) & 1
    j2 = (hw2 >> 11) & 1
    imm11 = hw2 & 0x7FF
    i1 = (~(j1 ^ s)) & 1
    i2 = (~(j2 ^ s)) & 1
    off = (s << 24) | (i1 << 23) | (i2 << 22) | (imm10 << 12) | (imm11 << 1)
    if s:
        off -= 1 << 25
    return pc + 4 + off


def assemble_stub() -> bytes:
    """Assemble STUB_SOURCE at 0x10001C24 and return the 32-byte stub."""
    if not shutil.which("arm-none-eabi-as") or not shutil.which("arm-none-eabi-ld"):
        raise RuntimeError("arm-none-eabi-as / arm-none-eabi-ld not on PATH")
    with tempfile.TemporaryDirectory() as td:
        tdp = Path(td)
        src = tdp / "stub.s"
        src.write_text(STUB_SOURCE)
        subprocess.run(
            ["arm-none-eabi-as", "-mcpu=cortex-m4", "-mthumb",
             "-o", str(tdp / "stub.o"), str(src)],
            check=True, capture_output=True, text=True)
        subprocess.run(
            ["arm-none-eabi-ld", "-Ttext=0x10001C24", "--entry=stub",
             "-o", str(tdp / "stub.elf"), str(tdp / "stub.o")],
            check=True, capture_output=True, text=True)
        out = subprocess.run(
            ["arm-none-eabi-objdump", "-d", str(tdp / "stub.elf")],
            check=True, capture_output=True, text=True).stdout
        words = []
        for line in out.splitlines():
            # "10001c24:\tf243 1318 \tmovw r3, #12568"
            body = line.split("\t")
            if len(body) < 2 or not body[0].strip().startswith("10001c"):
                continue
            for hw in body[1].split():
                if len(hw) == 4:
                    words.append(int(hw, 16))
        blob = b"".join(struct.pack("<H", w) for w in words[:STUB_LEN // 2])
        if len(blob) != STUB_LEN:
            raise RuntimeError(f"assembled stub is {len(blob)} bytes, want {STUB_LEN}")
        return blob

def patch(image: bytearray) -> dict:
    if image[BRANCH_OFFSET:BRANCH_OFFSET + 4] == bytes.fromhex("01f066bc"):
        raise ValueError("input already carries the JTAG stub; refusing to re-patch")
    if image[BRANCH_OFFSET:BRANCH_OFFSET + 4] != BRANCH_EXPECTED:
        raise ValueError(
            f"B.W at 0x{BRANCH_OFFSET:x} is "
            f"{image[BRANCH_OFFSET:BRANCH_OFFSET + 4].hex()}, expected "
            f"{BRANCH_EXPECTED.hex()} - is this the decrypted 3.10.1.25 "
            f"bootloader?")
    tail = image[STUB_OFFSET:STUB_OFFSET + STUB_LEN]
    if any(tail):
        raise ValueError(f"tail at 0x{STUB_OFFSET:x} is not zero: {tail.hex()}")
    if len(image) < STUB_OFFSET + STUB_LEN:
        raise ValueError(f"image too small: {len(image)} bytes")

    # STUB_HEAD carries the first 15 halfwords; the last halfword pair is
    # the B.W to the C entry, whose low half encodes the real target.
    stub = bytearray(STUB_HEAD)
    stub[STUB_LEN - 4:STUB_LEN] = encode_bw(STUB_VA + STUB_LEN - 4, C_ENTRY_VA)
    got = decode_bw(*struct.unpack("<HH", bytes(stub[STUB_LEN - 4:STUB_LEN])),
                    STUB_VA + STUB_LEN - 4)
    if got != C_ENTRY_VA:
        raise AssertionError(f"stub B.W decodes to {got:#x}, want {C_ENTRY_VA:#x}")

    new_branch = encode_bw(IMAGE_BASE + BRANCH_OFFSET, STUB_VA)
    if decode_bw(*struct.unpack("<HH", new_branch), IMAGE_BASE + BRANCH_OFFSET) != STUB_VA:
        raise AssertionError("retarget B.W does not round-trip")

    out = bytearray(image)
    out[STUB_OFFSET:STUB_OFFSET + STUB_LEN] = stub
    out[BRANCH_OFFSET:BRANCH_OFFSET + 4] = new_branch
    return {
        "patched": bytes(out),
        "stub": bytes(stub),
        "old_branch": BRANCH_EXPECTED,
        "new_branch": new_branch,
    }


def main():
    ap = argparse.ArgumentParser(
        description="Patch a decrypted bootloader with the CREG5 JTAG-enable stub.")
    ap.add_argument("input", type=Path, help="decrypted bootloader image")
    ap.add_argument("output", type=Path, help="patched image file")
    ap.add_argument("--assemble", action="store_true",
                    help="assemble the stub with arm-none-eabi and require it "
                         "to equal the committed bytes (default: use the "
                         "committed bytes)")
    args = ap.parse_args()
    try:
        image = bytearray(args.input.read_bytes())
        result = patch(image)
        if args.assemble:
            fresh = assemble_stub()
            if fresh != result["stub"]:
                ap.error(
                    f"assembled stub {fresh.hex()} != committed "
                    f"{result['stub'].hex()}")
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_bytes(result["patched"])
    except (OSError, ValueError, RuntimeError, AssertionError) as exc:
        ap.exit(1, f"Error: {exc}\n")
    print(f"patched {len(result['patched'])} bytes -> {args.output}")
    print(f"  0x{BRANCH_OFFSET:04x}: {result['old_branch'].hex()} -> "
          f"{result['new_branch'].hex()}  (B.W {STUB_VA:#010x})")
    print(f"  0x{STUB_OFFSET:04x}: {result['stub'].hex()}  "
          f"(CREG5 write, then B.W {C_ENTRY_VA:#010x})")
    print(f"SHA-256: {hashlib.sha256(result['patched']).hexdigest()}")


if __name__ == "__main__":
    main()
