#!/usr/bin/env python3
"""Talk to bootloader-app, app-11 or app-2 over USB serial (needs: pip install pyserial).

  usbcmd.py                                     # find the device, interactive prompt
  usbcmd.py version                             # run commands, one reply each
  usbcmd.py --write app-1/app-1.bin "boot 0x14350000"  # upload and start
  usbcmd.py --read 0x14000000 0x400000 out.bin  # read flash
  usbcmd.py --flash flash-4mb.bin 0x14000000    # program flash
  usbcmd.py -p /dev/tty.usbmodem00011 flashinfo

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

import serial
from serial.tools import list_ports

DEVICES = {0x4001: "bootloader-app", 0x4002: "app-2", 0x4011: "app-11"}   # USB ID cafe:xxxx
VID = 0xCAFE
BLOCK = 0x10000
SPIFI = 0x14000000

LAYOUT = {m[1]: int(m[2], 16) for m in re.finditer(
    r"^(\w+)\s*:?=\s*(0x[0-9A-Fa-f]+)",
    (Path(__file__).resolve().parent.parent / "layout.mk").read_text(), re.M)}
FLASH_END = SPIFI + LAYOUT["SPIFI_SIZE"]
BLAPP = LAYOUT["BLAPP_BASE"]
SLOT_SIZE = BLOCK
BOOT_BLOCKS = {SPIFI: "bootloader-jmp", LAYOUT["BLMAIN_BASE"]: "bootloader-main",
               BLAPP: "bootloader-app"}


class Fail(Exception):
    pass


def find_port():
    for p in list_ports.comports():
        if p.vid == VID and p.pid in DEVICES:
            return p.device, DEVICES[p.pid]
    return None, None


def port_present(port):
    return any(p.device == port for p in list_ports.comports())


class Device:
    def __init__(self, port=None):
        self.fixed = port
        self.open()

    def open(self):
        if self.fixed:
            self.port, self.name = self.fixed, "device"
        else:
            self.port, self.name = find_port()
            if not self.port:
                raise Fail("no bootloader-app, app-2, or app-11 found; "
                           "pass -p PORT")
        # The baud rate means nothing to a USB CDC device; opening the port
        # raises DTR, which the firmware treats as "host connected". The
        # write timeout turns a device that stopped reading into an error.
        self.ser = serial.Serial(self.port, timeout=1, write_timeout=10)

    def wait_for_reset(self):
        """The device resets itself: wait for its port to go and come back."""
        self.ser.close()
        port = self.port
        for _ in range(50):                 # 5 s to go away
            if not port_present(port):
                break
            time.sleep(0.1)
        else:
            raise Fail(f"{port} didn't go away: the device didn't reset")
        for _ in range(150):                # 15 s to come back
            if port_present(port) if self.fixed else find_port()[0]:
                break
            time.sleep(0.1)
        else:
            raise Fail("the device didn't come back after the reset")
        time.sleep(0.3)
        self.open()


def readline(ser, timeout):
    ser.timeout = timeout
    reply = ser.readline()
    ser.timeout = 1
    if not reply:
        return "(no reply within timeout)"
    return reply.decode(errors="replace").rstrip("\r\n")


def command(ser, cmd, timeout=2):
    ser.write(cmd.encode() + b"\n")
    return readline(ser, timeout)


def read_exact(ser, n, timeout):
    buf = bytearray()
    deadline = time.monotonic() + timeout
    while len(buf) < n and time.monotonic() < deadline:
        buf += ser.read(n - len(buf))
    return bytes(buf)


def upload(ser, path):
    data = open(path, "rb").read()
    if not 8 <= len(data) <= SLOT_SIZE:
        return f"error: {path} is {len(data)} bytes, must be 8..{SLOT_SIZE}"
    crc = zlib.crc32(data) & 0xFFFFFFFF
    reply = command(ser, f"write {len(data)} {crc:08x}")
    if reply != "ready":
        return reply
    ser.write(data)
    ser.flush()
    return readline(ser, 30)            # erase + program can take a few seconds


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


def need_bootloader(dev):
    if dev.name == "app-2":
        raise Fail("app-2 is running; send \"reset\" first to get bootloader-app")


def block_crc(ser, addr):
    reply = command(ser, f"crc {addr:08x}", 5)
    f = reply.split()
    if len(f) != 2 or f[0] != "crc":
        raise Fail(f"crc 0x{addr:08X}: {reply}")
    return int(f[1], 16)


def read_flash(dev, addr, length):
    addr = flash_address(addr)
    check_range(addr, length)
    need_bootloader(dev)
    out = bytearray()
    for a in range(addr, addr + length, BLOCK):
        head = command(dev.ser, f"read {a:08x}", 5)
        f = head.split()
        if len(f) != 3 or f[0] != "data" or f[1] != str(BLOCK):
            raise Fail(f"read 0x{a:08X}: {head}")
        data = read_exact(dev.ser, BLOCK, 10)
        if len(data) != BLOCK:
            raise Fail(f"read 0x{a:08X}: got {len(data)} of {BLOCK} bytes")
        if zlib.crc32(data) != int(f[2], 16):
            raise Fail(f"read 0x{a:08X}: crc mismatch")
        out += data
    return bytes(out)


def flash(dev, data, addr, unlock, log=print):
    """Program whole 64 KB blocks. No bootable/vector check (owner directive
    2026-12-06): stage-1 for this bootloader generation is a ROM-format
    ENCRYPTED container the boot ROM decrypts with the unit's OTP Key1 - a
    plaintext vector-table check cannot apply to it. The unlock gate for boot
    blocks and the device-side CRC on receive are unchanged."""
    data = bytes(data) + b"\xff" * (-len(data) % BLOCK)     # pad the last block
    addr = flash_address(addr)
    check_range(addr, len(data))
    need_bootloader(dev)
    blocks = [(addr + o, data[o:o + BLOCK]) for o in range(0, len(data), BLOCK)]

    todo = [(a, b) for a, b in blocks if block_crc(dev.ser, a) != zlib.crc32(b)]
    if todo and command(dev.ser, "version").startswith("app-11 "):
        layout = command(dev.ser, "flash-map").split()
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
        if a in BOOT_BLOCKS:
            reply = command(dev.ser, "unlock")
            if not reply.startswith("ok"):
                raise Fail(f"unlock: {reply}")
        crc = zlib.crc32(b)
        reply = command(dev.ser, f"program {a:08x} {crc:08x}")
        if reply != "ready":
            raise Fail(f"program 0x{a:08X}: {reply}")
        dev.ser.write(b)
        dev.ser.flush()
        reply = readline(dev.ser, 30)
        if not reply.startswith("ok"):
            raise Fail(f"program 0x{a:08X}: {reply}")
        if a == BLAPP and reply.startswith("ok: writing bootloader-app, then reset:"):
            log(f"0x{a:08X}{name}: sent, the chip writes it and resets ...")
            dev.wait_for_reset()
            if block_crc(dev.ser, a) != crc:
                raise Fail(f"0x{a:08X}{name}: doesn't match after the reset")
            log(f"0x{a:08X}{name}: written, bootloader-app is back")
        else:
            log(f"0x{a:08X}{name}: written")
    if todo:
        log(f"done in {time.monotonic() - t0:.1f} s")


def parse_num(s):
    return int(s, 0)


def run(dev, line):
    """One line of the interactive prompt."""
    w = line.split()
    try:
        if w[0] == "write" and len(w) == 2:
            return upload(dev.ser, w[1])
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
    except (Fail, ValueError, OSError) as e:
        return f"error: {e}"
    return command(dev.ser, line)


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("-p", "--port", help="serial port (default: find by USB ID)")
    ap.add_argument("--write", metavar="FILE", help="upload FILE into the app slot first")
    ap.add_argument("--flash", nargs=2, metavar=("FILE", "ADDR"),
                    help="program FILE at ADDR (64 KB blocks)")
    ap.add_argument("--unlock", action="store_true",
                    help="let --flash change boot blocks")
    ap.add_argument("--read", nargs=3, metavar=("ADDR", "LEN", "FILE"),
                    help="read LEN bytes at ADDR into FILE (64 KB blocks)")
    ap.add_argument("commands", nargs="*", help="commands to send")
    args = ap.parse_args()

    try:
        dev = Device(args.port)
        if not (args.write or args.flash or args.read or args.commands):
            print(f"connected to {dev.name} on {dev.port}; type 'help', Ctrl-D to quit")
            while True:
                try:
                    line = input("> ").strip()
                except EOFError:
                    print()
                    return 0
                if line:
                    print(run(dev, line))
        if args.write:
            reply = upload(dev.ser, args.write)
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
            print(command(dev.ser, cmd))
        return 0
    except (Fail, ValueError, OSError) as e:
        print(f"error: {e}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
