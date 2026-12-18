#!/usr/bin/env python3
"""Sample the HT-201's line buffers and its stream endpoint's queue head over J-Link, as fast as the
probe allows, without halting. RAM reads only, plus the +0x18 = 4 test write of blank_rows_test.py.

    tools/bench/.venv/bin/python tools/bench/devsample.py --seconds 140 --out DIR/devsample.csv [--w18 4]

What it answers: when a chunk reaches the host late, was the device waiting for the host (the
transfer descriptor primed, the controller ready to send) or was the host waiting for the device
(a filled line buffer, nothing primed)? Each sample reads, in two block reads:

- the capture state at 0x10003558 (FW-V1 targets/compact_pro_3_10_1_25 src/isr.c
  pinint_capture_state_49_t): channels[4] {buffer, state} (state 0 free, 1 being written by the
  capture, 2 filled; usb_ep_complete_td frees it after its transfer), channel_index (+0x38) and
  write_ptr (+0x3C, 0 = the capture has no buffer);
- the stream endpoint's (0x81, EP1 IN) device queue head, dQH[3] at 0x100800C0. The USB ROM stack's
  memory base is g_usb_sram1 = 0x10080000 (image_layout.ld; usb_core.c usb_param.mem_base), 2 KiB
  aligned, so the dQH list starts there (UM10503 USB0 chapter: dQH 64 B each, index 2 x EP + dir).
  Words: +0 capabilities, +4 current dTD pointer, +8 overlay next dTD, +0xC overlay token
  (bit 7 Active, bits 30:16 bytes left).
At start, dQH[0..3] capabilities are printed and checked: EP0 must have max packet 64 and EP1 IN 512,
else nothing is sampled (and nothing is written).

--w18 4: first set settings word +0x18 to 4 on both pages (0x10003C3C, 0x10003C7C), with the checks of
blank_rows_test.py (+0x18 must read 76 or 4, +0x1A must read 0). A power cycle restores 76.

DIR/devsample.csv: t0_ns, t1_ns (host monotonic, around the two reads), st0..st3 (channel states),
chi (channel_index), wp (write_ptr != 0), cur (current dTD pointer), tok (overlay token).
"""
from __future__ import annotations

import argparse
import csv
import json
import struct
import sys
import time

from benchlib import JLinkSession
from blank_rows_test import PAGE0_W18, PAGE1_W18, words

CAPTURE_STATE = 0x10003558
DQH_BASE = 0x10080000


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--seconds", type=float, default=140)
    ap.add_argument("--out", required=True)
    ap.add_argument("--w18", type=int, choices=(4,), help="set settings word +0x18 to 4 first")
    args = ap.parse_args()
    with JLinkSession() as s:
        if s.halted():
            raise SystemExit("devsample: the core is halted")
        caps = [struct.unpack_from("<I", s.read8(DQH_BASE + 64 * i, 4))[0] for i in range(4)]
        mps = [(c >> 16) & 0x7FF for c in caps]
        info = {"dqh_caps": [f"0x{c:08x}" for c in caps], "max_packet": mps}
        print(f"devsample: dQH0-3 capabilities {info['dqh_caps']} (max packet {mps})", file=sys.stderr)
        if mps[0] != 64 or mps[1] != 64 or mps[3] != 512:
            raise SystemExit("devsample: the queue heads are not where expected; not sampling")
        if args.w18:
            w0, w1, x0, x1 = words(s)
            if w0 not in (4, 76) or w1 not in (4, 76) or (x0, x1) != (0, 0):
                raise SystemExit(f"devsample: refused, +0x18 {w0}/{w1}, +0x1A {x0}/{x1}")
            s.jl.memory_write16(PAGE0_W18, [args.w18])
            s.jl.memory_write16(PAGE1_W18, [args.w18])
            info["w18_after"] = list(words(s))
            info["w18_written_ns"] = time.monotonic_ns()
        n = 0
        with open(args.out, "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["t0_ns", "t1_ns", "st0", "st1", "st2", "st3", "chi", "wp", "cur", "tok"])
            end = time.monotonic() + args.seconds
            while time.monotonic() < end:
                t0 = time.monotonic_ns()
                a = s.read8(CAPTURE_STATE, 0x40)
                b = s.read8(DQH_BASE + 64 * 3, 0x10)
                t1 = time.monotonic_ns()
                st = [a[8 * i + 4] for i in range(4)]
                chi, wp = struct.unpack_from("<II", a, 0x38)
                cur, tok = struct.unpack_from("<II", b, 4)[0], struct.unpack_from("<I", b, 0xC)[0]
                w.writerow([t0, t1, *st, chi, int(wp != 0), f"{cur:08x}", f"{tok:08x}"])
                n += 1
        info["samples"] = n
    print(json.dumps(info), file=sys.stderr)
    with open(args.out.rsplit(".", 1)[0] + ".json", "w") as f:
        json.dump(info, f, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
