#!/usr/bin/env python3
"""One Markdown table over several runs' summary.json files.

    python3 tools/bench/table.py output/bench/<run> [<run> ...]
"""
from __future__ import annotations

import json
import sys
from pathlib import Path


def g(d, *path, default="-"):
    for k in path:
        if not isinstance(d, dict) or k not in d:
            return default
        d = d[k]
    return d


def row(run: Path) -> list:
    S = json.load(open(run / "summary.json"))
    meta = json.load(open(run / "run.json")) if (run / "run.json").exists() else {}
    if "error" in S:
        return [run.name, S["form"], "-", meta.get("in_flight", "-"), meta.get("probe", "-"), S["error"]] + [""] * 14
    p, t37, ctr = S["pictures"], S["type37"], S["counter"]
    caps = " ".join(f"{k}x{v}" for k, v in p["hist_captures"].items())
    t37c = " ".join(f"{k}x{v}" for k, v in t37["hist_captures"].items())
    probe = S.get("probe", {})
    w18 = "/".join(sorted({k.split("/")[0] for k in probe.get("w18_values", {})})) or "76"
    variant = (f"{'fix' if meta.get('fix') else '-'}; "
               f"{meta.get('early_credit', 'off') if meta.get('early_credit', 'off') != 'off' else 'credit after frame'}; "
               f"+0x18 {w18}")
    split = " / ".join(f"{k} {v['pct']}" for k, v in S.get("miss_by_credit_delay_ms", {}).items())
    integ = S.get("integrity", {})
    odd = sum(v for k, v in integ.get("chunks_hist", {}).items() if str(k) != "13")
    integrity = f"{odd} odd, {sum(integ.get('unknown_types', {}).values())} bad type, {integ.get('counter_steps_le0', '-')} back" if integ else "-"
    cancels = (probe["cancel_count_first_last"][1] - probe["cancel_count_first_last"][0]) if probe else "-"
    return [
        run.name, S["form"], variant, S.get("in_flight", "-"), meta.get("probe", "-"),
        f"{p['intervals_ms']['median']} ms / **{p['headline_median_fps']}**",
        f"{g(S, 'pictures_no_shutter', 'mean_fps')}",
        f"{p['mean_fps_over_steady']}",
        caps,
        f"{t37['per_second']}/s; {t37c}; max {t37['longest_without_ms']} ms",
        f"{len(S['shutter_events'])}",
        f"{ctr['jumps']} ({ctr['missed_pct_of_captures']} %)",
        split or "-",
        ", ".join(f"{k.split()[0] if not k.startswith('host') else 'read stall'} {v}" for k, v in ctr.get("jump_cause_hist", {}).items()) or "-",
        f"{probe.get('row_restarts_seen', '-')}",
        f"{cancels}",
        f"{len(S['stalls'])} / {len(S['read_timeouts'])}",
        f"{S['capture']['camera_clock_median_ms']}",
        integrity,
        f"{S['per_second_pictures']['median']} ({S['per_second_pictures']['min']}-{S['per_second_pictures']['max']})",
    ]


HEAD = ["run", "form", "fix; credit; +0x18", "in flight", "probe", "median picture interval / fps", "mean fps, no shutter",
        "mean fps, steady", "picture gaps (captures x n)", "type 37: rate; spacing (captures x n); longest gap",
        "shutter events", "counter jumps (missed %)", "missed % by credit delay (ms)", "jump causes", "row restarts (probe)", "latch cancels",
        "stalls / timeouts", "capture ms (camera)", "frames: odd chunks, bad type, counter back", "pictures per s, median (min-max)"]


def main() -> int:
    runs = [Path(a) for a in sys.argv[1:]]
    print("| " + " | ".join(HEAD) + " |")
    print("|" + "---|" * len(HEAD))
    for r in runs:
        print("| " + " | ".join(str(c) for c in row(r)) + " |")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
