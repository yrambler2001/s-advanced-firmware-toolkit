#!/usr/bin/env python3
"""Put the custom sensor transfer fix (five code edits) into the RUNNING HT-201 firmware's RAM.
Never flash: a power cycle brings back the stock code.

    tools/bench/.venv/bin/python tools/bench/code_patch.py             # stock -> fix
    tools/bench/.venv/bin/python tools/bench/code_patch.py --identify  # read only, no halt
    tools/bench/.venv/bin/python tools/bench/code_patch.py --dry-run   # halt, check, resume
    tools/bench/.venv/bin/python tools/bench/code_patch.py --revert    # fix -> stock

The edits are in transfer-fix.json (FW-V1 emu/data/custom_sensor_transfer_fix.json). They sit in
the code that the startup copies from image +0x4490..+0xC90C to 0x10080628 and runs there, so
they go to each edit's runtime_address (image offset + 0x1007C198), never to 0x10000000 + offset
(the dead load copy after boot).

Run it after `boot-firmware` (the startup copy has run) and BEFORE the host streams. It halts the
core, then checks, and refuses on any mismatch with nothing written:
- the relocation entry at image +0x2B0 is {0x10004490, 0x10080628, 0x847C};
- every edit's load copy (0x10000000 + offset) holds the stock bytes (the stock image);
- every edit's runtime bytes are all stock (or all patched: nothing to do);
- the halted PC, LR and the words near the top of both stacks point into no edited range (no
  function that an edit changes is running or waiting to be returned to); if one does, it
  resumes, waits and tries again a few times, then refuses.
It writes all five edits while halted (cmd_ImageData runs from the USB interrupt, so a partial
fix is unsafe), reads them back and resumes. If a write or the read-back fails, it writes the
stock bytes back before it resumes.
"""
from __future__ import annotations

import argparse
import json
import struct
import sys
import time
from pathlib import Path

from benchlib import JLinkSession, hexint

HERE = Path(__file__).resolve().parent
FIX_PATH = HERE / "transfer-fix.json"
STACK_WORDS = 96  # words scanned above SP on each stack
RAM = [(0x10000000, 0x10020000), (0x10080000, 0x10092000), (0x20000000, 0x20010000)]  # LPC4330 SRAM banks


def load_fix(path: Path = FIX_PATH) -> dict:
    fix = json.load(open(path))
    for e in fix["edits"]:
        e["addr"] = hexint(e["runtime_address"])
        e["load"] = hexint(e["stored_sram_address"])
        e["stock"] = bytes.fromhex(e["stock_hex"])
        e["patched"] = bytes.fromhex(e["patched_hex"])
        assert len(e["stock"]) == len(e["patched"]) == e["length"], e["image_offset"]
        assert e["addr"] == hexint(e["image_offset"]) + hexint(fix["relocation"]["runtime_delta"]), e["image_offset"]
    return fix


def state_of(fix: dict, read) -> tuple[str, list]:
    """'stock', 'fix' or 'mixed' for the runtime bytes, and each edit's bytes."""
    got = [read(e["addr"], e["length"]) for e in fix["edits"]]
    if all(g == e["stock"] for g, e in zip(got, fix["edits"])):
        return "stock", got
    if all(g == e["patched"] for g, e in zip(got, fix["edits"])):
        return "fix", got
    return "mixed", got


def reg_index(jl) -> dict:
    names = {}
    for i in jl.register_list():
        names[jl.register_name(i).split(" ")[0].upper()] = i
    return names


def busy_in_edits(s: JLinkSession, fix: dict, regs: dict) -> list:
    """Halted core: PC, LR and stack words that point into an edited range."""
    ranges = [(e["addr"], e["addr"] + e["length"]) for e in fix["edits"]]
    inside = lambda v: any(a <= (v & ~1) < b for a, b in ranges)
    hits = []
    for name in ("R15", "R14"):
        if name in regs:
            v = s.jl.register_read(regs[name])
            if inside(v):
                hits.append(f"{name}={v:#010x}")
    for name in ("MSP", "PSP"):
        if name not in regs:
            continue
        sp = s.jl.register_read(regs[name]) & ~3
        top = next((hi for lo, hi in RAM if lo <= sp < hi), None)
        if top is None:
            continue
        n = min(STACK_WORDS, (top - sp) // 4)
        words = struct.unpack(f"<{n}I", s.read8(sp, 4 * n)) if n else ()
        hits += [f"{name}+{4 * i:#x}={w:#010x}" for i, w in enumerate(words) if inside(w)]
    return hits


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--identify", action="store_true", help="only read and name the runtime state (no halt)")
    ap.add_argument("--dry-run", action="store_true", help="halt, check, resume; write nothing")
    ap.add_argument("--revert", action="store_true", help="fix -> stock")
    ap.add_argument("--tries", type=int, default=8, help="halts to try while an edited function is busy")
    ap.add_argument("--log", help="write a JSON record of what was read and written here")
    args = ap.parse_args()

    fix = load_fix()
    want, start = ("stock", "fix") if args.revert else ("fix", "stock")
    record: dict = {"target": want, "edits": [e["runtime_address"] for e in fix["edits"]]}

    def save():
        if args.log:
            with open(args.log, "w") as f:
                json.dump(record, f, indent=1)

    with JLinkSession() as s:
        read = lambda a, n: s.read8(a, n)
        if args.identify:
            name, got = state_of(fix, read)
            print(f"transfer fix in RAM: {name} (core {'halted' if s.halted() else 'running'})")
            for e, g in zip(fix["edits"], got):
                print(f"  {e['runtime_address']} +{e['image_offset']}: {g.hex()}")
            return 0 if name != "mixed" else 1

        regs = reg_index(s.jl)
        t0 = None
        try:
            for attempt in range(args.tries):
                t0 = time.monotonic()
                s.halt()
                hits = busy_in_edits(s, fix, regs)
                if not hits:
                    break
                record.setdefault("busy", []).append(hits)
                s.go()
                t0 = None
                time.sleep(0.03)
            else:
                print("refused: an edited function stayed busy at every halt:", *record["busy"][-1], sep="\n  ")
                return 1
            record["halt_attempts"] = attempt + 1

            reloc = struct.unpack("<3I", s.read8(0x10000000 + hexint(fix["relocation_descriptor"]["image_offset"]), 12))
            record["relocation"] = [hex(w) for w in reloc]
            want_reloc = tuple(hexint(w) for w in fix["relocation_descriptor"]["words"])
            if reloc != want_reloc:
                print(f"refused: relocation entry {[hex(w) for w in reloc]} != {[hex(w) for w in want_reloc]}")
                return 1
            load_bad = [f"{e['stored_sram_address']}: {s.read8(e['load'], e['length']).hex()}"
                        for e in fix["edits"] if s.read8(e["load"], e["length"]) != e["stock"]]
            if load_bad:
                print("refused: the load copy is not the stock image at:", *load_bad, sep="\n  ")
                return 1
            name, got = state_of(fix, read)
            record["before"] = {e["runtime_address"]: g.hex() for e, g in zip(fix["edits"], got)}
            record["state_before"] = name
            if name == want:
                print(f"already {want}: nothing written")
                record["written"] = 0
                return 0
            if name != start:
                print(f"refused: runtime bytes are {name}, expected all {start}:",
                      *(f"{e['runtime_address']}: {g.hex()}" for e, g in zip(fix["edits"], got)), sep="\n  ")
                return 1
            if args.dry_run:
                print(f"dry run: runtime bytes are all {name}; relocation and load copy ok; would write {want}")
                record["written"] = 0
                return 0

            key = "patched" if want == "fix" else "stock"
            undo = "stock" if want == "fix" else "patched"
            try:
                for e in fix["edits"]:
                    s.write8(e["addr"], e[key])
                after, back = state_of(fix, read)
            except Exception as exc:  # put every edit back before resuming
                after, back = f"error: {exc}", []
            record["after"] = {e["runtime_address"]: g.hex() for e, g in zip(fix["edits"], back)}
            if after != want:
                for e in fix["edits"]:
                    s.write8(e["addr"], e[undo])
                rolled, _ = state_of(fix, read)
                record["rolled_back_to"] = rolled
                print(f"read-back MISMATCH ({after}); wrote {undo} back, now {rolled}")
                return 1
            record["written"] = sum(e["length"] for e in fix["edits"])
            print(f"{start} -> {want}: {len(fix['edits'])} edits ({record['written']} B) written at the runtime "
                  f"addresses, read back ok (halt attempt {attempt + 1})")
            return 0
        finally:
            if t0 is not None:
                s.go()
                record["halted_ms"] = round((time.monotonic() - t0) * 1000, 1)
                record["running_after"] = not s.halted()
                print(f"core resumed after {record['halted_ms']} ms halt; running: {record['running_after']}")
            save()


if __name__ == "__main__":
    sys.exit(main())
