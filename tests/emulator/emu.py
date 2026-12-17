#!/usr/bin/env python3
"""Run the boot chain in Unicorn (Cortex-M4) and check each handoff.

  boot ROM -> bootloader-jmp (0x14000000) -> bootloader-main (BLMAIN_BASE)
           -> bootloader-app (BLAPP_BASE) --"boot"--> app slot (APP_SLOT_BASE)

and bootloader-jmp's SRAM build (0x10000000) in place of the first step.

(addresses from layout.mk)

LPC4330 pieces modelled:
  * SPIFI flash at 0x14000000 and its alias at 0x80000000
  * the 0x00000000 shadow window, showing what CREG->M4MEMMAP points at
    (the boot ROM leaves it at 0x14000000)
  * SRAM banks, SCB (VTOR, ICSR, CPACR) and NVIC as plain memory
For the boot chain we do not model the boot ROM (the core is started the way it would start it,
with SP and PC from the first two flash words), clocks, USB and flash
writing. So loader logic is checked with small probe images (probe.c,
handoff.c), and the real bootloader-app only up to its first instruction.
Separate block tests model SPIFI and stub USB bulk and ROM initialization.
"""
import re
import subprocess
import struct
import sys
import zlib
from pathlib import Path

from unicorn import (UC_ARCH_ARM, UC_HOOK_CODE,
                     UC_MODE_MCLASS, UC_MODE_THUMB, Uc, UcError)
from unicorn import arm_const as A

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / "build"
LAYOUT = {m[1]: int(m[2], 16) for m in re.finditer(
    r"^(\w+)\s*:?=\s*(0x[0-9A-Fa-f]+)", (ROOT / "firmware" / "layout.mk").read_text(), re.M)}
FLASH_SIZE = LAYOUT["SPIFI_SIZE"]
SPIFI, ALIAS, CREG, SCS = 0x14000000, 0x80000000, 0x40043000, 0xE000E000
BLMAIN, BLAPP, SLOT = LAYOUT["BLMAIN_BASE"], LAYOUT["BLAPP_BASE"], LAYOUT["APP_SLOT_BASE"]
OFF = {"blmain": BLMAIN - SPIFI, "blapp": BLAPP - SPIFI, "slot": SLOT - SPIFI}
SLOT_SIZE = BLOCK = 0x10000


def within(addr, base):
    """Is addr inside the 64 KB block at base?"""
    return base <= addr < base + BLOCK
M4MEMMAP, VTOR = 0x40043100, 0xE000ED08
MAGIC = 0xA990C0DE


def u32(uc, addr):
    return struct.unpack("<I", uc.mem_read(addr, 4))[0]


def run(bl, blmain, blapp, slot=None, stop_at=None, image=None, ram=None):
    """Boot from the given parts, or from a whole flash `image` if given.
    With `ram`, start that loader from local SRAM (0x10000000) instead of
    flash block 0, as if something had copied it there."""
    if image is not None:
        assert len(image) == FLASH_SIZE
        flash = bytearray(image)
        bl = image
    else:
        flash = bytearray(b"\xff" * FLASH_SIZE)
        for off, img in [(0, bl), (OFF["blmain"], blmain), (OFF["blapp"], blapp), (OFF["slot"], slot)]:
            if img is not None:
                flash[off : off + len(img)] = img

    # Reset handlers of the later images, as raw (possibly shadow) addresses.
    entries = {k: struct.unpack_from("<I", flash, OFF[k] + 4)[0] & ~1 for k in OFF}

    uc = Uc(UC_ARCH_ARM, UC_MODE_THUMB | UC_MODE_MCLASS)
    for base, size in [(SPIFI, FLASH_SIZE), (ALIAS, FLASH_SIZE), (0, FLASH_SIZE),
                       (0x10000000, 0x20000), (0x10080000, 0x12000),
                       (0x20000000, 0x10000), (SCS, 0x1000)]:
        uc.mem_map(base, size)
    uc.mem_write(SPIFI, bytes(flash))
    uc.mem_write(ALIAS, bytes(flash))
    uc.mem_write(0, bytes(flash))                     # shadow -> 0x14000000
    if ram is not None:
        uc.mem_write(0x10000000, bytes(ram))

    out = {"result": "timeout", "memmap_writes": [], "entered": {}}

    def read_memmap(uc, offset, size, _ud):
        assert CREG + offset == M4MEMMAP and size == 4
        writes = out["memmap_writes"]
        return writes[-1] if writes else SPIFI

    def write_memmap(uc, offset, size, value, _ud):
        assert CREG + offset == M4MEMMAP and size == 4
        assert SPIFI <= value < SPIFI + FLASH_SIZE, hex(value)
        out["memmap_writes"].append(value)
        off = value - SPIFI
        uc.mem_write(0, bytes(flash[off:]) + b"\xff" * off)

    def on_code(uc, addr, _size, _ud):
        for name, entry in entries.items():
            if addr == entry and name not in out["entered"]:
                out["entered"][name] = {
                    "msp": uc.reg_read(A.UC_ARM_REG_MSP),
                    "vtor": u32(uc, VTOR),
                    "lr": uc.reg_read(A.UC_ARM_REG_LR),
                    "control": uc.reg_read(A.UC_ARM_REG_CONTROL),
                    "primask": uc.reg_read(A.UC_ARM_REG_PRIMASK),
                }
                if name == stop_at:
                    out.update(result=f"{name} entered", at=addr)
                    uc.emu_stop()
                    return
        if uc.mem_read(addr, 2) == b"\x30\xbf":        # wfi: someone went to sleep
            magic, vtor, memmap = struct.unpack("<3I", uc.mem_read(0x10000000, 12))
            out.update(result="asleep", at=addr, magic=magic, vtor=vtor, memmap=memmap)
            uc.emu_stop()

    uc.mmio_map(CREG, 0x1000, read_memmap, None, write_memmap, None)
    uc.hook_add(UC_HOOK_CODE, on_code)

    sp, pc = struct.unpack_from("<2I", ram if ram is not None else bl, 0)
    uc.reg_write(A.UC_ARM_REG_SP, sp)
    try:
        uc.emu_start(pc | 1, 0, count=10000)
    except UcError as e:
        out.update(result=f"fault ({e})", at=uc.reg_read(A.UC_ARM_REG_PC))
    return out


class Flash:
    def __init__(self, active):
        self.active = active
        self.mapped = True
        self.remaining = 0
        self.erased = []
        self.configure()

    def configure(self, jedec=0xef4016, status=0, config=2, sr3=0, security=0, fault=None):
        self.jedec, self.status, self.config = jedec, status, config
        self.sr3, self.security, self.fault = sr3, security, fault
        self.locks = set()
        self.changes = []
        self.volatile = self.busy = False
        self.verified = self.pages = 0

    def read(self, cpu, reg, size, data):
        if reg == 0x1c:
            return int(self.mapped) | (2 if self.remaining else 0)
        if reg != 0x14:
            assert reg in (0, 12, 24)
            return 0
        assert not self.mapped and self.remaining >= size
        self.remaining -= size
        if self.op == 0x03:
            assert size == 4 and SPIFI + self.address == self.erased[-1] + self.verified
            self.verified += size
            self.address += size
            return u32(cpu, SPIFI + self.address - size)
        assert size == 1
        if self.op == 0x9f:
            return (self.jedec.to_bytes(3, "big") + b"\x4d")[3 - self.remaining]
        if self.op == 0x05:
            busy, self.busy = self.busy, False
            return self.status | int(busy)
        if self.op == 0x3d:
            return int(self.address in self.locks)
        if self.op == 0x15:
            return self.config if self.jedec == 0xc22016 else self.sr3
        if self.op == 0x35:
            return self.config
        assert self.op == 0x2b and self.jedec == 0xc22016
        return self.security

    def write(self, cpu, reg, size, value, data):
        assert cpu.reg_read(A.UC_ARM_REG_PRIMASK) == 1
        assert 0x10000000 <= cpu.reg_read(A.UC_ARM_REG_PC) < 0x10020000
        if reg == 0x1c:
            assert value == 16 and not self.remaining
            self.mapped = False
            return
        assert not self.mapped
        if reg == 0x14:
            assert self.remaining >= size
            self.remaining -= size
            self.buffer.extend(value.to_bytes(size, "little"))
            if not self.remaining:
                self.finish_data(cpu)
            return
        assert not self.remaining and size == 4
        if reg == 8:
            self.address = value
            return
        assert reg == 4
        self.op = value >> 24
        self.remaining = value & 0x3fff
        self.buffer = bytearray()
        addressed = self.op in (0x02, 0x03, 0xd8, 0x36, 0x39, 0x3d)
        assert (value >> 21) & 7 == (4 if addressed else 1)
        assert bool(value & 0x8000) == (self.op in (0x01, 0x02))
        assert not self.busy or self.op == 0x05
        if self.op == 0x06:
            if self.fault != "wel":
                self.status |= 2
        elif self.op == 0x04:
            self.status &= ~2
        elif self.op == 0x50:
            assert not self.status & 2
            self.volatile = True
        elif self.op == 0x30:
            assert self.jedec == 0x010215
            self.status &= ~0x60
        elif self.op in (0x36, 0x39):
            assert self.status & 2 and self.sr3 & 4
            self.changes.append((self.op, self.address))
            if self.op == 0x36:
                self.locks.add(self.address)
            elif self.fault != self.address:
                self.locks.discard(self.address)
            self.status &= ~2
        elif self.op == 0xd8:
            dest = SPIFI + self.address
            assert not self.address % BLOCK and self.address < FLASH_SIZE
            assert dest != self.active or self.fault == "self"
            assert not any(within(lock, self.address) for lock in self.locks)
            self.erased.append(dest)
            self.verified = 0
            cpu.mem_write(dest, b"\xff" * BLOCK)
            if self.fault == "dirty":
                cpu.mem_write(dest + BLOCK - 1, b"\x00")
            self.complete("erase")
        else:
            assert self.remaining

    def finish_data(self, cpu):
        if self.op == 0x01:
            winbond = self.jedec >> 16 == 0xef
            assert self.volatile == winbond and bool(self.status & 2) != winbond
            assert self.buffer[1:] == (b"" if self.jedec == 0x010215 else bytes([self.config]))
            mask = 0x3c if self.jedec == 0xc22016 else 0x1c
            assert self.buffer[0] & ~mask == self.status & ~(mask | 2)
            self.changes.append(self.buffer[0])
            if self.fault != "wp" and not (self.fault == "restore" and len(self.changes) > 1):
                self.status = self.buffer[0]
            self.volatile = False
            self.busy = not winbond
        else:
            assert self.op == 0x02 and len(self.buffer) == 256 and not self.address % 256
            assert self.verified == BLOCK and within(SPIFI + self.address, self.erased[-1])
            self.pages += 1
            if self.fault != "corrupt" and not (self.fault == "self" and self.pages == 1):
                cpu.mem_write(SPIFI + self.address, bytes(self.buffer))
            self.complete("program")

    def complete(self, operation):
        assert self.status & 2
        self.status &= ~2
        self.busy = True
        if self.jedec == 0xc22016:
            flag = 0x40 if operation == "erase" else 0x20
            self.security &= ~flag
            if self.fault == operation:
                self.security |= flag
        elif self.jedec == 0x010215 and self.fault == operation:
            self.status |= 0x20 if operation == "erase" else 0x40


def data_frame(payload):
    return f"data {len(payload)} {zlib.crc32(payload):08x}\r\n".encode() + payload


def check_codec(cpu, command, send, check):
    def identity_cipher(cpu, address, size, operation):
        if operation == 0x10400693:
            output = cpu.reg_read(A.UC_ARM_REG_R0)
            source = cpu.reg_read(A.UC_ARM_REG_R1)
            length = cpu.reg_read(A.UC_ARM_REG_R2) * 16
            cpu.mem_write(output, bytes(cpu.mem_read(source, length)))
        cpu.reg_write(A.UC_ARM_REG_R0, 0)
        cpu.reg_write(A.UC_ARM_REG_PC, cpu.reg_read(A.UC_ARM_REG_LR))

    cpu.mem_map(0x40045000, 0x1000)
    cpu.mem_map(0x40080000, 0x1000)
    cpu.mem_write(0x40045030, struct.pack("<I", 0x40000000))
    cpu.mem_write(0x10400100, struct.pack("<3I", 0x12345678, 0, 0x10400400))
    cpu.mem_write(0x10400120, struct.pack("<I", 0x87654321))
    operations = [0x10400531, 0x1040054f, 0x104005a1, 0x104005b1, 0, 0, 0x1040066f, 0x10400637, 0x10400693]
    cpu.mem_write(0x10400400, struct.pack("<9I", *operations))
    for operation in filter(None, operations):
        cpu.hook_add(UC_HOOK_CODE, identity_cipher, operation, begin=operation - 1, end=operation - 1)

    backup = SPIFI + FLASH_SIZE - BLOCK
    for addr, marker in [(SPIFI, 1), (backup, 2)]:
        header = struct.pack("<4I", 0x10025, marker, 0, 0)
        payload = struct.pack("<3I", 0, 0, marker).ljust(512, b"\0")
        cpu.mem_write(addr, header + payload)
    assert command("dump-main-bootloader") == data_frame(bytes(cpu.mem_read(SPIFI + 16, 512)))
    assert command("dump-bootloader") == data_frame(bytes(cpu.mem_read(backup + 16, 512)))
    cpu.mem_write(SPIFI + 24, b"\x03")
    check("app-11 bootloader reads with mocked ROM cipher",
          command("dump-main-bootloader") == b"error: image validation 0x00000204\r\n",
          "distinct main and backup payloads; invalid main tag rejected")

    firmware = bytes(range(256)) * 446
    cpu.mem_write(0x14030000, struct.pack("<4I", 223 << 16 | 0x25, 0, 0, 0) + firmware)
    cpu.mem_write(0x14030000 + 0x1c000 - 64, struct.pack("<4sI", b"CODE", len(firmware) + 16))
    check("app-11 maximum firmware dump CRC", command("dump-firmware") == data_frame(firmware),
          "223 sectors in a single checked frame")
    for variant, length in [(1, 128), (2, 64)]:
        pages = bytes(range(length))
        cpu.mem_write(0x141c0000, pages)
        processed = bytearray(pages)
        for offset in range(24, length, 64):
            processed[offset:offset + 4] = struct.pack("<I", 76 if variant == 1 else 0)
        assert command(f"dump-settings {variant}") == data_frame(pages + processed)
    for name, arg, length in [("settings", 1, 128), ("settings", 2, 64), ("firmware", 513, 513),
                              ("bootloader", 1, 1), ("update", 512, 512)]:
        request = f"encode-{name} {arg}"
        data = bytes([0x53]) * length
        ready = f"ready {length}\r\n".encode()
        for suffix in ("", " 0000000", " 0x123456", " 0000000g", " 00000000 extra"):
            assert command(request + suffix).startswith(b"error:")
        assert command(request + " 00000000") == ready
        assert send(data, "codec_poll") == b"error: upload CRC mismatch\r\n"
        assert command(f"{request} {zlib.crc32(data):08x}") == ready
        response = send(data, "codec_poll")
        size = length if name == "settings" else 16 + ((length + 511) & ~511)
        assert response == data_frame(response[-size:]) and len(response) > size
    check("app-11 codec integrity", True, "both settings layouts and all encoders; bad input rejected")


def check_flash(binary, symbols, check, active):
    flash = Flash(active)
    cpu = Uc(UC_ARCH_ARM, UC_MODE_THUMB | UC_MODE_MCLASS)
    cpu.mem_map(SPIFI, FLASH_SIZE)
    cpu.mem_write(active, binary)
    cpu.mem_map(0x10000000, 0x20000)
    cpu.mem_map(0x10080000, 0x12000)
    cpu.mem_map(0x10400000, 0x10000)
    cpu.mmio_map(0x40003000, 0x1000, flash.read, None, flash.write, None)
    cpu.mem_write(symbols["_sdata"], bytes(cpu.mem_read(symbols["_sidata"], symbols["_edata"] - symbols["_sdata"])))
    cpu.reg_write(A.UC_ARM_REG_MSP, 0x10020000)
    cpu.mem_write(0x10400118, struct.pack("<I", 0x10400200))
    cpu.mem_write(0x10400200, struct.pack("<5I", *range(0x10400301, 0x1040030b, 2)))
    stage_name = "bootloader-app" if active == BLAPP else "app-11"
    product = 0x4101 if active == BLAPP else 0x4111
    descriptor = cpu.mem_read(symbols["desc_device"], 18)
    assert descriptor[2:7] == bytes.fromhex("10 02 00 00 00")
    assert struct.unpack_from("<HH", descriptor, 8) == (0xcafe, product)
    assert not any(symbol.startswith("tud_cdc") for symbol in symbols)
    for speed, packet in (("fs", 64), ("hs", 512)):
        config = cpu.mem_read(symbols[f"desc_{speed}_configuration"], 32)
        assert config[2:5] == bytes([32, 0, 1])
        assert config[9:15] == bytes([9, 4, 0, 0, 2, 0xff])
        for offset, endpoint in ((18, 0x01), (25, 0x81)):
            assert struct.unpack_from("<BBBBH", config, offset) == (7, 5, endpoint, 2, packet)
    bos = cpu.mem_read(symbols["bos"], 33)
    assert bos[:5] == bytes([5, 15, 33, 0, 1]) and bos[-4:] == bytes([162, 0, 1, 0])
    os_set = cpu.mem_read(symbols["ms_os"], 162)
    assert struct.unpack_from("<HHIHHH", os_set) == (10, 0, 0x06030000, 162, 20, 3)
    assert os_set[14:22] == b"WINUSB\0\0"
    assert struct.unpack_from("<HHHH", os_set, 30) == (132, 4, 7, 42)
    assert os_set[38:80].decode("utf-16le") == "DeviceInterfaceGUIDs\0"
    assert os_set[80:82] == bytes([80, 0]) and os_set[-4:] == bytes(4)
    check(f"{stage_name} USB descriptors", True, f"cafe:{product:04x}, vendor bulk FS/HS, WinUSB")

    incoming, outgoing = bytearray(), bytearray()
    erased = flash.erased
    now = 0
    connected = True
    tx_space = 1024
    draining = True

    def stub(cpu, address, size, name):
        nonlocal now, tx_space
        first, second, third = [cpu.reg_read(reg) for reg in (A.UC_ARM_REG_R0, A.UC_ARM_REG_R1, A.UC_ARM_REG_R2)]
        result = 0
        if name == "tud_vendor_n_read":
            assert 0 < third <= 512
            result = min(len(incoming), third)
            if result:
                cpu.mem_write(second, bytes(incoming[:result]))
                del incoming[:result]
        elif name == "millis":
            result = now
        elif name == "tud_vendor_n_mounted":
            result = int(connected)
        elif name == "tud_task_ext":
            now += 1000
            if draining and now % 2000 == 0:
                tx_space = 512
        elif name == "tud_control_xfer":
            assert cpu.reg_read(A.UC_ARM_REG_R3) == 8
            cpu.mem_write(third, b"12345678")
            result = 1
        elif name == "tud_vendor_n_write":
            assert 0 < third <= 1024
            result = min(tx_space, third)
            if result:
                outgoing.extend(cpu.mem_read(second, result))
                tx_space -= result
        elif name == "tud_vendor_n_write_clear":
            outgoing.clear()
            tx_space = 1024
        elif name == "tud_vendor_n_read_flush":
            incoming.clear()
        elif name in ("init", "memory"):
            assert cpu.reg_read(A.UC_ARM_REG_PRIMASK) == 1
            assert 0x10000000 <= cpu.reg_read(A.UC_ARM_REG_LR) < 0x10020000
            assert not flash.remaining and not flash.busy
            flash.mapped = name == "memory"
            if name == "init":
                cpu.mem_write(first, struct.pack("<4I", ALIAS, 0x40003000, FLASH_SIZE, FLASH_SIZE)
                              + flash.jedec.to_bytes(3, "big"))
        cpu.reg_write(A.UC_ARM_REG_R0, result)
        cpu.reg_write(A.UC_ARM_REG_PC, cpu.reg_read(A.UC_ARM_REG_LR))

    hooks = {name: symbols[name] for name in ("tud_task_ext", "millis",
                                               "tud_vendor_n_read", "tud_control_xfer",
                                               "tud_vendor_n_mounted", "tud_vendor_n_write",
                                               "tud_vendor_n_read_flush", "tud_vendor_n_write_clear",
                                               "tud_vendor_n_write_flush")}
    hooks.update(init=0x10400300, memory=0x10400308)
    for name, address in hooks.items():
        cpu.hook_add(UC_HOOK_CODE, stub, name, begin=address, end=address)

    def call(name, *args):
        for index, value in enumerate(args):
            cpu.reg_write(A.UC_ARM_REG_R0 + index, value)
        cpu.reg_write(A.UC_ARM_REG_LR, 0x1001f001)
        cpu.emu_start(symbols[name] | 1, 0x1001f000, count=20000000)
        assert cpu.reg_read(A.UC_ARM_REG_PC) == 0x1001f000
        assert flash.mapped and not cpu.reg_read(A.UC_ARM_REG_PRIMASK)
        return cpu.reg_read(A.UC_ARM_REG_R0)

    def command(line):
        outgoing.clear()
        cpu.mem_write(0x1001e000, line.encode() + b"\0")
        cpu.reg_write(A.UC_ARM_REG_R0, 0x1001e000)
        call("handle")
        return bytes(outgoing)

    def send(payload, poll="slot_poll"):
        incoming.extend(payload)
        outgoing.clear()
        while incoming:
            before = len(incoming)
            call(poll)
            assert len(incoming) < before
        return bytes(outgoing)

    def new_session():
        request = 0x1001e100
        cpu.mem_write(request, struct.pack("<BBHHH", 0x41, 2, 0, 0, 8))
        incoming.extend(b"old payload")
        for stage in (1, 2, 3):
            assert call("tud_vendor_control_xfer_cb", 0, stage, request)
        assert not incoming and outgoing == b"12345678"
        call("usb_poll_lines", symbols["handle"] | 1)

    call("usb_write", active, BLOCK)
    assert outgoing == cpu.mem_read(active, BLOCK)
    draining = False
    start = now
    call("usb_write", active, BLOCK)
    assert now - start == 5000 and not outgoing and not call("usb_connected")
    draining = True
    new_session()
    incoming.extend(b"ping\n")
    call("usb_poll_lines", symbols["handle"] | 1)
    check(f"{stage_name} USB backpressure", outgoing == b"12345678pong\r\n",
          "64 KiB with partial writes, 5 s stall, session recovery")
    product_name = "LPC4330 bootloader" if active == BLAPP else "LPC4330 app"
    for index, expected in ((descriptor[14], "yrambler2001"),
                            (descriptor[15], product_name + " by yrambler2001")):
        pointer = call("tud_descriptor_string_cb", index, 0x0409)
        length, kind = cpu.mem_read(pointer, 2)
        assert kind == 3 and cpu.mem_read(pointer + 2, length - 2).decode("utf-16le") == expected
    version = command("version")
    assert version.startswith(f"{stage_name} ".encode())
    assert version.endswith(f", running at 0x{active:08x}, by yrambler2001\r\n".encode())
    check(f"{stage_name} author credit", b"\0Author: yrambler2001\0" in binary, version.decode().strip())
    assert command("unlock").startswith(b"ok:")
    new_session()
    assert command(f"program {BLAPP:x} 0").startswith(b"error: boot")
    assert command(f"program {SLOT:x} 0") == b"ready\r\n"
    new_session()
    assert not u32(cpu, symbols["rx" if active == BLAPP else "upload"])
    if active != BLAPP:
        assert command("encode-update 16 00000000") == b"ready 16\r\n"
        new_session()
        assert not call("codec_poll")
    check(f"{stage_name} new USB session", not erased, "clears stale bytes, unlock and pending uploads")

    if active == BLAPP:
        block = bytes(cpu.mem_read(active, BLOCK))
        check("bootloader-app raw read CRC", command(f"read {active:x}") ==
              f"data {BLOCK} {zlib.crc32(block):08x}\r\n".encode() + block, "64 KiB including padding")
        assert command(f"program {active:x} 0").startswith(b"error: boot")
        assert b"00ef4016" in command("flashinfo").lower()
        assert not flash.changes
        check_protection(flash, cpu, call, check, "bootloader-app")
        flash.configure(status=0x1c, fault="self")
        cpu.mem_write(0x10080000, binary.ljust(BLOCK, b"\xff"))
        cpu.reg_write(A.UC_ARM_REG_R0, 0x10080000)
        cpu.reg_write(A.UC_ARM_REG_R1, 0x10018f00)
        cpu.emu_start(symbols["flash_write_self_and_reset"] | 1, symbols["ram_reset"], count=40000000)
        check("bootloader-app self-write retries from RAM",
              cpu.reg_read(A.UC_ARM_REG_PC) == symbols["ram_reset"] and flash.mapped
              and cpu.reg_read(A.UC_ARM_REG_PRIMASK) == 1 and flash.status == 0x1c
              and erased.count(BLAPP) == 2 and cpu.mem_read(BLAPP, BLOCK) == binary.ljust(BLOCK, b"\xff"),
              "first page corrupted; second attempt verified before reset")
        return

    assert command("flash-map") == f"active {active:08x} boot {SPIFI:08x} {BLMAIN:08x} {BLAPP:08x}\r\n".encode()
    check_codec(cpu, command, send, check)
    for invalid in ("1", "400000", "14400000", "ffffffff", "100000000", "80000000", "-1", "0x", "0 extra"):
        assert command(f"read {invalid}").startswith(b"error:")
        assert command(f"program {invalid} 0").startswith(b"error:")
    for addr in (SPIFI, BLMAIN, BLAPP):
        assert command(f"program {addr:x} 0").startswith(b"error: boot")
        command("unlock")
        command("ping")
        assert command(f"program {addr - SPIFI:x} 0").startswith(b"error: boot")
    command("unlock")
    now += 5000
    assert command("program 0 0").startswith(b"error: boot")
    for addr in (active, active - SPIFI):
        command("unlock")
        assert command(f"program 0x{addr:x} 0").startswith(b"error: app-11")
    check("app-11 flash range, boot locks and self protection", not erased, "no erases")

    payload = bytes(range(256)) * 256
    crc = f"{zlib.crc32(payload):08x}"
    assert command("program 10000 0") == b"ready\r\n"
    assert send(payload) == b"error: upload CRC mismatch\r\n"
    assert command("program 10000 0") == b"ready\r\n"
    send(payload[:127])
    now += 5000
    call("slot_poll")
    assert b"timeout" in outgoing
    assert command("program 10000 0") == b"ready\r\n"
    connected = False
    call("slot_poll")
    connected = True
    check("app-11 incomplete and bad uploads", not erased and command("ping") == b"pong\r\n", "no erases")

    for target in (BLMAIN, SLOT):
        image = struct.pack("<III", 0x10020000, target + 9, 0)
        assert command(f"write {len(image)} {zlib.crc32(image):08x}") == b"ready\r\n"
        if target == SLOT:
            assert send(image).startswith(b"ok: wrote")
            assert cpu.mem_read(SLOT, BLOCK) == image.ljust(BLOCK, b"\xff")
        else:
            assert send(image).startswith(b"error: not an image") and not erased

    for addr in (SPIFI, BLMAIN, BLAPP, SPIFI + FLASH_SIZE - BLOCK):
        if addr in (SPIFI, BLMAIN, BLAPP):
            assert command("unlock").startswith(b"ok:")
        assert command(f"program 0x{addr - SPIFI:x} {crc}") == b"ready\r\n"
        assert send(payload) == f"ok: wrote 65536 bytes at 0x{addr:08x}, crc {crc}\r\n".encode()
        assert erased[-1] == addr
        assert command(f"read {addr:x}") == f"data 65536 {crc}\r\n".encode() + payload
        assert command(f"crc {addr - SPIFI:x}") == f"crc {crc}\r\n".encode()
    flash.fault = "corrupt"
    assert command(f"program 10000 {crc}") == b"ready\r\n"
    assert send(payload).startswith(b"error: read-back verify")
    check("app-11 flash round trip with mocked ROM and USB bulk",
          command(f"read {active:x}").endswith(bytes(cpu.mem_read(active, BLOCK)))
          and bytes(cpu.mem_read(active, len(binary))) == binary and command("ping") == b"pong\r\n",
          "first, last, boot and active blocks; failed verification")
    flash.configure(0x010215, 0x1c, 1)
    assert command(f"program 10000 {crc}") == b"ready\r\n"
    assert send(payload).startswith(b"error: flash protection frozen")
    check_protection(flash, cpu, call, check, "app-11")


def check_protection(flash, cpu, call, check, name):
    source, rc = 0x10080000, 0x10018f00
    payload = bytes(range(256)) + b"\xff" * (BLOCK - 256)
    cpu.mem_write(source, payload)

    def write(offset=BLOCK, error=None):
        pointer = call("flash_write_block", SPIFI + offset, source, rc)
        message = bytes(cpu.mem_read(pointer, 100)).split(b"\0")[0] if pointer else None
        assert u32(cpu, rc) == 0 and not flash.status & 2
        if error:
            assert message and error in message, (error, message)
        else:
            assert not message, message
            assert flash.pages == 1 and cpu.mem_read(SPIFI + offset, BLOCK) == payload

    for jedec, status, config, changes in (
            (0xef4016, 0xfc, 0x3a, [0xe0, 0xfc]),
            (0xef7016, 0, 0x42, [0x1c, 0]),
            (0xef4016, 0x64, 0x42, [0x7c, 0x64]),
            (0xef4016, 0x28, 0x42, []),
            (0xef4016, 0x04, 0x03, []),
            (0xc22016, 0xfc, 0x49, [0xc0, 0xfc]),
            (0xc22016, 0x44, 0x41, []),
            (0x010215, 0xfc, 0x2e, [0x80, 0x9c])):
        flash.configure(jedec, status, config, security=0x60)
        write()
        assert flash.changes == changes and flash.status == (changes[-1] if changes else status)
    for offset in (0, BLOCK, FLASH_SIZE - BLOCK):
        flash.configure(sr3=4)
        locked = {offset} if offset == BLOCK else {offset, offset + 0xf000}
        flash.locks = locked | {2 * BLOCK}
        write(offset)
        assert flash.locks == locked | {2 * BLOCK}
        assert flash.changes == [(op, addr) for op in (0x39, 0x36) for addr in sorted(locked)]
    check(name + " flash protection round trip", True, "BP, CMP, WPS, QE, configuration")

    before = len(flash.erased)
    for options, error in (
            (dict(jedec=0x123456), b"JEDEC"),
            (dict(jedec=0x010215, status=0x1c, config=1), b"frozen"),
            (dict(jedec=0xc22016, status=0xbc, fault="wp"), b"protected"),
            (dict(jedec=0xc22016, status=0xbc, config=0xff), b"configuration"),
            (dict(status=0x1c, config=3), b"protected"),
            (dict(config=0x82), b"suspended"),
            (dict(jedec=0xc22016, security=8), b"suspended"),
            (dict(fault="wel"), b"write enable")):
        flash.configure(**options)
        write(error=error)
    flash.configure(sr3=4, fault=0xf000)
    flash.locks = {0, 0xf000}
    write(0, b"protected")
    assert flash.locks == {0, 0xf000}
    if flash.active == BLAPP:
        flash.configure(status=0x1c, fault="wp")
        assert call("flash_check_self_write", rc)
        flash.configure(status=0x1c)
        assert not call("flash_check_self_write", rc)
        assert flash.status == 0x1c and flash.changes == [0, 0x1c]
    check(name + " refused writes", len(flash.erased) == before, "no erase on failed preflight")

    for jedec in (0x010215, 0xc22016):
        for fault, error in (("dirty", b"erase verify"), ("erase", b"erase failed"),
                             ("program", b"page program"), ("restore", b"restore failed")):
            flash.configure(jedec, 0x1c, fault=fault)
            write(error=error)
            assert flash.pages == int(fault in ("program", "restore"))
            assert flash.status == (0 if fault == "restore" else 0x1c)
    check(name + " flash error handling", True, "erase verification, error flags and relocking")


def main():
    rd = lambda p: (BUILD / p).read_bytes()
    bl, blm = rd("bl-14000000.bin"), rd("blmain.bin")
    bl_ram = rd("bl-10000000.bin")
    blapp, app1 = rd("bootloader-app.bin"), rd("app-1.bin")
    probe = {k: rd(f"tests/probe_{k}.bin") for k in ("blapp", "shadow", "wrong", "slot")}
    handoff = rd("tests/handoff.bin")
    probe_sp = struct.unpack_from("<I", probe["blapp"], 0)[0]
    failures = 0

    def check(label, ok, detail):
        nonlocal failures
        failures += not ok
        print(f"[{'PASS' if ok else 'FAIL'}] {label:46s} {detail}")

    def reset_like(e, sp):   # what a real reset would leave
        return (e.get("msp") == sp and e.get("lr") == 0xFFFFFFFF
                and e.get("control") == 0 and e.get("primask") == 0)

    # 1. Normal chain, probe standing in for bootloader-app.
    r = run(bl, blm, probe["blapp"])
    m, a = r["entered"].get("blmain", {}), r["entered"].get("blapp", {})
    check("jmp -> main -> bootloader-app slot",
          r["result"] == "asleep" and within(r["at"], BLAPP) and m.get("vtor") == 0
          and reset_like(a, probe_sp) and a.get("vtor") == BLAPP
          and r["magic"] == MAGIC and r["memmap"] == SPIFI and not r["memmap_writes"],
          f"entered with MSP=0x{a.get('msp', 0):08X} VTOR=0x{a.get('vtor', 0):08X} "
          f"LR=0x{a.get('lr', 0):08X}; wfi @0x{r.get('at', 0):08X}")

    # 2. Image linked for the 0x0 shadow: bootloader-main re-points M4MEMMAP.
    r = run(bl, blm, probe["shadow"])
    a = r["entered"].get("blapp", {})
    check("image linked for 0x0 -> shadow remap",
          r["result"] == "asleep" and r["at"] < SLOT_SIZE      # running via shadow
          and r["memmap_writes"] == [BLAPP] and reset_like(a, probe_sp) and a.get("vtor") == 0
          and r["magic"] == MAGIC and r["memmap"] == BLAPP and r["vtor"] == 0,
          f"M4MEMMAP<-{[hex(v) for v in r['memmap_writes']]}, wfi @0x{r.get('at', 0):08X}, "
          f"VTOR={a.get('vtor')}, PRIMASK={a.get('primask')}")

    # 3. Wrongly linked image: refused.
    r = run(bl, blm, probe["wrong"])
    check("image linked for 0x14000000 -> refused",
          r["result"] == "asleep" and within(r["at"], BLMAIN) and "blapp" not in r["entered"],
          f"parked in bootloader-main @0x{r.get('at', 0):08X}")

    # 4. bootloader-app erased, valid image in the app slot: still never booted
    #    by bootloader-main (only bootloader-app's "boot" starts it).
    r = run(bl, blm, None, slot=probe["slot"])
    check("bootloader-app erased -> app slot NOT booted",
          r["result"] == "asleep" and within(r["at"], BLMAIN) and "slot" not in r["entered"],
          f"parked in bootloader-main @0x{r.get('at', 0):08X}")

    # 5. No bootloader-main: stage 1 branches to 0xFFFFFFFE and faults (on
    #    hardware: HardFault -> bootloader-jmp's Fault_Handler loop).
    r = run(bl, None, probe["blapp"])
    check("bootloader-main erased -> stage 1 faults",
          r["result"].startswith("fault") and r["at"] & ~1 == 0xFFFFFFFE,
          f"{r['result']} @0x{r.get('at', 0):08X}")

    # 6. Real bootloader-app reached with reset-like state (its clock/USB
    #    set-up needs hardware, so stop at its first instruction).
    blapp_sp, blapp_reset = struct.unpack_from("<2I", blapp, 0)
    r = run(bl, blm, blapp, stop_at="blapp")
    a = r["entered"].get("blapp", {})
    check("chain -> real bootloader-app entry",
          r["result"] == "blapp entered" and r["at"] == blapp_reset & ~1
          and reset_like(a, blapp_sp) and a.get("vtor") == BLAPP,
          f"Reset_Handler @0x{r.get('at', 0):08X} MSP=0x{a.get('msp', 0):08X} "
          f"VTOR=0x{a.get('vtor', 0):08X}")

    # 7. "boot": start_image(APP_SLOT_BASE) from BLAPP_BASE (handoff.c), probe
    #    in the app slot.
    r = run(bl, blm, handoff, slot=probe["slot"])
    s = r["entered"].get("slot", {})
    check(f"start_image from 0x{BLAPP:08X} -> app slot",
          r["result"] == "asleep" and within(r["at"], SLOT)
          and reset_like(s, probe_sp) and s.get("vtor") == SLOT and r["magic"] == MAGIC
          and not r["memmap_writes"],
          f"slot entered with MSP=0x{s.get('msp', 0):08X} VTOR=0x{s.get('vtor', 0):08X}; "
          f"wfi @0x{r.get('at', 0):08X}")

    # 8. "boot" with an empty app slot: start_image returns, nothing jumps.
    r = run(bl, blm, handoff, slot=None)
    check("start_image with empty app slot -> refused",
          r["result"] == "asleep" and within(r["at"], BLAPP) and "slot" not in r["entered"],
          f"stays in caller @0x{r.get('at', 0):08X}")

    # 9. Both app binaries pass the vector checks used by boot and boot2.
    for name, image, base in (("app-1", app1, SLOT),
                              ("app-2", rd("app-2.bin"), LAYOUT["APP2_BASE"])):
        sp, pc = struct.unpack_from("<2I", image, 0)
        sp_ok = sp % 4 == 0 and 0x10000000 < sp <= 0x10020000
        pc_ok = pc & 1 and base <= (pc & ~1) < base + SLOT_SIZE
        check(f"{name}.bin is bootable from 0x{base:08X}",
              sp_ok and pc_ok and len(image) <= SLOT_SIZE,
              f"SP=0x{sp:08X} reset=0x{pc:08X} size={len(image)}")

    # 10. The 4 MB image from `make` boots to the real bootloader-app, and its
    #     app slot is empty.
    image = rd("flash-4mb.bin")
    r = run(None, None, None, stop_at="blapp", image=image)
    a = r["entered"].get("blapp", {})
    check("flash-4mb.bin boots to bootloader-app",
          r["result"] == "blapp entered" and r["at"] == blapp_reset & ~1
          and reset_like(a, blapp_sp) and a.get("vtor") == BLAPP
          and all(image[off : off + SLOT_SIZE] == b"\xff" * SLOT_SIZE
                  for off in (OFF["slot"], LAYOUT["APP2_BASE"] - SPIFI)),
          f"Reset_Handler @0x{r.get('at', 0):08X}, both app slots erased")

    # 11. bootloader-jmp's SRAM build, started at 0x10000000 with flash block 0
    #     erased, reaches bootloader-app the same way.
    r = run(None, blm, blapp, stop_at="blapp", ram=bl_ram)
    m, a = r["entered"].get("blmain", {}), r["entered"].get("blapp", {})
    check("bl-10000000 from SRAM -> bootloader-app entry",
          r["result"] == "blapp entered" and r["at"] == blapp_reset & ~1
          and m.get("vtor") == 0 and reset_like(a, blapp_sp) and a.get("vtor") == BLAPP,
          f"bootloader-main entered from SRAM, Reset_Handler @0x{r.get('at', 0):08X}")

    # 12. Both stage-1 builds are the same code: only the vector table differs,
    #     by the link address, and both checksums hold.
    delta = 0x14000000 - 0x10000000
    v14, v10 = struct.unpack_from("<8I", bl), struct.unpack_from("<8I", bl_ram)
    check("bl-14000000 / bl-10000000 are the same code",
          len(bl) == len(bl_ram) and bl[0x20:] == bl_ram[0x20:]
          and v14[0] == v10[0] and all(a - b == delta for a, b in zip(v14[1:7], v10[1:7]))
          and sum(v14) & 0xFFFFFFFF == 0 and sum(v10) & 0xFFFFFFFF == 0,
          f"{len(bl)} bytes each, code from 0x20 identical")

    app11 = rd("app.bin")
    def symbols_for(stage):
        symbols = subprocess.check_output(["arm-none-eabi-nm", str(BUILD / f"{stage}.elf")], text=True)
        return {name: int(address, 16) for address, _, name in
                (line.split() for line in symbols.splitlines() if len(line.split()) == 3)}

    addresses = symbols_for("app")
    uc = Uc(UC_ARCH_ARM, UC_MODE_THUMB | UC_MODE_MCLASS)
    uc.mem_map(LAYOUT["APP11_BASE"], BLOCK)
    uc.mem_write(LAYOUT["APP11_BASE"], app11)
    uc.mem_map(0x10000000, 0x20000)
    uc.mem_map(0x10080000, 0x12000)
    uc.reg_write(A.UC_ARM_REG_MSP, 0x10020000)
    entered = {}

    def loader_entry(uc, address, size, user_data):
        if address == addresses["app1_legacy_main"]:
            entered["msp"] = uc.reg_read(A.UC_ARM_REG_MSP)
            uc.emu_stop()

    uc.hook_add(UC_HOOK_CODE, loader_entry)
    uc.emu_start(addresses["boot_firmware"] | 1, 0, count=20)
    check("app-11 firmware handoff uses alternate SRAM stack",
          entered.get("msp") == 0x10092000,
          f"loader MSP=0x{entered.get('msp', 0):08X}")
    check_flash(app11, addresses, check, LAYOUT["APP11_BASE"])
    check_flash(blapp, symbols_for("bootloader-app"), check, BLAPP)

    print("all passed" if not failures else f"{failures} FAILED")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
