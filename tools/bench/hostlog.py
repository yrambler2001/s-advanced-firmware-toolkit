#!/usr/bin/env python3
"""Log the Mac's CPU load once a second, on the clock frames.csv uses (time.monotonic_ns).

    python3 tools/bench/hostlog.py <out.csv> <seconds>

Columns: t_mono_ns, us, sy, id (iostat's user / system / idle %, whole machine), load1. Start it
next to measure.sh and copy the file into the run as hostlog.csv; gap_analyze.py then compares the
host's busy share with the lateness and the misses per window.
"""
import os
import signal
import subprocess
import sys
import time

out = open(sys.argv[1], "w")
out.write("t_mono_ns,us,sy,id,load1\n")
p = subprocess.Popen(["iostat", "-n", "0", "-w", "1"], stdout=subprocess.PIPE, text=True)


def stop(*_):
    p.kill()
    sys.exit(0)


signal.signal(signal.SIGTERM, stop)
signal.signal(signal.SIGINT, stop)
end = time.monotonic() + float(sys.argv[2])
for line in p.stdout:
    f = line.split()
    if len(f) >= 6 and f[0].isdigit():
        us, sy, idle = f[-6:-3]
        out.write(f"{time.monotonic_ns()},{us},{sy},{idle},{os.getloadavg()[0]:.2f}\n")
        out.flush()
    if time.monotonic() > end:
        p.kill()
        break
