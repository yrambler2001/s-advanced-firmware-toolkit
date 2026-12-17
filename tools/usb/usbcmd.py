#!/usr/bin/env python3
"""Talk to bootloader-app or app-11 over vendor USB bulk (PyUSB and libusb).

  usbcmd.py                                     # find the device, interactive prompt
  usbcmd.py version                             # run commands, one reply each
  usbcmd.py --write build/app-1.bin "boot 0x14350000"  # upload and start
  usbcmd.py --read 0x14000000 0x400000 out.bin  # read flash
  usbcmd.py --flash build/flash-4mb.bin 0x14000000    # program flash
  usbcmd.py --device 1:5 flashinfo

--read and --flash work in whole 64 KB blocks (bootloader-app's "read" and
"program"): ADDR and LEN must be multiples of 64 KB, and --flash pads the
last block with 0xFF. --flash skips blocks that already match and refuses to
change a boot block (bootloader-jmp, bootloader-main, bootloader-app; see
layout.mk) unless --unlock is given. bootloader-app's own block is written
last: the chip resets after it only when running bootloader-app. When running
app-11, its own block is read-only and writes do not reset the board.

In the interactive prompt, "write FILE", "read ADDR LEN FILE" and
"flash FILE ADDR [unlock]" work too.
"""
import argparse
import re
import sys
import time
import zlib
from pathlib import Path

from usb_bulk import BulkDevice, DEVICES, MAX_ATTEMPTS, UPLOAD_MISMATCH, address, devices

BLOCK = 0x10000
SPIFI = 0x14000000

LAYOUT = {m[1]: int(m[2], 16) for m in re.finditer(
    r"^(\w+)\s*:?=\s*(0x[0-9A-Fa-f]+)",
    (Path(__file__).resolve().parents[2] / "firmware" / "layout.mk").read_text(), re.M)}
FLASH_END = SPIFI + LAYOUT["SPIFI_SIZE"]
BLAPP = LAYOUT["BLAPP_BASE"]
SLOT_SIZE = BLOCK
BOOT_BLOCKS = {SPIFI: "bootloader-jmp", LAYOUT["BLMAIN_BASE"]: "bootloader-main",
               BLAPP: "bootloader-app"}


class Fail(Exception):
    pass


def command(device, cmd, timeout=2):
    match = re.fullmatch(r"crc (?:0[xX])?([0-9a-fA-F]{1,8})", cmd)
    if match:
        return f"crc {device.block_crc(int(match[1], 16)):08x}"

    def send():
        device.write(cmd.encode() + b"\n")
        reply = device.reply(timeout, check=False)
        if cmd in ("status", "jtag-status") and not reply.startswith("error:"):
            return "\n".join([reply] + [device.reply(timeout) for _ in range(3)])
        return reply

    if cmd in ("version", "ping", "uptime", "help", "flash-map", "flashinfo", "status", "jtag-status"):
        return device.retry_read(cmd, send)
    return send()


def upload(device, path):
    data = Path(path).read_bytes()
    if not 8 <= len(data) <= SLOT_SIZE:
        return f"error: {path} is {len(data)} bytes, must be 8..{SLOT_SIZE}"
    return write_verified(device, LAYOUT["APP_SLOT_BASE"], data, primary=True)


# ---- Whole-block access -----------------------------------------------------

def check_range(addr, length):
    if addr % BLOCK or length % BLOCK or length <= 0:
        raise Fail(f"0x{addr:08X} +0x{length:X}: address and length must be "
                   f"multiples of 64 KB (0x10000)")
    if addr < SPIFI or addr + length > FLASH_END:
        raise Fail(f"0x{addr:08X}-0x{addr + length - 1:08X} is outside the flash "
                   f"0x{SPIFI:08X}-0x{FLASH_END - 1:08X}")


def flash_address(addr):
    return SPIFI + addr if 0 <= addr < LAYOUT["SPIFI_SIZE"] else addr


def write_verified(dev, addr, data, primary=False):
    crc = zlib.crc32(data)
    expected = zlib.crc32(data.ljust(BLOCK, b"\xff"))
    request = f"write {len(data)} {crc:08x}" if primary else f"program {addr:08x} {crc:08x}"
    protected = addr in BOOT_BLOCKS
    self_update = addr == BLAPP and dev.name == "bootloader-app"
    success = f"ok: wrote {len(data)} bytes at 0x{addr:08x}, crc {crc:08x}"
    ack = f"ok: writing bootloader-app, then reset: 0x{addr:08x}" if self_update else success
    resync_needed = False
    if protected:
        reply = command(dev, "unlock")
        if not reply.startswith("ok: unlocked:"):
            raise Fail(f"unlock: {reply}")
    for attempt in range(1, MAX_ATTEMPTS + 1):
        reply = command(dev, request)
        if reply != "ready":
            raise Fail(f"{request}: expected ready, got {reply}")
        try:
            dev.write(data)
            reply = dev.reply(30, check=False)
            if reply != ack and not reply.startswith("error:"):
                raise OSError("Unexpected write acknowledgement")
        except OSError as exc:
            print(f"{request}: {exc}. Checking flash without repeating the write.", file=sys.stderr)
            resync_needed = True
            break
        if reply == UPLOAD_MISMATCH:
            if protected or attempt == MAX_ATTEMPTS:
                raise Fail(f"{request}: upload CRC mismatch before erase. Confirm again to retry.")
            print(f"{request}: upload CRC mismatch before erase. Retrying ({attempt + 1}/{MAX_ATTEMPTS})",
                  file=sys.stderr)
            continue
        if reply != ack:
            raise Fail(f"{request}: {reply}")
        break
    try:
        if self_update:
            dev.wait_for_reset()
        elif resync_needed:
            dev.resync()
        actual = dev.block_crc(addr)
    except (OSError, ValueError) as exc:
        raise OSError(f"Write to 0x{addr:08X} unconfirmed. Verify CRC {expected:08x} before retrying. {exc}") from exc
    if actual != expected:
        raise Fail(f"0x{addr:08X}: flash verification failed: expected {expected:08x}, got {actual:08x}. "
                   "Check the block and confirm before retrying.")
    return success


def read_flash(dev, addr, length):
    addr = flash_address(addr)
    check_range(addr, length)
    return b"".join(dev.download(f"read {block:08x}", BLOCK)
                    for block in range(addr, addr + length, BLOCK))


def flash(dev, data, addr, unlock, log=print):
    """Program whole 64 KB blocks. No bootable/vector check (owner directive
    2026-12-06): stage-1 for this bootloader generation is a ROM-format
    ENCRYPTED container the boot ROM decrypts with the unit's OTP Key1 - a
    plaintext vector-table check cannot apply to it. The unlock gate for boot
    blocks and the device-side CRC on receive are unchanged."""
    data = bytes(data) + b"\xff" * (-len(data) % BLOCK)     # pad the last block
    addr = flash_address(addr)
    check_range(addr, len(data))
    blocks = [(addr + o, data[o:o + BLOCK]) for o in range(0, len(data), BLOCK)]

    todo = [(a, b) for a, b in blocks if dev.block_crc(a) != zlib.crc32(b)]
    if todo and command(dev, "version").startswith("app-11 "):
        layout = command(dev, "flash-map").split()
        if len(layout) != 6 or layout[0] != "active" or layout[2] != "boot":
            raise Fail("cannot determine the running app-11 block")
        active = int(layout[1], 16)
        if any(a == active for a, _ in todo):
            raise Fail("cannot overwrite running app-11; reset to bootloader-app first")
    log(f"{len(blocks)} block(s), {len(blocks) - len(todo)} already match, "
        f"{len(todo)} to write")
    boot = [a for a, _ in todo if a in BOOT_BLOCKS]
    if boot and not unlock:
        raise Fail("would change boot block(s) " + ", ".join(
            f"0x{a:08X} ({BOOT_BLOCKS[a]})" for a in boot) + "; pass --unlock")

    todo.sort(key=lambda t: t[0] == BLAPP)  # own block last: it ends in a reset
    t0 = time.monotonic()
    for a, b in todo:
        name = f" ({BOOT_BLOCKS[a]})" if a in BOOT_BLOCKS else ""
        write_verified(dev, a, b)
        log(f"0x{a:08X}{name}: written and verified")
    if todo:
        log(f"done in {time.monotonic() - t0:.1f} s")


def parse_num(s):
    return int(s, 0)


def run(dev, line):
    """One line of the interactive prompt."""
    w = line.split()
    try:
        if w[0] == "write" and len(w) == 2:
            return upload(dev, w[1])
        if w[0] == "read":
            if len(w) != 4:
                return "usage: read ADDR LEN FILE"
            data = read_flash(dev, parse_num(w[1]), parse_num(w[2]))
            Path(w[3]).write_bytes(data)
            return f"ok: {len(data)} bytes -> {w[3]}"
        if w[0] == "flash":
            if len(w) not in (3, 4) or (len(w) == 4 and w[3] != "unlock"):
                return "usage: flash FILE ADDR [unlock]"
            flash(dev, Path(w[1]).read_bytes(), parse_num(w[2]), len(w) == 4)
            return "ok"
        if w[0] in ("program", "unlock"):
            return "use: flash FILE ADDR [unlock] (it sends unlock/program itself)"
    except (Fail, ValueError) as e:
        return f"error: {e}"
    return command(dev, line)


def main():
    ap = argparse.ArgumentParser(description=__doc__, epilog="Device console by yrambler2001",
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-d", "--device", metavar="BUS:ADDRESS", help="select a device from --list")
    ap.add_argument("-l", "--list", action="store_true", help="list USB bootloaders and apps")
    ap.add_argument("--write", metavar="FILE", help="upload FILE into the app slot first")
    ap.add_argument("--flash", nargs=2, metavar=("FILE", "ADDR"),
                    help="program FILE at ADDR (64 KB blocks)")
    ap.add_argument("--unlock", action="store_true",
                    help="let --flash change boot blocks")
    ap.add_argument("--read", nargs=3, metavar=("ADDR", "LEN", "FILE"),
                    help="read LEN bytes at ADDR into FILE (64 KB blocks)")
    ap.add_argument("commands", nargs="*", help="commands to send")
    args = ap.parse_args()

    dev = None
    try:
        if args.list:
            for board in devices():
                print(f"{address(board)}\tcafe:{board.idProduct:04x}\t{DEVICES[board.idProduct]}")
            return 0
        dev = BulkDevice(args.device)
        if not (args.write or args.flash or args.read or args.commands):
            print(f"connected to {dev.name} on {address(dev.device)}; type 'help', Ctrl-D to quit")
            while True:
                try:
                    line = input("> ").strip()
                except EOFError:
                    print()
                    return 0
                if line:
                    print(run(dev, line))
        if args.write:
            reply = upload(dev, args.write)
            print(reply)
            if not reply.startswith("ok"):
                return 1
        if args.flash:
            flash(dev, Path(args.flash[0]).read_bytes(), parse_num(args.flash[1]),
              args.unlock)
        if args.read:
            addr, length = parse_num(args.read[0]), parse_num(args.read[1])
            t0 = time.monotonic()
            data = read_flash(dev, addr, length)
            Path(args.read[2]).write_bytes(data)
            dt = time.monotonic() - t0
            print(f"read 0x{addr:08X}-0x{addr + length - 1:08X} ({length // 1024} KB) "
                  f"-> {args.read[2]} in {dt:.1f} s ({length / 1024 / dt:.0f} KB/s)")
        for cmd in args.commands:
            print(command(dev, cmd))
        return 0
    except (Fail, ValueError, OSError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    finally:
        if dev is not None:
            dev.close()


if __name__ == "__main__":
    sys.exit(main())
