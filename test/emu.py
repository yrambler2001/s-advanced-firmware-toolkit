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
Not modelled: the boot ROM (the core is started the way it would start it,
with SP and PC from the first two flash words), clocks, USB and flash
writing. So loader logic is checked with small probe images (probe.c,
handoff.c), and the real bootloader-app only up to its first instruction.
"""
import re
import subprocess
import struct
import sys
from pathlib import Path

from unicorn import (UC_ARCH_ARM, UC_HOOK_CODE, UC_HOOK_MEM_WRITE,
                     UC_MODE_MCLASS, UC_MODE_THUMB, Uc, UcError)
from unicorn import arm_const as A

ROOT = Path(__file__).resolve().parent.parent
LAYOUT = {m[1]: int(m[2], 16) for m in re.finditer(
    r"^(\w+)\s*:?=\s*(0x[0-9A-Fa-f]+)", (ROOT / "layout.mk").read_text(), re.M)}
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
                       (0x20000000, 0x10000), (CREG, 0x1000), (SCS, 0x1000)]:
        uc.mem_map(base, size)
    uc.mem_write(SPIFI, bytes(flash))
    uc.mem_write(ALIAS, bytes(flash))
    uc.mem_write(0, bytes(flash))                     # shadow -> 0x14000000
    uc.mem_write(M4MEMMAP, struct.pack("<I", SPIFI))
    if ram is not None:
        uc.mem_write(0x10000000, bytes(ram))

    out = {"result": "timeout", "memmap_writes": [], "entered": {}}

    def on_memmap(uc, _access, _addr, _size, value, _ud):
        out["memmap_writes"].append(value)            # emulate the remap
        assert SPIFI <= value < SPIFI + FLASH_SIZE, hex(value)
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

    uc.hook_add(UC_HOOK_MEM_WRITE, on_memmap, begin=M4MEMMAP, end=M4MEMMAP + 3)
    uc.hook_add(UC_HOOK_CODE, on_code)

    sp, pc = struct.unpack_from("<2I", ram if ram is not None else bl, 0)
    uc.reg_write(A.UC_ARM_REG_SP, sp)
    try:
        uc.emu_start(pc | 1, 0, count=10000)
    except UcError as e:
        out.update(result=f"fault ({e})", at=uc.reg_read(A.UC_ARM_REG_PC))
    return out


def main():
    rd = lambda p: (ROOT / p).read_bytes()
    bl, blm = rd("bootloader-jmp/bl-14000000.bin"), rd("bootloader-main/blmain.bin")
    bl_ram = rd("bootloader-jmp/bl-10000000.bin")
    blapp, app1 = rd("bootloader-app/bootloader-app.bin"), rd("app-1/app-1.bin")
    probe = {k: rd(f"test/probe_{k}.bin") for k in ("blapp", "shadow", "wrong", "slot")}
    handoff = rd("test/handoff.bin")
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
          and r["magic"] == MAGIC,
          f"M4MEMMAP<-{[hex(v) for v in r['memmap_writes']]}, wfi @0x{r.get('at', 0):08X}")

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
                              ("app-2", rd("app-2/app-2.bin"), LAYOUT["APP2_BASE"])):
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

    app11 = rd("app-11/app-11.bin")
    symbols = subprocess.check_output(["arm-none-eabi-nm", str(ROOT / "app-11/app-11.elf")], text=True)
    addresses = {name: int(address, 16) for address, _, name in
                 (line.split() for line in symbols.splitlines() if len(line.split()) == 3)}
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

    print("all passed" if not failures else f"{failures} FAILED")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
