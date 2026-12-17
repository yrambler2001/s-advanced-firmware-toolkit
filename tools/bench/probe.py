#!/usr/bin/env python3
"""Poll the running HT-201 firmware's capture state over J-Link, without halting it.

    tools/bench/.venv/bin/python tools/bench/probe.py --hz 20 --out probe.csv [--seconds N]
    tools/bench/.venv/bin/python tools/bench/probe.py --once

One CSV row per poll. `t_mono_ns` is time.monotonic_ns(), the same system-wide
clock stream.py stamps frames with, so the two logs line up. Addresses: forms.json
"probe" (each cited to FW-V1 targets/compact_pro_3_10_1_25 there). Stops on
SIGINT/SIGTERM or after --seconds.
"""
from __future__ import annotations

import argparse
import csv
import signal
import struct
import sys
import time

from benchlib import JLinkSession, hexint, load_forms

FIELDS = [
    "t_mono_ns", "sgpio_fc", "row", "substep", "interval_index", "interval_count", "frame_valid",
    "state_fc", "profile_state", "pending", "dispatch", "latch", "cancel_count", "cancel_time_ms",
    "ip_mode", "halted", "read_us",
]


def poll_fields(s: JLinkSession, fields: dict) -> dict:
    """A profile's probe_fields ({name: [address, bytes]}), one read each; the standard
    columns a profile lacks read as 0, so analyze.py works on every profile."""
    t0 = time.monotonic_ns()
    row = {k: 0 for k in FIELDS}
    for name, (addr, n) in fields.items():
        row[name] = int.from_bytes(s.read8(hexint(addr), n), "little")
    row["halted"] = int(s.halted())
    t1 = time.monotonic_ns()
    row["t_mono_ns"], row["read_us"] = (t0 + t1) // 2, (t1 - t0) // 1000
    return row


def poll(s: JLinkSession, a: dict) -> dict:
    t0 = time.monotonic_ns()
    st = s.read8(a["capture_state"], 0x4C)
    fc = s.read32(a["sgpio_frame_counter"])
    latch = s.read32(a["latch"])
    ct, cc = struct.unpack("<II", s.read8(a["cancel_time"], 8))  # 0x1000289C time, 0x100028A0 count
    disp = s.read8(a["dispatch_byte"], 1)[0]
    ipm = struct.unpack("<H", s.read8(a["ip_mode"], 2))[0]
    halted = int(s.halted())
    t1 = time.monotonic_ns()
    return {
        "t_mono_ns": (t0 + t1) // 2,
        "sgpio_fc": fc,
        "row": st[4],
        "substep": st[5],
        "interval_index": st[0x10],
        "interval_count": struct.unpack_from("<H", st, 0x12)[0],
        "frame_valid": st[0x30],
        "state_fc": struct.unpack_from("<I", st, 0x34)[0],
        "profile_state": struct.unpack_from("<I", st, 0x38)[0],
        "pending": struct.unpack_from("<I", st, 0x40)[0],
        "dispatch": disp,
        "latch": latch,
        "cancel_count": cc,
        "cancel_time_ms": ct,
        "ip_mode": ipm,
        "halted": halted,
        "read_us": (t1 - t0) // 1000,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--hz", type=float, default=20.0, help="poll rate, at most 20 (default 20)")
    ap.add_argument("--out", help="CSV file (default stdout)")
    ap.add_argument("--seconds", type=float, default=0, help="stop after this long (0: until signalled)")
    ap.add_argument("--once", action="store_true", help="one poll, printed as key: value")
    args = ap.parse_args()
    hz = min(args.hz, 20.0)

    forms = load_forms()
    pf = {k: v for k, v in forms.get("probe_fields", {}).items() if isinstance(v, list)}
    a = {k: hexint(v["addr"]) for k, v in forms["probe"].items() if isinstance(v, dict)}
    read = (lambda s: poll_fields(s, pf)) if pf else (lambda s: poll(s, a))
    fields = FIELDS + [k for k in pf if k not in FIELDS]

    stop = False

    def on_signal(*_):
        nonlocal stop
        stop = True

    signal.signal(signal.SIGINT, on_signal)
    signal.signal(signal.SIGTERM, on_signal)

    with JLinkSession() as s:
        if args.once:
            for k, v in read(s).items():
                print(f"{k:15s} {v}")
            return 0
        f = open(args.out, "w", newline="") if args.out else sys.stdout
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        period = 1e9 / hz
        start = time.monotonic_ns()
        n = 0
        while not stop:
            try:
                w.writerow(read(s))
            except Exception as e:  # keep polling through a transient probe error
                print(f"probe: read failed: {e}", file=sys.stderr)
            n += 1
            if n % 20 == 0:
                f.flush()
            if args.seconds and time.monotonic_ns() - start >= args.seconds * 1e9:
                break
            delay = start + n * period - time.monotonic_ns()
            if delay > 0:
                time.sleep(delay / 1e9)
        f.flush()
        print(f"probe: {n} polls in {(time.monotonic_ns() - start) / 1e9:.1f} s", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
