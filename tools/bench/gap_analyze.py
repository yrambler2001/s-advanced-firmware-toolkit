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
  lateness and the miss share. Over all the runs given, the windows are pooled by camera
  (run.json profile; the HT-201's form): a table by CPU-busy band, each camera's straight line
  late% = a + b x CPU%, and the two lines compared at the same load. --windows-csv writes the
  windows. --skip-s drops the first seconds of each run from the windows (the setup, and
  iostat's first line, which is the average since boot).
"""
from __future__ import annotations

import argparse
import bisect
import csv
import json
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
    ap.add_argument("--skip-s", type=float, default=10)
    ap.add_argument("--windows-csv")
    args = ap.parse_args()
    pooled = []  # (camera, run, cpu %, publishes, missed, frames late > 4 ms)
    for run in map(Path, args.runs):
        rj = json.load(open(run / "run.json")) if (run / "run.json").exists() else {}
        camera = "4.18.2.0" if str(rj.get("profile", "")).startswith("cpro") else f"HT-201 {rj.get('form', '?')}"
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
        turn = [(c["credit"] - p["t"]) / 1e6 for p, c in zip(F, F[1:]) if c["credit"] > p["t"]]
        print(f"  camera {camera}; credit turnaround median {st.median(turn) * 1000:.0f} us")
        if d50 is not None:
            print(f"  publishes {len(pubs)}: missed {100 * sum(x[1] for x in pubs) / len(pubs):.1f}%, "
                  f"credit at or past the deadline {100 * sum(x[0] >= d50 for x in pubs) / len(pubs):.1f}%")
        hl_path = run / "hostlog.csv"
        if hl_path.exists():
            H = [(int(r["t_mono_ns"]), float(r["us"]) + float(r["sy"])) for r in csv.DictReader(open(hl_path))]
            t_skip = W[0]["t"] + args.skip_s * 1e9
            wins = defaultdict(list)
            for ph, miss, t, lt in pubs:
                if t >= t_skip:
                    wins[int((t - t_skip) // (args.window_s * 1e9))].append((lt > 4, miss))
            out = []
            for k, v in sorted(wins.items()):
                lo = t_skip + k * args.window_s * 1e9
                hs = [h for t, h in H if lo <= t < lo + args.window_s * 1e9]
                if len(v) >= 60 and hs:
                    out.append((st.mean(hs), len(v), sum(x[1] for x in v), sum(x[0] for x in v)))
                    pooled.append((camera, run.name, *out[-1]))
            if out:
                cpu_all = st.mean(o[0] for o in out)
                print(f"  host: {len(out)} windows, CPU busy {cpu_all:.0f}% (windows {min(o[0] for o in out):.0f}-{max(o[0] for o in out):.0f}%); "
                      f"in the windows: last byte >4 ms late {100 * sum(o[3] for o in out) / sum(o[1] for o in out):.1f}%, "
                      f"missed {100 * sum(o[2] for o in out) / sum(o[1] for o in out):.1f}%")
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
    if pooled:
        report_pooled(pooled, args.windows_csv)
    return 0


def report_pooled(pooled: list, windows_csv: str | None) -> None:
    if windows_csv:
        with open(windows_csv, "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["camera", "run", "cpu_busy_pct", "publishes", "missed", "late4"])
            w.writerows(pooled)
    cams = sorted({p[0] for p in pooled})
    bands = [(0, 30), (30, 40), (40, 50), (50, 60), (60, 70), (70, 101)]
    print("\n== pooled 15 s windows: last byte >4 ms late % / missed % (windows) by host CPU busy band")
    print("  CPU busy  | " + " | ".join(f"{c:^24s}" for c in cams))
    for lo, hi in bands:
        cells = []
        for c in cams:
            ws = [p for p in pooled if p[0] == c and lo <= p[2] < hi]
            n = sum(p[3] for p in ws)
            cells.append(f"{100 * sum(p[5] for p in ws) / n:5.1f} / {100 * sum(p[4] for p in ws) / n:5.1f} ({len(ws):2d})" if n else " " * 20 + "-")
        print(f"  {lo:3d}-{min(hi, 100):3d}%  | " + " | ".join(f"{x:^24s}" for x in cells))
    fits = {}
    for c in cams:
        xs = [p[2] for p in pooled if p[0] == c]
        ys = [100 * p[5] / p[3] for p in pooled if p[0] == c]
        ms = [100 * p[4] / p[3] for p in pooled if p[0] == c]
        if len(xs) < 3:
            continue
        mx, my, mm = st.mean(xs), st.mean(ys), st.mean(ms)
        sxx = sum((x - mx) ** 2 for x in xs)
        b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
        bm = sum((x - mx) * (y - mm) for x, y in zip(xs, ms)) / sxx
        res = [y - (my + b * (x - mx)) for x, y in zip(xs, ys)]
        se = (sum(r * r for r in res) / (len(xs) - 2) / len(xs)) ** 0.5
        fits[c] = (mx, my, b, mm, bm, se)
        print(f"  {c}: {len(xs)} windows, CPU {min(xs):.0f}-{max(xs):.0f}%; late% = {my:.1f} + {b:.3f} x (CPU - {mx:.0f}); "
              f"missed% = {mm:.1f} + {bm:.3f} x (CPU - {mx:.0f}); late% mean s.e. {se:.2f}")
    allx = [p[2] for p in pooled]
    for cpu in (q(allx, 0.25), st.median(allx), q(allx, 0.75)):
        print(f"  at CPU {cpu:.0f}%: " + "; ".join(f"{c} late {f[1] + f[2] * (cpu - f[0]):.1f}% missed {f[3] + f[4] * (cpu - f[0]):.1f}%" for c, f in fits.items()))


if __name__ == "__main__":
    raise SystemExit(main())
