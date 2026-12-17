#!/usr/bin/env python3
"""Where a missed capture comes from, on the camera's own clock, with the clock drift taken out.

    tools/bench/.venv/bin/python tools/bench/gap_analyze.py <run> [<run> ...] [--window-s 15]

The README's "Follow-up 3" uses it. For each run (output/bench/<run>/) it prints:

- drift: the camera clock against the Mac's, in ppm. analyze.py's last_byte_latency_ms measures
  each frame against the run's single fastest (last byte - capture stamp). A crystal offset makes
  that floor a ramp: the HT-201 runs +37.5 ppm, the 4.18.2.0 board -27.5 ppm, 4-5.5 ms over a 150 s
  run, which inflates the median by about half the ramp. Here the floor is a straight line fitted to
  the fastest frame of every 2 s, so "late" means late against the fastest delivery at that moment.
- lateness of the first chunk and of the last byte (ms after the fitted floor);
- the deadline: for publishes one capture after the previous frame, the miss share against the credit
  phase (the credit's host time on the detrended camera clock, ms after the previous frame's fastest
  last byte), 0.1 ms bins, and the 50 % point;
- with chunks.csv (stream.py --chunk-log): each chunk position's lateness, and how the late chunks
  cluster;
- with devsample.csv (devsample.py): what the camera was doing while a chunk was late at the host
  (idle = it had sent the batch and freed the buffer; a primed transfer; a filled buffer not yet
  submitted);
- with hostlog.csv (hostlog.py): per --window-s window, the host's CPU busy share against the
  lateness and the miss share.
"""
from __future__ import annotations

import argparse
import bisect
import csv
import statistics as st
from collections import Counter, defaultdict
from pathlib import Path

PICTURE, REFERENCE = 3, 37


def q(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(p * len(xs)))]


def summ(xs) -> str:
    return f"n={len(xs)} median {st.median(xs):.2f} p75 {q(xs, .75):.2f} p95 {q(xs, .95):.2f}" if xs else "n=0"


def tail(xs, ths) -> str:
    return " ".join(f">{t}:{100 * sum(x > t for x in xs) / len(xs):.1f}%" for t in ths)


def load_frames(run: Path) -> list[dict]:
    return [dict(t=int(r["t_mono_ns"]), first=int(r["first_ns"]), credit=int(r["credit_ns"]), type=int(r["type"]),
                 fc=int(r["fc"]), cam=int(r["cam_us"]) * 1000) for r in csv.DictReader(open(run / "frames.csv"))]


def floor_fit(frames: list[dict]) -> tuple[float, float]:
    """host_ns - cam_ns ~ a + b * cam_ns along the fastest deliveries (2 s bins), shifted to the 0.5 % point."""
    bins = defaultdict(list)
    for f in frames:
        bins[f["cam"] // 2_000_000_000].append(f["t"] - f["cam"])
    pts = [((k + 0.5) * 2e9, min(v)) for k, v in bins.items() if len(v) > 5]
    mx = sum(x for x, _ in pts) / len(pts)
    my = sum(y for _, y in pts) / len(pts)
    b = sum((x - mx) * (y - my) for x, y in pts) / sum((x - mx) ** 2 for x, _ in pts)
    a = my - b * mx
    a += q([f["t"] - f["cam"] - (a + b * f["cam"]) for f in frames], 0.005)
    return a, b


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("runs", nargs="+")
    ap.add_argument("--window-s", type=float, default=15)
    args = ap.parse_args()
    for run in map(Path, args.runs):
        F = load_frames(run)
        W = [f for f in F if f["type"] in (PICTURE, REFERENCE)][20:]
        a, b = floor_fit(W)
        late = lambda f, key="t": (f[key] - f["cam"] - a - b * f["cam"]) / 1e6
        f0 = q([late(f, "first") for f in W], 0.005)
        span = (W[-1]["cam"] - W[0]["cam"]) / 1e9
        print(f"== {run.name}: drift {b * 1e6:+.1f} ppm over {span:.0f} s ({b * span * 1e3:+.2f} ms)")
        print(f"  last byte late (ms)    {summ([late(f) for f in W])}  {tail([late(f) for f in W], [2, 4])}")
        print(f"  first chunk late (ms)  {summ([late(f, 'first') - f0 for f in W])}")
        pubs = []  # (credit phase ms, missed, previous frame's host time)
        for p, c in zip(F, F[1:]):
            if p["type"] in (PICTURE, REFERENCE) and c["type"] in (PICTURE, REFERENCE) and c["fc"] > p["fc"] and p["t"] >= W[0]["t"]:
                pubs.append(((c["credit"] - p["cam"] - a - b * p["cam"]) / 1e6, c["fc"] - p["fc"] > 1, p["t"], late(p)))
        n_, m_ = Counter(), Counter()
        for ph, miss, _, _ in pubs:
            if 3.5 <= ph < 6:
                k = round(int(ph * 10) / 10, 1)
                n_[k] += 1
                m_[k] += miss
        d50 = next((k for k in sorted(n_) if m_[k] / n_[k] >= 0.5), None)
        print(f"  deadline (50 % missed) at credit phase {d50} ms; miss by phase: "
              + " ".join(f"{k}:{m_[k]}/{n_[k]}" for k in sorted(n_)))
        if d50 is not None:
            print(f"  publishes {len(pubs)}: missed {100 * sum(x[1] for x in pubs) / len(pubs):.1f}%, "
                  f"credit at or past the deadline {100 * sum(x[0] >= d50 for x in pubs) / len(pubs):.1f}%")
        chunks_path = run / "chunks.csv"
        if not chunks_path.exists():
            continue
        C = defaultdict(dict)
        for r in csv.DictReader(open(chunks_path)):
            C[int(r["frame"])][int(r["k"])] = int(r["t_ns"])
        index = {id(f): i for i, f in enumerate(F)}
        rows = []
        for f in W:
            ch = C.get(index[id(f)])
            if ch and len(ch) == 13:
                rows.append((f, [(ch[k] - f["cam"] - a - b * f["cam"]) / 1e6 for k in range(13)], ch))
        mins = {k: q([d[k] for _, d, _ in rows], 0.005) for k in range(13)}
        print("  chunk k fastest spacing (ms): " + " ".join(f"{mins[k] - mins[k - 1]:.2f}" for k in range(1, 13)))
        print("  chunk k share >4 ms late:     " + " ".join(f"{100 * sum(d[k] - mins[k] > 4 for _, d, _ in rows) / len(rows):.0f}%" for k in range(13)))
        ds_path = run / "devsample.csv"
        if ds_path.exists():
            S = []
            for r in csv.DictReader(open(ds_path)):
                tok = int(r["tok"], 16)
                stv = [int(r[f"st{i}"]) for i in range(4)]
                if tok & 0x80 and (tok >> 16) & 0x7FFF == 13680:
                    c = "TD primed, nothing read"
                elif tok & 0x80:
                    c = "TD sending"
                elif 2 in stv:
                    c = "buffer filled, not submitted"
                elif 4 in stv:
                    c = "TD done, buffer not yet freed"
                else:
                    c = "idle: sent and freed"
                S.append(((int(r["t0_ns"]) + int(r["t1_ns"])) // 2, c))
            ts = [s[0] for s in S]
            print(f"  camera samples: {len(S)}; overall " + ", ".join(f"{k} {100 * v / len(S):.1f}%" for k, v in Counter(c for _, c in S).most_common()))
            win = Counter()
            for f, d, ch in rows:
                for k in range(13):
                    lk = d[k] - mins[k]
                    if lk > 2:
                        arr = ch[k]
                        win.update(S[i][1] for i in range(bisect.bisect_left(ts, arr - lk * 1e6 + 5e5), bisect.bisect_right(ts, arr - 5e5)))
            tot = sum(win.values())
            if tot:
                print(f"  while a chunk was >2 ms late at the host ({tot} samples): " + ", ".join(f"{k} {100 * v / tot:.1f}%" for k, v in win.most_common()))
        hl_path = run / "hostlog.csv"
        if hl_path.exists():
            H = [(int(r["t_mono_ns"]), float(r["us"]) + float(r["sy"])) for r in csv.DictReader(open(hl_path))]
            wins = defaultdict(list)
            for ph, miss, t, lt in pubs:
                wins[int((t - W[0]["t"]) // (args.window_s * 1e9))].append((lt > 4, miss))
            out = []
            for k, v in sorted(wins.items()):
                lo = W[0]["t"] + k * args.window_s * 1e9
                hs = [h for t, h in H if lo <= t < lo + args.window_s * 1e9]
                if len(v) >= 60 and hs:
                    out.append((st.mean(hs), 100 * sum(x[0] for x in v) / len(v), 100 * sum(x[1] for x in v) / len(v)))
            med = st.median(o[0] for o in out)
            for name, part in (("quieter half", [o for o in out if o[0] <= med]), ("busier half", [o for o in out if o[0] > med])):
                print(f"  host {name}: {len(part)} windows, CPU busy {st.mean(o[0] for o in part):.0f}%, "
                      f"last byte >4 ms late {st.mean(o[1] for o in part):.1f}%, missed {st.mean(o[2] for o in part):.1f}%")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
