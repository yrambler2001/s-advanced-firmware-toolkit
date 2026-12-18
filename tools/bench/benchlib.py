"""Shared helpers for the HT-201 (custom sensor firmware 3.10.1.25) frame-rate bench.

forms.json holds the table forms and the probe addresses; this module loads it,
opens the J-Link through pylink without halting the core, and gives the byte
sites every form touches so a running image can be identified.
"""
from __future__ import annotations

import json
import os
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
FORMS_PATH = HERE / "forms.json"  # the HT-201 (3.10.1.25) profile


def profile_path() -> Path:
    """forms.json (HT-201), or profile-<BENCH_PROFILE>.json for another build."""
    name = os.environ.get("BENCH_PROFILE", "")
    return HERE / f"profile-{name}.json" if name else FORMS_PATH

DHCSR = 0xE000EDF0
S_HALT = 1 << 17

SEEK_VID = 0x289D
PRO_PID = 0x0011


def load_forms(path: Path | None = None) -> dict:
    with open(path or profile_path()) as f:
        return json.load(f)


def hexint(v) -> int:
    return int(v, 16) if isinstance(v, str) else int(v)


def form_sites(forms: dict) -> dict[int, dict[str, int]]:
    """Every image offset any form edits -> {form name: byte at that offset}.

    Stock's byte is each edit's `before`; all forms are edits against stock, so a
    form leaves the offsets it does not edit at stock.
    """
    stock: dict[int, int] = {}
    edited: dict[str, dict[int, int]] = {}
    for name, form in forms["forms"].items():
        edited[name] = {}
        for e in form["edits"]:
            off = hexint(e["offset"])
            before = bytes.fromhex(e["before"])
            after = bytes.fromhex(e["after"])
            if len(before) != len(after):
                raise ValueError(f"form {name}: edit at {e['offset']} changes length")
            for i, (b, a) in enumerate(zip(before, after)):
                if stock.setdefault(off + i, b) != b:
                    raise ValueError(f"form {name}: stock byte at {off + i:#x} disagrees with another form")
                edited[name][off + i] = a
    sites: dict[int, dict[str, int]] = {}
    for off in sorted(stock):
        sites[off] = {name: edited[name].get(off, stock[off]) for name in forms["forms"]}
    return sites


def identify(forms: dict, read_byte) -> tuple[str | None, dict[int, int]]:
    """Name of the form whose bytes the image holds at every site (or None), and the bytes read."""
    base = hexint(forms["base"])
    sites = form_sites(forms)
    live = {off: read_byte(base + off) for off in sites}
    for name in forms["forms"]:
        if all(live[off] == sites[off][name] for off in sites):
            return name, live
    return None, live


class JLinkSession:
    """A pylink session on the LPC4330's M4 over SWD that never resets the core.

    Memory reads go through the AHB-AP while the core runs (no halt).
    """

    def __init__(self, serial: str | None = None, speed: int = 4000, device: str = "LPC4330_M4"):
        import pylink  # imported here so the analysis tools run without it

        self.pylink = pylink
        self.jl = pylink.JLink()
        serial = serial or os.environ.get("JLINK_SERIAL") or None
        if serial:
            self.jl.open(serial_no=int(serial))
        else:
            self.jl.open()
        self.jl.set_tif(pylink.enums.JLinkInterfaces.SWD)
        self.jl.connect(device, speed=speed)

    def close(self) -> None:
        try:
            self.jl.close()
        except Exception:
            pass

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()

    # reads (no halt)
    def read8(self, addr: int, n: int) -> bytes:
        return bytes(self.jl.memory_read8(addr, n))

    def read32(self, addr: int) -> int:
        return self.jl.memory_read32(addr, 1)[0]

    def halted(self) -> bool:
        return bool(self.read32(DHCSR) & S_HALT)

    # run control
    def halt(self) -> None:
        self.jl.halt()
        for _ in range(50):
            if self.halted():
                return
            time.sleep(0.002)
        raise RuntimeError("the core did not halt")

    def go(self) -> None:
        self.jl.restart()
        for _ in range(50):
            if not self.halted():
                return
            time.sleep(0.002)
        raise RuntimeError("the core did not resume")

    def write8(self, addr: int, data: bytes) -> None:
        self.jl.memory_write8(addr, list(data))
