#!/usr/bin/env python3
"""Summarise one bench run: per-frame intervals, shutter events, type-37 cadence,
camera counter jumps, stalls, and the J-Link probe log on the same clock.

    python3 tools/bench/analyze.py RUN_DIR [--form D]

Reads RUN_DIR/frames.csv (stream.py), RUN_DIR/stream.json and, if present,
RUN_DIR/probe.csv (probe.py) and RUN_DIR/run.json (measure.sh). Writes
RUN_DIR/summary.json and RUN_DIR/summary.txt. Standard library only.

Terms:
- picture: a type-3 frame; reference: type 37 (0x25); any other type is a
  shutter / flat-field frame (1, 4, 6, 38, 39, 40 ...).
- capture: one sensor frame; the header counter (halfwords 3-4) counts them.
- The steady window starts at the first type-37 frame (before it: boot rows).
- A shutter event is a picture-to-picture interval with a shutter-type frame in it.
- A counter jump is a step of the camera counter between two received frames that
  is larger than the form's table program gives (forms.json: every steady capture
  publishes in A, B and D; in stock a picture follows a picture 2 captures on).
- A stall is a picture interval over 3x the median that is not a shutter event.
"""
from __future__ import annotations

import argparse
import csv
import json
import statistics
from collections import Counter
from pathlib import Path

PICTURE, REFERENCE = 3, 37
GAP_MS = 25  # a chunk gap over this inside a frame is a host read stall (device pacing: ~10 ms)
HERE = Path(__file__).resolve().parent


def pct(xs, p):
    if not xs:
        return None
    xs = sorted(xs)
    k = (len(xs) - 1) * p / 100
    lo, hi = int(k), min(int(k) + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def stats_ms(xs):
    """xs in ns -> stats in ms."""
    if not xs:
        return {"count": 0}
    ms = [x / 1e6 for x in xs]
    out = {"count": len(ms), "median": statistics.median(ms), "mean": statistics.fmean(ms),
           "min": min(ms), "max": max(ms)}
    for p in (5, 25, 75, 95, 99):
        out[f"p{p}"] = pct(ms, p)
    return {k: (round(v, 3) if isinstance(v, float) else v) for k, v in out.items()}


def hist(values, width):
    c = Counter(int(v // width) * width for v in values)
    return {f"{k:g}": c[k] for k in sorted(c)}


def load_frames(run: Path):
    rows = []
    with open(run / "frames.csv") as f:
        for r in csv.DictReader(f):
            rows.append({"t": int(r["t_mono_ns"]), "first": int(r.get("first_ns") or 0),
                         "credit": int(r["credit_ns"]), "type": int(r["type"]), "fc": int(r["fc"]),
                         "cam_us": int(r["cam_us"]), "crc": r["crc"],
                         "gap_us": int(r.get("max_gap_us") or 0)})
    return rows


def load_probe(run: Path):
    p = run / "probe.csv"
    if not p.exists():
        return []
    with open(p) as f:
        return [{k: int(v) for k, v in r.items()} for r in csv.DictReader(f)]


def expected_step(fdef: dict, prev_type: int, cur_type: int) -> int:
    """Captures from one received frame to the next in the steady loop (forms.json pictureStep:
    the HT-201's stock table publishes a picture every 2nd capture)."""
    if prev_type == PICTURE and cur_type == PICTURE:
        return fdef.get("pictureStep", 1)
    return 1


def analyze(run: Path, form: str) -> dict:
    from benchlib import load_forms
    forms = load_forms()
    fdef = forms["forms"].get(form, {})
    loop = fdef.get("capturesPerLoop")
    frames = load_frames(run)
    stream = json.load(open(run / "stream.json"))
    probe = load_probe(run)
    t0 = stream["stream_start_ns"]
    S = {"form": form, "run": run.name, "in_flight": stream.get("in_flight", 1), "frames_received": len(frames),
         "stream_seconds": round((stream["stream_end_ns"] - t0) / 1e9, 3),
         "end_reason": stream.get("end_reason"), "read_timeouts": stream.get("stalls", [])}
    S["types_all"] = dict(sorted(Counter(f["type"] for f in frames).items()))
    first_ref = next((i for i, f in enumerate(frames) if f["type"] == REFERENCE), None)
    if first_ref is None and fdef.get("type37PerLoop", 1) == 0:
        # a form with no type-37 frame: the steady loop starts after the boot flat-field (type 39)
        b39 = next((i for i, f in enumerate(frames) if f["type"] == 39), None)
        first_ref = next((i for i, f in enumerate(frames) if f["type"] == PICTURE and (b39 is None or i > b39)), None)
    if first_ref is None:
        S["error"] = "no type-37 frame: no steady loop reached"
        return S
    W = frames[first_ref:]
    rel = lambda t: round((t - t0) / 1e9, 3)
    S["steady"] = {"start_s": rel(W[0]["t"]), "frames": len(W), "seconds": round((W[-1]["t"] - W[0]["t"]) / 1e9, 3),
                   "types": dict(sorted(Counter(f["type"] for f in W).items())),
                   "boot_frames_before": first_ref}

    # capture period, from the camera's counter and clock
    per = [(b["cam_us"] - a["cam_us"]) / (b["fc"] - a["fc"]) for a, b in zip(W, W[1:])
           if b["fc"] > a["fc"] and b["cam_us"] > a["cam_us"]]
    fc_span = W[-1]["fc"] - W[0]["fc"]
    host_span = W[-1]["t"] - W[0]["t"]
    cap = {"camera_clock_median_ms": round(statistics.median(per) / 1000, 3) if per else None,
           "host_clock_ms": round(host_span / fc_span / 1e6, 3) if fc_span else None,
           "captures": fc_span}
    cap["capture_hz"] = round(1000 / cap["camera_clock_median_ms"], 3) if cap["camera_clock_median_ms"] else None
    S["capture"] = cap

    # picture-to-picture intervals, each with what lies between
    pics = [i for i, f in enumerate(W) if f["type"] == PICTURE]
    ivals = []
    for a, b in zip(pics, pics[1:]):
        between = [W[k]["type"] for k in range(a + 1, b)]
        ivals.append({"t0": W[a]["t"], "t1": W[b]["t"], "dt": W[b]["t"] - W[a]["t"],
                      "dfc": W[b]["fc"] - W[a]["fc"], "between": between,
                      "frozen": W[a]["crc"] == W[b]["crc"]})
    all_dt = [v["dt"] for v in ivals]
    shutter = [v for v in ivals if any(t not in (PICTURE, REFERENCE) for t in v["between"])]
    ref_span = [v for v in ivals if v not in shutter and REFERENCE in v["between"]]
    plain = [v for v in ivals if not v["between"]]
    no_shutter = [v for v in ivals if v not in shutter]
    med = statistics.median(all_dt) if all_dt else None
    S["pictures"] = {
        "count": len(pics),
        "headline_median_fps": round(1e9 / med, 3) if med else None,
        "mean_fps_over_steady": round((len(pics) - 1) / ((W[pics[-1]]["t"] - W[pics[0]]["t"]) / 1e9), 3) if len(pics) > 1 else None,
        "intervals_ms": stats_ms(all_dt),
        "hist_5ms": hist([d / 1e6 for d in all_dt], 5),
        "hist_captures": dict(sorted(Counter(v["dfc"] for v in ivals).items())),
        "frozen_pairs": sum(v["frozen"] for v in ivals),
    }
    ns_dt = [v["dt"] for v in no_shutter]
    S["pictures_no_shutter"] = {
        "intervals_ms": stats_ms(ns_dt),
        "median_fps": round(1e9 / statistics.median(ns_dt), 3) if ns_dt else None,
        "mean_fps": round(1e9 / statistics.fmean(ns_dt), 3) if ns_dt else None,
        "hist_5ms": hist([d / 1e6 for d in ns_dt], 5),
        "hist_captures": dict(sorted(Counter(v["dfc"] for v in no_shutter).items())),
    }
    S["shutter_events"] = [{"start_s": rel(v["t0"]), "length_ms": round(v["dt"] / 1e6, 1), "captures": v["dfc"],
                            "types_inside": v["between"]} for v in shutter]
    S["intervals_spanning_type37"] = {"intervals_ms": stats_ms([v["dt"] for v in ref_span]),
                                      "hist_captures": dict(sorted(Counter(v["dfc"] for v in ref_span).items()))}
    S["intervals_adjacent_pictures"] = {"intervals_ms": stats_ms([v["dt"] for v in plain]),
                                        "hist_captures": dict(sorted(Counter(v["dfc"] for v in plain).items()))}

    # type-37 cadence
    refs = [f for f in W if f["type"] == REFERENCE]
    rdt = [b["t"] - a["t"] for a, b in zip(refs, refs[1:])]
    rdfc = [b["fc"] - a["fc"] for a, b in zip(refs, refs[1:])]
    longest = max(rdt + [W[-1]["t"] - refs[-1]["t"]]) if refs else None
    S["type37"] = {"count": len(refs), "per_second": round(len(refs) / (host_span / 1e9), 3) if host_span else None,
                   "intervals_ms": stats_ms(rdt), "hist_captures": dict(sorted(Counter(rdfc).items())),
                   "expected_captures": loop, "longest_without_ms": round(longest / 1e6, 1) if longest else None}

    # camera counter between consecutive received frames (any type)
    jumps = []
    last_ref_fc = None
    last_shutter_t = None
    for a, b in zip(W, W[1:]):
        if a["type"] == REFERENCE:
            last_ref_fc = a["fc"]
        if a["type"] not in (PICTURE, REFERENCE):
            last_shutter_t = a["t"]
        step = b["fc"] - a["fc"]
        exp = expected_step(fdef, a["type"], b["type"])
        in_ffc = a["type"] not in (PICTURE, REFERENCE) or b["type"] not in (PICTURE, REFERENCE)
        if step > exp and not in_ffc:
            pos = (a["fc"] - last_ref_fc) if last_ref_fc is not None else None
            near = [p for p in probe if a["t"] - 50_000_000 <= p["t_mono_ns"] <= b["t"]]
            jumps.append({"t_s": rel(b["t"]), "t_mono_ns": b["t"], "step": step, "excess": step - exp,
                          "transition": f"{a['type']}->{b['type']}", "loop_pos": pos,
                          "host_credit_ms_after_prev": round((b["credit"] - a["t"]) / 1e6, 3),
                          "prev_frame_max_chunk_gap_ms": round(a["gap_us"] / 1000, 2),
                          "probe": [{k: q[k] for k in ("row", "substep", "latch", "dispatch", "pending", "frame_valid", "cancel_count", "flags14") if k in q}
                                    for q in near][:8],
                          "s_after_shutter": round((a["t"] - last_shutter_t) / 1e9, 2) if last_shutter_t else None})
    for j in jumps:
        # A host that stops reading for longer than ~3 line batches (4 buffers, a batch every
        # ~4 ms) starves the capture: an empty record, pending_count 2, the next publish missed.
        # A credit later than the blanking (~20 ms) misses a publish one capture on.
        if j["prev_frame_max_chunk_gap_ms"] > GAP_MS:
            j["cause"] = "host read stall in the previous frame"
        elif j["host_credit_ms_after_prev"] > 15:
            j["cause"] = "late credit"
        else:
            j["cause"] = "unexplained"
    steps = Counter(b["fc"] - a["fc"] for a, b in zip(W, W[1:]))
    missed = sum(j["excess"] for j in jumps)
    S["counter"] = {
        "steps_all_pairs": dict(sorted(steps.items())),
        "jumps": len(jumps), "missed_captures": missed,
        "missed_pct_of_captures": round(100 * missed / fc_span, 3) if fc_span else None,
        "jump_hist_excess": dict(sorted(Counter(j["excess"] for j in jumps).items())),
        "jump_cause_hist": dict(Counter(j["cause"] for j in jumps)),
        "jump_transition_hist": dict(Counter(j["transition"] for j in jumps)),
        "jump_loop_pos_hist": dict(sorted(Counter(j["loop_pos"] for j in jumps).items(), key=lambda kv: (kv[0] is None, kv[0] or 0))),
        "jumps_within_2s_of_shutter": sum(1 for j in jumps if j["s_after_shutter"] is not None and j["s_after_shutter"] <= 2),
        "jump_list": jumps[:200],
        "frames_per_capture": round(len(W) / fc_span, 4) if fc_span else None,
        "expected_frames_per_capture_steady": round((fdef["picturesPerLoop"] + fdef.get("type37PerLoop", 1)) / loop, 4) if loop else None,
    }

    # host timing
    turn = [b["credit"] - a["t"] for a, b in zip(frames, frames[1:])]
    xfer = [f["t"] - f["first"] for f in frames if f["first"]]
    gaps = [f["gap_us"] * 1000 for f in W]
    S["host"] = {"in_flight": stream.get("in_flight", 1), "credit_after_last_byte_ms": stats_ms(turn),
                 "frame_transfer_ms": stats_ms(xfer), "max_chunk_gap_per_frame_ms": stats_ms(gaps),
                 f"frames_with_chunk_gap_over_{GAP_MS}ms": sum(1 for g in gaps if g > GAP_MS * 1e6)}

    # per-second totals (secondary)
    secs = Counter(int((W[i]["t"] - W[0]["t"]) // 1_000_000_000) for i in pics)
    full = [secs.get(s, 0) for s in range(int(host_span // 1_000_000_000))]
    S["per_second_pictures"] = {"median": statistics.median(full) if full else None,
                                "min": min(full) if full else None, "max": max(full) if full else None}

    # stalls, lined up with the probe
    stalls = []
    if med:
        for v in no_shutter:
            if v["dt"] > 3 * med:
                ps = [p for p in probe if v["t0"] <= p["t_mono_ns"] <= v["t1"]]
                stalls.append({"start_s": rel(v["t0"]), "length_ms": round(v["dt"] / 1e6, 1), "captures": v["dfc"],
                               "types_inside": v["between"],
                               "probe_cancel_count": sorted({p["cancel_count"] for p in ps}),
                               "probe_latch": sorted({p["latch"] for p in ps}),
                               "probe_rows": [(p["row"], p["substep"]) for p in ps][:40]})
    S["stalls"] = stalls

    # probe log
    if probe:
        P = [p for p in probe if W[0]["t"] <= p["t_mono_ns"] <= W[-1]["t"]] or probe
        cc = [p["cancel_count"] for p in probe]
        incs = [{"t_s": rel(b["t_mono_ns"]), "cancel_count": b["cancel_count"], "cancel_time_ms": b["cancel_time_ms"]}
                for a, b in zip(probe, probe[1:]) if b["cancel_count"] != a["cancel_count"]]
        restarts = []
        for a, b in zip(P, P[1:]):
            if a["row"] == b["row"] and b["substep"] < a["substep"] and loop and 0 < b["sgpio_fc"] - a["sgpio_fc"] < loop:
                restarts.append({"t_s": rel(b["t_mono_ns"]), "row": a["row"], "substep": f"{a['substep']}->{b['substep']}",
                                 "captures": b["sgpio_fc"] - a["sgpio_fc"]})
        span = (probe[-1]["t_mono_ns"] - probe[0]["t_mono_ns"]) / 1e9
        S["probe"] = {
            "polls": len(probe), "hz": round(len(probe) / span, 2) if span else None,
            "read_us_median": statistics.median(p["read_us"] for p in probe),
            "read_us_max": max(p["read_us"] for p in probe),
            "halted_polls": sum(p["halted"] for p in probe),
            "cancel_count_first_last": [cc[0], cc[-1]], "cancel_increments": incs[:50],
            "latch_values": dict(sorted(Counter(p["latch"] for p in P).items())),
            "rows_seen": dict(sorted(Counter(p["row"] for p in P).items())),
            "row_restarts_seen": len(restarts), "row_restart_list": restarts[:50],
            "ffc_interval_index_first_last": [P[0]["interval_index"], P[-1]["interval_index"]],
            "sgpio_fc_rate_hz": round((P[-1]["sgpio_fc"] - P[0]["sgpio_fc"]) / ((P[-1]["t_mono_ns"] - P[0]["t_mono_ns"]) / 1e9), 3) if len(P) > 1 else None,
            "ip_mode": sorted({p["ip_mode"] for p in P}),
        }
    return S


def text(S: dict) -> str:
    if "error" in S:
        return f"{S['run']} form {S['form']}: {S['error']}\n"
    p, ns, c, t37, ctr = S["pictures"], S["pictures_no_shutter"], S["capture"], S["type37"], S["counter"]
    iv = p["intervals_ms"]
    L = [f"run {S['run']}  form {S['form']}  in flight {S['in_flight']}  {S['stream_seconds']} s, steady from {S['steady']['start_s']} s ({S['steady']['seconds']} s)",
         f"HEADLINE median picture interval {iv['median']} ms -> {p['headline_median_fps']} fps",
         f"  pictures {p['count']}; intervals ms: mean {iv['mean']} min {iv['min']} p5 {iv['p5']} p25 {iv['p25']} p75 {iv['p75']} p95 {iv['p95']} p99 {iv['p99']} max {iv['max']}",
         f"  mean fps over steady {p['mean_fps_over_steady']}; frozen pairs {p['frozen_pairs']}",
         f"  interval histogram (captures: count) {p['hist_captures']}",
         f"  interval histogram (5 ms bins) {p['hist_5ms']}",
         f"no shutter events: median {ns['intervals_ms'].get('median')} ms ({ns['median_fps']} fps), mean {ns['intervals_ms'].get('mean')} ms ({ns['mean_fps']} fps), max {ns['intervals_ms'].get('max')} ms",
         f"shutter events {len(S['shutter_events'])}: " + "; ".join(f"{e['start_s']}s {e['length_ms']}ms {e['captures']}cap {e['types_inside']}" for e in S["shutter_events"][:12]),
         f"intervals spanning type 37: {S['intervals_spanning_type37']['intervals_ms'].get('count')}, median {S['intervals_spanning_type37']['intervals_ms'].get('median')} ms, captures {S['intervals_spanning_type37']['hist_captures']}",
         f"type 37: {t37['count']} ({t37['per_second']}/s), spacing ms median {t37['intervals_ms'].get('median')} min {t37['intervals_ms'].get('min')} max {t37['intervals_ms'].get('max')}, captures {t37['hist_captures']} (program {t37['expected_captures']}), longest without {t37['longest_without_ms']} ms",
         f"capture period: camera clock {c['camera_clock_median_ms']} ms ({c['capture_hz']} Hz), host clock {c['host_clock_ms']} ms; {c['captures']} captures",
         f"counter: steps {ctr['steps_all_pairs']}; jumps beyond the program {ctr['jumps']} ({ctr['missed_captures']} captures, {ctr['missed_pct_of_captures']} %), excess hist {ctr['jump_hist_excess']}, causes {ctr['jump_cause_hist']}, transitions {ctr['jump_transition_hist']}, loop position {ctr['jump_loop_pos_hist']}, within 2 s of shutter {ctr['jumps_within_2s_of_shutter']}",
         f"frames per capture {ctr['frames_per_capture']} (program, steady {ctr['expected_frames_per_capture_steady']})",
         f"stalls (>3x median, not shutter) {len(S['stalls'])}: " + "; ".join(f"{s['start_s']}s {s['length_ms']}ms cancel {s['probe_cancel_count']}" for s in S["stalls"][:10]),
         f"read timeouts {len(S['read_timeouts'])}; end {S['end_reason']}",
         f"host: credit after last byte ms median {S['host']['credit_after_last_byte_ms'].get('median')} max {S['host']['credit_after_last_byte_ms'].get('max')}; transfer ms median {S['host']['frame_transfer_ms'].get('median')}; longest chunk gap per frame ms median {S['host']['max_chunk_gap_per_frame_ms'].get('median')} p99 {S['host']['max_chunk_gap_per_frame_ms'].get('p99')} max {S['host']['max_chunk_gap_per_frame_ms'].get('max')}, frames with a gap > {GAP_MS} ms {S['host'][f'frames_with_chunk_gap_over_{GAP_MS}ms']}",
         f"per-second pictures (secondary): median {S['per_second_pictures']['median']} min {S['per_second_pictures']['min']} max {S['per_second_pictures']['max']}"]
    if "probe" in S:
        pr = S["probe"]
        L.append(f"probe: {pr['polls']} polls {pr['hz']} Hz, read {pr['read_us_median']} us (max {pr['read_us_max']}), halted {pr['halted_polls']}, "
                 f"cancel count {pr['cancel_count_first_last']}, latch {pr['latch_values']}, row restarts seen {pr['row_restarts_seen']}, "
                 f"capture rate {pr['sgpio_fc_rate_hz']} Hz, FFC index {pr['ffc_interval_index_first_last']}")
    return "\n".join(L) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("run", type=Path)
    ap.add_argument("--form", help="the table form in RAM (default: run.json's)")
    args = ap.parse_args()
    form = args.form
    if not form and (args.run / "run.json").exists():
        form = json.load(open(args.run / "run.json")).get("form")
    S = analyze(args.run, form or "stock")
    with open(args.run / "summary.json", "w") as f:
        json.dump(S, f, indent=1)
    t = text(S)
    with open(args.run / "summary.txt", "w") as f:
        f.write(t)
    print(t, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
