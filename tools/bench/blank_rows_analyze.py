#!/usr/bin/env python3
"""Compare the conditions of a blank_rows_test.py run (settings word +0x18 = 76 vs 4).

    tools/bench/.venv/bin/python tools/bench/blank_rows_analyze.py RUN_DIR [--settle 3]

Splits the run at the poke times (pokes.json). Each condition, from `settle` s after its
poke, goes through analyze.py (cond_<k>_<value>/summary.*) for the timing. The raw frames
(frames.raw, from stream.py --raw-windows) give the picture statistics:
- image area (rows IMG_ROWS x cols IMG_COLS): mean level; spatial s.d. (across pixels of
  the mean frame); temporal noise (per-pixel s.d. over the longest run of >= 50
  consecutive pictures with no other frame type between them); row and column patterns
  (s.d. of the mean frame's row / column means; s.d. over time of each row's mean);
- the dark-reference columns and the leading non-image rows: mean, spatial and temporal s.d.;
- header halfwords (row 0 words 0-23, row 1 words 0-23): mean per condition;
- every non-picture frame type: count, mean level, spatial s.d.
Writes RUN_DIR/blank_rows.json and blank_rows.txt, and RUN_DIR/images/: the mean picture for
each value (16-bit PGM, exact; 8-bit PNG, scaled 1-99 %) and their difference (PNG, +-p99).
"""
from __future__ import annotations

import argparse
import csv
import json
import struct
import zlib
from pathlib import Path

import numpy as np

import analyze

H, W = 260, 342
FRAME = H * W * 2
IMG_ROWS, IMG_COLS = slice(4, 260), slice(0, 320)
DARK_COLS = slice(326, 342)
LEAD_ROWS = range(0, 4)
META_WORDS = 24  # rows 0-1: the worker's header and the echoed settings page


def png8(path: Path, a: np.ndarray) -> None:
    a = np.clip(a, 0, 255).astype(np.uint8)
    raw = b"".join(b"\x00" + a[y].tobytes() for y in range(a.shape[0]))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", a.shape[1], a.shape[0], 8, 0, 0, 0, 0))
                + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def pgm16(path: Path, a: np.ndarray) -> None:
    with open(path, "wb") as f:
        f.write(f"P5 {a.shape[1]} {a.shape[0]} 65535\n".encode())
        f.write(np.clip(np.rint(a), 0, 65535).astype(">u2").tobytes())


def scaled(a, lo, hi):
    return (a - lo) / max(hi - lo, 1e-9) * 255


def longest_picture_run(rows):
    """The longest run of pictures with raw data and no shutter / flat-field frame between them
    (type-37 frames, which interleave with the pictures, do not break a run)."""
    best, cur = [], []
    for r in rows:
        if r["type"] == 37:
            continue
        if r["type"] == 3 and r["raw"] >= 0:
            cur.append(r)
        else:
            best = max(best, cur, key=len)
            cur = []
    return max(best, cur, key=len)


def r3(x):
    return None if x is None else round(float(x), 3)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("run", type=Path)
    ap.add_argument("--settle", type=float, default=3.0, help="seconds after a poke left out")
    args = ap.parse_args()
    run = args.run
    meta = json.load(open(run / "run.json"))
    form = meta["form"]
    pokes = json.load(open(run / "pokes.json"))
    stream = json.load(open(run / "stream.json"))
    with open(run / "frames.csv") as f:
        frames = [dict(r) for r in csv.DictReader(f)]
    for r in frames:
        for k in ("t_mono_ns", "type", "fc", "cam_us", "line_mean", "raw"):
            r[k] = int(r[k])
    probe = list(csv.DictReader(open(run / "probe.csv"))) if (run / "probe.csv").exists() else []
    raw = np.memmap(run / "frames.raw", dtype="<u2", mode="r").reshape(-1, H, W) if (run / "frames.raw").exists() else None

    edges = [(stream["stream_start_ns"], 76)] + [(p["t_mono_ns"], p["value"]) for p in pokes["pokes"]]
    bounds = [(t, edges[i + 1][0] if i + 1 < len(edges) else stream["stream_end_ns"], v) for i, (t, v) in enumerate(edges)]
    out = {"run": run.name, "form": form, "conditions": []}
    means: dict[int, list] = {}
    by_index: dict[int, tuple] = {}
    for k, (t0, t1, v) in enumerate(bounds):
        a = t0 + int(args.settle * 1e9) if k else t0
        rows = [r for r in frames if a <= r["t_mono_ns"] < t1]
        sub = run / f"cond_{k}_{v}"
        sub.mkdir(exist_ok=True)
        with open(run / "frames.csv") as f:
            rd = csv.reader(f)
            head = next(rd)
            with open(sub / "frames.csv", "w", newline="") as g:
                w = csv.writer(g)
                w.writerow(head)
                for line in rd:
                    if a <= int(line[0]) < t1:
                        w.writerow(line)
        json.dump({**stream, "stream_start_ns": a, "stream_end_ns": t1, "stalls": [s for s in stream.get("stalls", []) if a <= s["t_mono_ns"] < t1]},
                  open(sub / "stream.json", "w"))
        json.dump({**meta, "condition_w18": v}, open(sub / "run.json", "w"))
        if probe:
            with open(sub / "probe.csv", "w", newline="") as g:
                w = csv.DictWriter(g, fieldnames=list(probe[0].keys()))
                w.writeheader()
                w.writerows(p for p in probe if a <= int(p["t_mono_ns"]) < t1)
        S = analyze.analyze(sub, form)
        json.dump(S, open(sub / "summary.json", "w"), indent=1)
        open(sub / "summary.txt", "w").write(analyze.text(S))
        C = {"index": k, "w18": v, "start_s": round((a - stream["stream_start_ns"]) / 1e9, 1),
             "seconds": round((t1 - a) / 1e9, 1)}
        if "error" not in S:
            C["timing"] = {
                "capture_ms_camera": S["capture"]["camera_clock_median_ms"], "capture_hz": S["capture"]["capture_hz"],
                "median_picture_ms": S["pictures"]["intervals_ms"]["median"], "median_fps": S["pictures"]["headline_median_fps"],
                "mean_fps_no_shutter": S["pictures_no_shutter"]["mean_fps"], "mean_fps_steady": S["pictures"]["mean_fps_over_steady"],
                "picture_gaps_captures": S["pictures"]["hist_captures"], "type37_per_s": S["type37"]["per_second"],
                "type37_spacing_captures": S["type37"]["hist_captures"],
                "flat_fields": [e["start_s"] + C["start_s"] for e in S["shutter_events"]],
                "flat_field_ms": [e["length_ms"] for e in S["shutter_events"]],
                "counter_jumps": S["counter"]["jumps"], "missed_pct": S["counter"]["missed_pct_of_captures"],
                "stalls": len(S["stalls"]), "read_timeouts": len(S["read_timeouts"]),
                "frozen_pairs": S["pictures"]["frozen_pairs"]}
            ff = C["timing"]["flat_fields"]
            C["timing"]["flat_field_intervals_s"] = [round(b - a_, 1) for a_, b in zip(ff, ff[1:])]
        # header halfword 5 (line_mean) by type, from frames.csv
        hw5 = {}
        for t in sorted({r["type"] for r in rows}):
            xs = np.array([r["line_mean"] for r in rows if r["type"] == t], float)
            hw5[t] = {"n": len(xs), "mean": r3(xs.mean()), "sd": r3(xs.std())}
        C["header_hw5_by_type"] = hw5
        if raw is not None:
            pics = [r for r in rows if r["type"] == 3 and r["raw"] >= 0]
            C["raw_pictures"] = len(pics)
            if pics:
                A = np.asarray(raw[[r["raw"] for r in pics]], dtype=np.float32)
                M = A.mean(0)
                means.setdefault(v, []).append(M)
                by_index[k] = (v, M)
                img = M[IMG_ROWS, IMG_COLS]
                runp = longest_picture_run([r for r in rows])
                T = np.asarray(raw[[r["raw"] for r in runp[:50]]], dtype=np.float32) if len(runp) >= 10 else None
                C["picture"] = {
                    "frames": len(pics), "temporal_run": len(runp[:50]),
                    "mean": r3(img.mean()), "spatial_sd": r3(img.std()),
                    "per_frame_spatial_sd": r3(A[:, IMG_ROWS, IMG_COLS].std(axis=(1, 2)).mean()),
                    "temporal_sd_mean": r3(T[:, IMG_ROWS, IMG_COLS].std(0).mean()) if T is not None else None,
                    "temporal_sd_median": r3(np.median(T[:, IMG_ROWS, IMG_COLS].std(0))) if T is not None else None,
                    "row_pattern_sd": r3(img.mean(1).std()), "col_pattern_sd": r3(img.mean(0).std()),
                    "row_mean_temporal_sd": r3(T[:, IMG_ROWS, IMG_COLS].mean(2).std(0).mean()) if T is not None else None,
                    "frame_mean_temporal_sd": r3(T[:, IMG_ROWS, IMG_COLS].mean((1, 2)).std()) if T is not None else None,
                    "dark_cols_mean": r3(M[IMG_ROWS, DARK_COLS].mean()), "dark_cols_spatial_sd": r3(M[IMG_ROWS, DARK_COLS].std()),
                    "dark_cols_temporal_sd": r3(T[:, IMG_ROWS, DARK_COLS].std(0).mean()) if T is not None else None,
                    "dark_cols_per_col_mean": [r3(x) for x in M[IMG_ROWS, DARK_COLS].mean(0)],
                    "cols_320_325_mean": r3(M[IMG_ROWS, 320:326].mean()),
                    "lead_rows": {y: {"mean": r3(M[y, META_WORDS:].mean()), "spatial_sd": r3(M[y, META_WORDS:].std()),
                                      "temporal_sd": r3(T[:, y, META_WORDS:].std(0).mean()) if T is not None else None}
                                  for y in LEAD_ROWS},
                    "row0_words": [r3(x) for x in M[0, :META_WORDS]],
                    "row1_words": [r3(x) for x in M[1, :META_WORDS]],
                }
            others = {}
            for t in sorted({r["type"] for r in rows if r["type"] != 3}):
                sel = [r["raw"] for r in rows if r["type"] == t and r["raw"] >= 0]
                if sel:
                    B = np.asarray(raw[sel], dtype=np.float32)[:, IMG_ROWS, IMG_COLS]
                    others[t] = {"n": len(sel), "mean": r3(B.mean()), "spatial_sd": r3(B.std(axis=(1, 2)).mean()),
                                 "frame_mean_sd_over_frames": r3(B.mean((1, 2)).std()),
                                 "dark_cols_mean": r3(np.asarray(raw[sel], dtype=np.float32)[:, IMG_ROWS, DARK_COLS].mean())}
            C["other_types"] = others
        out["conditions"].append(C)

    imgdir = run / "images"
    if means:
        imgdir.mkdir(exist_ok=True)
        mv = {v: np.mean(ms, 0) for v, ms in means.items()}
        for v, M in mv.items():
            pgm16(imgdir / f"mean_w18_{v}.pgm", M)
            img = M[IMG_ROWS, IMG_COLS]
            lo, hi = np.percentile(img, 1), np.percentile(img, 99)
            png8(imgdir / f"mean_w18_{v}.png", scaled(M, lo, hi))
        if 4 in mv and 76 in mv:
            D = mv[4] - mv[76]
            pgm16(imgdir / "diff_4_minus_76_plus32768.pgm", D + 32768)
            lim = max(float(np.percentile(np.abs(D[IMG_ROWS, IMG_COLS]), 99)), 1.0)
            png8(imgdir / "diff_4_minus_76.png", scaled(D, -lim, lim))
            out["diff"] = {"image_mean": r3(D[IMG_ROWS, IMG_COLS].mean()), "image_sd": r3(D[IMG_ROWS, IMG_COLS].std()),
                           "png_scale_pm": r3(lim), "dark_cols_mean": r3(D[IMG_ROWS, DARK_COLS].mean()),
                           "row0_words": [r3(x) for x in D[0, :META_WORDS]], "row1_words": [r3(x) for x in D[1, :META_WORDS]]}
        # 76, 4, 76, 4: (window 1 + window 3) / 2 - window 2 is centred on window 2's time,
        # so a linear drift cancels (the plain 4 - 76 above carries half a step of drift).
        if [by_index.get(i, (None,))[0] for i in range(4)] == [76, 4, 76, 4]:
            Dc = (by_index[1][1] + by_index[3][1]) / 2 - by_index[2][1]
            pgm16(imgdir / "diff_centred_4_minus_76_plus32768.pgm", Dc + 32768)
            lim = max(float(np.percentile(np.abs(Dc[IMG_ROWS, IMG_COLS]), 99)), 1.0)
            png8(imgdir / "diff_centred_4_minus_76.png", scaled(Dc, -lim, lim))
            out["diff_centred"] = {"image_mean": r3(Dc[IMG_ROWS, IMG_COLS].mean()), "image_sd": r3(Dc[IMG_ROWS, IMG_COLS].std()),
                                   "png_scale_pm": r3(lim), "dark_cols_mean": r3(Dc[IMG_ROWS, DARK_COLS].mean()),
                                   "dark_cols_sd": r3(Dc[IMG_ROWS, DARK_COLS].std()),
                                   "row_means_sd": r3(Dc[IMG_ROWS, IMG_COLS].mean(1).std()),
                                   "col_means_sd": r3(Dc[IMG_ROWS, IMG_COLS].mean(0).std()),
                                   "lead_rows_mean": [r3(Dc[y, META_WORDS:].mean()) for y in LEAD_ROWS],
                                   "row1_words": [r3(x) for x in Dc[1, :META_WORDS]]}
    json.dump(out, open(run / "blank_rows.json", "w"), indent=1)

    L = [f"{run.name} form {form}: settings word +0x18 = 76 / 4 (RAM only), conditions from {args.settle} s after each poke"]
    for C in out["conditions"]:
        t, p = C.get("timing", {}), C.get("picture", {})
        L.append(f"[{C['index']}] w18={C['w18']} from {C['start_s']} s for {C['seconds']} s: capture {t.get('capture_ms_camera')} ms "
                 f"({t.get('capture_hz')} Hz); median picture {t.get('median_picture_ms')} ms = {t.get('median_fps')} fps; "
                 f"mean no-shutter {t.get('mean_fps_no_shutter')}; gaps {t.get('picture_gaps_captures')}; t37 {t.get('type37_per_s')}/s "
                 f"{t.get('type37_spacing_captures')}; flat-fields at {t.get('flat_fields')} ({t.get('flat_field_ms')} ms); "
                 f"jumps {t.get('counter_jumps')} ({t.get('missed_pct')} %), stalls {t.get('stalls')}, timeouts {t.get('read_timeouts')}")
        if p:
            L.append(f"    pictures {p['frames']} (temporal run {p['temporal_run']}): mean {p['mean']}, spatial sd {p['spatial_sd']}, "
                     f"per-frame spatial sd {p['per_frame_spatial_sd']}, temporal sd {p['temporal_sd_mean']} (median {p['temporal_sd_median']}), "
                     f"row pattern {p['row_pattern_sd']}, col pattern {p['col_pattern_sd']}, row-mean temporal {p['row_mean_temporal_sd']}, "
                     f"frame-mean temporal {p['frame_mean_temporal_sd']}")
            L.append(f"    dark cols 326-341: mean {p['dark_cols_mean']}, spatial sd {p['dark_cols_spatial_sd']}, temporal sd {p['dark_cols_temporal_sd']}; "
                     f"cols 320-325 mean {p['cols_320_325_mean']}; lead rows " + "; ".join(
                         f"{y}: {d['mean']}/{d['spatial_sd']}/{d['temporal_sd']}" for y, d in p["lead_rows"].items()))
        L.append(f"    header hw5 by type: {C['header_hw5_by_type']}")
        if C.get("other_types"):
            L.append(f"    other types: {C['other_types']}")
    if "diff" in out:
        d = out["diff"]
        L.append(f"mean(4) - mean(76): image mean {d['image_mean']}, sd {d['image_sd']}, dark cols {d['dark_cols_mean']}; "
                 f"row0 words {d['row0_words']}; row1 words {d['row1_words']}")
    if "diff_centred" in out:
        d = out["diff_centred"]
        L.append(f"centred (w1 + w3) / 2 - w2: image mean {d['image_mean']}, sd {d['image_sd']}, row-means sd {d['row_means_sd']}, "
                 f"col-means sd {d['col_means_sd']}, dark cols {d['dark_cols_mean']} (sd {d['dark_cols_sd']}), lead rows {d['lead_rows_mean']}, "
                 f"row1 words {d['row1_words']}")
    L.append("(row 0 words 1, 3-4 are the frame counter and 8-15 time stamps: they differ by time, not by the setting)")
    L.append(f"images: {imgdir}")
    open(run / "blank_rows.txt", "w").write("\n".join(L) + "\n")
    print("\n".join(L))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
