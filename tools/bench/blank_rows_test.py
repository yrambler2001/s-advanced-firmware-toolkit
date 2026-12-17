#!/usr/bin/env python3
"""SENSOR-SETTING TEST (RAM only): switch the HT-201's settings word +0x18 between 76 and 4
while the firmware streams, and poll the capture state like probe.py.

    tools/bench/.venv/bin/python tools/bench/blank_rows_test.py --schedule 90:4,180:76,270:4 \\
        --out probe.csv --pokes pokes.json

What it changes: only the u16 at +0x18 of both settings pages in RAM, g_settings_pages
0x10003C24 (page 0 +0x18 = 0x10003C3C, page 1 +0x18 = 0x10003C7C). 3.10.1.25's
load_settings_or_default forces it to 76 at boot (FW-V1 targets/compact_pro_3_10_1_25/src/
helpers.c:355-358); 4.9.2.0 forces 4 (compact_pro_9hz_4_9_2_0/src/helpers.c:336). The capture
worker copies the page to the sensor's outgoing page every capture, so a write takes effect
within a capture or two. Only the values 4 and 76 are accepted; +0x1A must read 0 and is never
written. A power cycle restores 76 (the flash is not touched).

Each poll row is probe.py's (same clock: time.monotonic_ns) plus w18_p0 / w18_p1, the two words.
--pokes gets the time and value of each write. Times in --schedule are seconds from this
script's start. Stops on SIGINT/SIGTERM or after --seconds.
"""
from __future__ import annotations

import argparse
import csv
import json
import signal
import struct
import sys
import time

from benchlib import JLinkSession, hexint, load_forms
from probe import FIELDS, poll

PAGE0_W18, PAGE1_W18 = 0x10003C3C, 0x10003C7C
PAGE0_W1A, PAGE1_W1A = 0x10003C3E, 0x10003C7E
ALLOWED = (4, 76)


def words(s: JLinkSession) -> tuple[int, int, int, int]:
    p0 = struct.unpack("<HH", s.read8(PAGE0_W18, 4))
    p1 = struct.unpack("<HH", s.read8(PAGE1_W18, 4))
    return p0[0], p1[0], p0[1], p1[1]


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--schedule", required=True, help="t:value,... (seconds from start; values 4 or 76)")
    ap.add_argument("--hz", type=float, default=20.0)
    ap.add_argument("--out", required=True, help="poll CSV")
    ap.add_argument("--pokes", required=True, help="JSON record of the writes")
    ap.add_argument("--seconds", type=float, default=0)
    args = ap.parse_args()
    sched = []
    for item in args.schedule.split(","):
        t, v = item.split(":")
        if int(v) not in ALLOWED:
            ap.error(f"value {v}: only {ALLOWED} are allowed")
        sched.append((float(t), int(v)))
    sched.sort()

    a = {k: hexint(v["addr"]) for k, v in load_forms()["probe"].items() if isinstance(v, dict)}
    stop = False

    def on_signal(*_):
        nonlocal stop
        stop = True

    signal.signal(signal.SIGINT, on_signal)
    signal.signal(signal.SIGTERM, on_signal)
    record = {"addresses": {"page0_w18": hex(PAGE0_W18), "page1_w18": hex(PAGE1_W18)}, "pokes": []}
    with JLinkSession() as s:
        w0, w1, x0, x1 = words(s)
        record["before"] = {"w18_p0": w0, "w18_p1": w1, "w1a_p0": x0, "w1a_p1": x1}
        if (w0, w1) != (76, 76) or (x0, x1) != (0, 0):
            print(f"refused: expected +0x18 = 76 and +0x1A = 0 on both pages, read {w0}/{w1}, {x0}/{x1}",
                  file=sys.stderr)
            with open(args.pokes, "w") as f:
                json.dump(record, f, indent=1)
            return 1
        f = open(args.out, "w", newline="")
        wr = csv.DictWriter(f, fieldnames=FIELDS + ["w18_p0", "w18_p1"])
        wr.writeheader()
        period = 1e9 / min(args.hz, 20.0)
        start = time.monotonic_ns()
        record["start_ns"] = start
        n = 0
        while not stop:
            now = time.monotonic_ns()
            while sched and now - start >= sched[0][0] * 1e9:
                _, v = sched.pop(0)
                t0 = time.monotonic_ns()
                s.jl.memory_write16(PAGE0_W18, [v])
                s.jl.memory_write16(PAGE1_W18, [v])
                t1 = time.monotonic_ns()
                back = words(s)
                record["pokes"].append({"t_mono_ns": (t0 + t1) // 2, "value": v, "read_back": list(back)})
                print(f"blank_rows_test: +0x18 := {v} at {(t0 - start) / 1e9:.1f} s, read back {back}",
                      file=sys.stderr)
                if back[:2] != (v, v) or back[2:] != (0, 0):
                    print("blank_rows_test: READ-BACK MISMATCH", file=sys.stderr)
            try:
                row = poll(s, a)
                row["w18_p0"], row["w18_p1"] = words(s)[:2]
                wr.writerow(row)
            except Exception as e:
                print(f"blank_rows_test: read failed: {e}", file=sys.stderr)
            n += 1
            if n % 20 == 0:
                f.flush()
            if args.seconds and time.monotonic_ns() - start >= args.seconds * 1e9:
                break
            delay = start + n * period - time.monotonic_ns()
            if delay > 0:
                time.sleep(delay / 1e9)
        f.close()
        record["end"] = dict(zip(("w18_p0", "w18_p1", "w1a_p0", "w1a_p1"), words(s)))
    with open(args.pokes, "w") as fo:
        json.dump(record, fo, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
