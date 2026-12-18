#!/usr/bin/env python3
"""Patch, encode and (optionally) write a JTAG-enabled bootloader.

The pipeline is the one discussed on the bench:

  1. patch the DECRYPTED bootloader with the CREG5 JTAG-enable stub
     (tools/patch_bootloader_jtag.py);
  2. encode that patched image with the unit's app-6 (hardware Key1) and
     build a full 64 KiB block-0 file with the BOOT trailer
     (tools/usb/encode-bootloader-full.py);
  3. unless --no-write, program ONLY block 0 (0x14000000) over USB
     through bootloader-app, with --unlock (tools/usb/usbcmd.py).

Block 0 is the unit's real boot device. A bad write bricks the USB path;
J-Link recovers it from the block-0 backup. The default is therefore
--no-write (produce files only). Pass --write to actually program.

Nothing in this tool writes flash unless --write is given. Scan's flash
prohibition is untouched: this is the bench boot-chain unit (b1).

Example, from a live app-4 dump of the factory bootloader:

  tools/usb/receive-bootloader.sh output/app-4/bl-plain.bin
  tools/patch-bootloader-jtag.sh output/app-4/bl-plain.bin --write

From the reconstructed plaintext image:

  tools/patch-bootloader-jtag.sh \
    /path/to/FW-V1/targets/compact_pro_3_10_1_25_bootloader/base/\
compact_pro_3_10_1_25/bootloader_to_be_reconstructed.bin
"""
import argparse
import hashlib
import os
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / "tools"
sys.path.insert(0, str(TOOLS))

from patch_bootloader_jtag import patch  # noqa: E402


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    ap = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input", type=Path,
                    help="DECRYPTED plaintext bootloader (8 KB from app-4 "
                         "or the reconstruction base)")
    ap.add_argument("-o", "--output-dir", type=Path, default=ROOT / "output" / "app-6",
                    help="where to save the patched image, ROM container "
                         "and 64 KiB block (default: output/app-6)")
    ap.add_argument("--port", help="app-6 serial port (default: auto-find cafe:4006)")
    ap.add_argument("--timeout", type=float, default=30,
                    help="serial timeout in seconds (default 30)")
    ap.add_argument("--assemble", action="store_true",
                    help="assemble the stub with arm-none-eabi and require "
                         "it to equal the committed bytes")
    ap.add_argument("--no-write", action="store_true",
                    help="do not touch flash; just produce the files (default)")
    ap.add_argument("--write", action="store_true",
                    help="program the resulting 64 KiB block to 0x14000000 "
                         "over USB (--unlock). BRICK RISK: keep J-Link "
                         "attached and the block-0 backup at hand.")
    ap.add_argument("--transport", choices=("usb", "jlink"), default="usb",
                    help="how --write programs block 0 (default usb)")
    args = ap.parse_args()
    if args.write and args.no_write:
        ap.error("--write and --no-write are mutually exclusive")
    write = args.write and not args.no_write

    try:
        length = args.input.stat().st_size
        if not 1 <= length <= 65024:
            raise ValueError(f"input must be 1..65024 bytes, got {length}")
    except OSError as exc:
        ap.exit(1, f"Error: {exc}\n")

    outdir = args.output_dir
    outdir.mkdir(parents=True, exist_ok=True)
    patched_path = outdir / "bootloader-jtag-patched-plain.bin"
    container_path = outdir / "bootloader-jtag-encoded.bin"
    block_path = outdir / "bootloader-jtag-block0.bin"

    # ---- 1. patch -------------------------------------------------------
    image = bytearray(args.input.read_bytes())
    try:
        result = patch(image)
        if args.assemble:
            from patch_bootloader_jtag import assemble_stub
            fresh = assemble_stub()
            if fresh[:28] != result["stub"][:28]:
                raise ValueError(
                    f"assembled stub {fresh.hex()} != committed "
                    f"{result['stub'].hex()}")
    except (ValueError, RuntimeError, AssertionError) as exc:
        ap.exit(1, f"Error: patch: {exc}\n")
    patched_path.write_bytes(result["patched"])
    print(f"1/3 patched plaintext: {patched_path}")
    print(f"    sha256 {sha256(patched_path)}")
    print(f"    0x354  {result['old_branch'].hex()} -> {result['new_branch'].hex()}")
    print(f"    0x1c24 {result['stub'].hex()}")

    # ---- 2. encode (app-6 + full block) --------------------------------
    # Same crypto path as tools/usb/encode-bootloader-full.py: reuse that
    # tool (and its committed BOOT trailer) so a patched block-0 write is
    # indistinguishable in format from the one that already round-tripped
    # on this unit.
    py = os.environ.get("BL_VENV") or str(TOOLS / ".venv" / "bin" / "python")
    if not Path(py).exists():
        py = sys.executable
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    block_path = outdir / f"bootloader-jtag-full-{stamp}.bin"
    container_path = outdir / f"bootloader-jtag-{stamp}.bin"
    cmd = [py, str(TOOLS / "usb" / "encode-bootloader-full.py"),
           str(patched_path), str(block_path),
           "--timeout", str(args.timeout)]
    if args.port:
        cmd += ["--port", args.port]
    print("2/3 encoding with app-6 ...")
    try:
        subprocess.run(cmd, check=True)
    except subprocess.CalledProcessError as exc:
        ap.exit(exc.returncode or 1,
                "Error: encode-bootloader-full failed; nothing was written\n")
    # encode-bootloader-full names the container <block-stem>-image.bin
    image_out = block_path.with_name(block_path.stem + "-image.bin")
    if image_out.exists():
        print(f"    container: {image_out} ({sha256(image_out)})")
    if not block_path.exists() or block_path.stat().st_size != 0x10000:
        ap.exit(1, f"Error: expected a 64 KiB block at {block_path}\n")
    print(f"    block0:    {block_path} ({sha256(block_path)})")

    # ---- 3. write (opt-in) ----------------------------------------------
    if not write:
        print("3/3 skipped (--no-write): files only, flash untouched")
        print("next: tools/usb/usb-flash.sh --unlock "
              f"{block_path} 0x14000000")
        print("or:   tools/jlink/flash.sh "
              f"{block_path} 0x14000000")
        print("confirm CREG5 after boot with J-Link:")
        print("      tools/jlink/jlink.sh 'mem32 0x40043118,1'")
        return

    if args.transport == "usb":
        print("3/3 writing block 0 over USB (--unlock) ...")
        try:
            subprocess.run(
                [str(TOOLS / "usb" / "usb-flash.sh"), "--unlock",
                 str(block_path), "0x14000000"],
                check=True)
        except subprocess.CalledProcessError as exc:
            ap.exit(exc.returncode or 1,
                    "Error: usb-flash failed; if the unit is now unreachable, "
                    "recover block 0 over J-Link from "
                    "output/bootchain_20261212223534/block0_factory.bin\n")
    else:
        print("3/3 writing block 0 over J-Link ...")
        try:
            subprocess.run(
                [str(TOOLS / "jlink" / "flash.sh"), str(block_path), "0x14000000"],
                check=True)
        except subprocess.CalledProcessError as exc:
            ap.exit(exc.returncode or 1,
                    "Error: J-Link flash failed\n")

    print("wrote block 0. Power-cycle, wait for cafe:4101, then:")
    print("  tools/usb/usb.sh ping version flashinfo")
    print("  tools/jlink/jlink.sh 'mem32 0x40043118,1'   # bit 7 clear, bits 9|6|5 set")
    print("recover block 0 if the unit does not enumerate:")
    print("  tools/jlink/flash.sh output/bootchain_20261212223534/block0_factory.bin 0x14000000")
    print("  tools/jlink/clear-debug.sh")


if __name__ == "__main__":
    main()
