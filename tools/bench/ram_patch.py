#!/usr/bin/env python3
"""Put a frame-rate table form into the RUNNING HT-201 firmware's RAM (never flash).

    tools/bench/.venv/bin/python tools/bench/ram_patch.py D            # stock -> D
    tools/bench/.venv/bin/python tools/bench/ram_patch.py stock --from D
    tools/bench/.venv/bin/python tools/bench/ram_patch.py --identify   # read only, no halt

Run it after `boot-firmware` and BEFORE the host starts streaming. It halts the
core briefly, checks the guard bytes and that every byte site holds the starting
form (stock unless --from), writes the target form's bytes, reads them back and
resumes the core. Any mismatch: nothing is written and it exits 1. A power cycle
brings back the flash image (stock).
"""
from __future__ import annotations

import argparse
import json
import sys
import time

from benchlib import JLinkSession, form_sites, hexint, identify, load_forms

# Bytes that must hold in every form: rows 20 (type-0x25 row) and 25 (FFC detour) heads.
# Row bytes 1-3 (next / next default / next substep) are left out: the worker rewrites
# row 20's next byte at run time when a flat-field is due.
GUARDS = [
    (0x1AF0, "01"),          # row 20 count
    (0x1AF4, "eeee172501"),  # row 20 class 0xEEEE, step 0: publish, handler 7, type 0x25
    (0x1B2A, "ffff100301"),  # row 21 class, step 0
    (0x1BFE, "02"),          # row 25 count
    (0x1C02, "ffff000002"),  # row 25 class, step 0
]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("form", nargs="?", help="target form (stock, A, B, D)")
    ap.add_argument("--from", dest="start", default="stock", help="the form the RAM must hold first (default stock)")
    ap.add_argument("--identify", action="store_true", help="only read and name the live form (no halt)")
    ap.add_argument("--dry-run", action="store_true", help="halt, check, resume; write nothing")
    ap.add_argument("--log", help="write a JSON record of what was read and written here")
    args = ap.parse_args()

    forms = load_forms()
    base = hexint(forms["base"])
    if not args.identify and args.form not in forms["forms"]:
        ap.error(f"form must be one of {', '.join(forms['forms'])}")
    if args.start not in forms["forms"]:
        ap.error(f"--from must be one of {', '.join(forms['forms'])}")

    sites = form_sites(forms)
    record: dict = {"target": args.form, "from": args.start, "base": hex(base)}
    with JLinkSession() as s:
        if args.identify:
            name, live = identify(forms, lambda a: s.read8(a, 1)[0])
            print(f"live form: {name or 'UNKNOWN'} (core {'halted' if s.halted() else 'running'})")
            return 0 if name else 1

        t0 = time.monotonic()
        s.halt()
        try:
            guard_bad = []
            guards = [(hexint(o), h) for o, h in forms["guards"]] if "guards" in forms else GUARDS
            for off, hx in guards:
                if any(off + i in sites for i in range(len(hx) // 2)):
                    continue  # a form edits this byte (the D-no37 test form edits row 20)
                got = s.read8(base + off, len(hx) // 2).hex()
                if got != hx:
                    guard_bad.append(f"+{off:#x}: {got} != {hx}")
            name, live = identify(forms, lambda a: s.read8(a, 1)[0])
            record["live_before"] = name
            record["sites_before"] = {f"{o:#x}": f"{v:02x}" for o, v in live.items()}
            if guard_bad:
                print("refused: guard bytes differ (not the 3.10.1.25 table at this address?):", *guard_bad, sep="\n  ")
                return 1
            if name is None:
                print("refused: the live bytes match no known form")
                return 1
            if name == args.form:
                print(f"already {name}: nothing written")
                record["written"] = 0
            elif name != args.start:
                print(f"refused: live form is {name}, expected starting form {args.start} (use --from {name})")
                return 1
            elif args.dry_run:
                print(f"dry run: live {name}, would write {args.form}")
                record["written"] = 0
            else:
                changed = [(o, v[args.form]) for o, v in sites.items() if live[o] != v[args.form]]
                for off, val in changed:
                    s.write8(base + off, bytes([val]))
                back = {o: s.read8(base + o, 1)[0] for o in sites}
                bad = [f"+{o:#x}: {back[o]:02x} != {sites[o][args.form]:02x}" for o in sites if back[o] != sites[o][args.form]]
                record["written"] = len(changed)
                record["sites_after"] = {f"{o:#x}": f"{v:02x}" for o, v in back.items()}
                if bad:
                    print("read-back MISMATCH:", *bad, sep="\n  ")
                    return 1
                print(f"{name} -> {args.form}: {len(changed)} byte(s) written at {len(sites)} sites, read back ok")
        finally:
            s.go()
            record["halted_ms"] = round((time.monotonic() - t0) * 1000, 1)
            record["running_after"] = not s.halted()
            print(f"core resumed after {record['halted_ms']} ms halt; running: {record['running_after']}")
            if args.log:
                with open(args.log, "w") as f:
                    json.dump(record, f, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
