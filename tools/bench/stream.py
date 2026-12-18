#!/usr/bin/env python3
"""Stream the HT-201 (Seek Pro-type protocol, 342x260) on IP mode 8 and log every frame.

    tools/bench/.venv/bin/python tools/bench/stream.py --seconds 120 --out DIR [--credit-delay-ms N]

The init is the Pro init the website's seek-fps checker sends (e2e/lib/bench/seek-fps/
camera.ts sendInit, Swift `seek`): vendor control requests to interface 0. Each frame:
one ImageData credit (0x53, 0x15B58 halfwords), then bulk INs on 0x81 until its 177,840 bytes are in (one transfer per device TD). The
credit goes out right after the previous frame's last byte (plus
--credit-delay-ms, to imitate a slow host).

DIR/frames.csv, one row per received frame:
  t_mono_ns   host arrival of the frame's last byte (time.monotonic_ns(), system-wide;
              probe.py uses the same clock)
  first_ns    arrival of its first chunk; credit_ns when its credit was sent
  chunks      bulk transfers it took (the device sends one per TD, each ending short)
  type        header halfword 2 (3 picture, 37/0x25 reference, 1/6/39 ... shutter, flat-field)
  fc          the camera's sensor frame counter, header halfwords 3-4
  cam_us      the camera's capture time stamp (us since its rate epoch), halfwords 12-15
  line_mean   header halfword 5
  nbytes      bytes received
  crc         crc32 of the pixel body (after the 2 header lines): equal on consecutive pictures = frozen
DIR/stream.json: the init, counts, timeouts (each with time) and the end reason.

  max_gap_us  the longest wait between two of its chunks (host side)
Each frame comes as one bulk transfer per device TD (20 lines, 13,680 B, ending short).
The device has 4 such line buffers and frees one only when the host has read its TD
(FW-V1 src/isr.c pinint_ring_process), so how the host reads matters:
  --in-flight 1  one bulk IN at a time, synchronous (pyusb), like the seek-fps checker
  --in-flight N  N bulk INs kept queued (python-libusb1, asynchronous)
A frame read that times out (--timeout-ms) is logged as a stall; the credit is then re-sent
(--no-recover to stop instead) so a stalled stream shows up and the run goes on.

--early-credit MODE (with --in-flight N > 1): the host credits ahead instead of after each frame.
  first-chunk  the next frame's credit goes out when the current frame's first chunk arrives
               (FW-V1 sec. 19.6's 'early' host: before the frame's last chunk is read)
  spare        two credits outstanding at all times: one spare beyond the frame in flight
  Each credit time is queued and a frame takes the oldest one, so credit_ns stays the credit
  that frame consumed (it then precedes the previous frame's last byte). Stock 3.10.1.25 cancels
  on a credit that finds its latch at 1, so an early credit misaligns the stream there; the
  transfer fix (code_patch.py) counts it (latch 1 -> 2). Without the fix, use it only as a short
  check, then power-cycle.

--chunk-log (asynchronous host only): also write DIR/chunks.csv, one row per bulk transfer:
  frame (the frames.csv row it belongs to, 0-based), k (its index in the frame), t_ns (callback time,
  as t_mono_ns), nbytes, loop_ns (when the libusb event wait that delivered it was entered: a
  t_ns far after the chunk's due time with an early loop_ns means the host program was waiting, not busy)
  and DIR/credits.csv: frame (the frames.csv row the credit is for), start_ns (= credit_ns), end_ns (when
  the ImageData control transfer returned). Off by default; the other files do not change.

--usb-port BUS-P1.P2... picks one camera when two are on the Mac (both enumerate as 289D:0011, e.g. the
  HT-201 on its custom firmware and a Compact PRO): libusb's bus number and port path, as
  --list-cameras prints them (e.g. 1-1.4). Without it, the first 289D:0011 found is used, as before.
"""
from __future__ import annotations

import argparse
import array
import csv
import json
import struct
import sys
import time
import zlib
from collections import deque
from pathlib import Path

import usb.core
import usb.util

from benchlib import PRO_PID, SEEK_VID

FRAME_BYTES = 177_840  # 342 x 260 x 2
LINE_BYTES = 342 * 2
CREDIT = bytes([0x58, 0x5B, 0x01, 0x00])  # 0x15B58 halfwords
OUT_T, IN_T = 0x41, 0xC1  # vendor, interface

REQ = {"GET_FIRMWARE_INFO": 0x4E, "GET_CHIP_ID": 0x36, "SET_OPERATION_MODE": 0x3C,
       "SET_IMAGE_PROCESSING_MODE": 0x3E, "IMAGE_DATA": 0x53, "INIT_54": 0x54,
       "INIT_55": 0x55, "INIT_56": 0x56}


def pro_init(out, inp, mode: int) -> list:
    """The checker's Pro init (camera.ts sendInit, isPro branch); returns the firmware info read.

    out(request, data) and inp(request, length) are vendor control requests to interface 0."""
    fw = bytes(inp(REQ["GET_FIRMWARE_INFO"], 4))
    inp(REQ["GET_CHIP_ID"], 12)
    o = lambda r, d: out(REQ[r], bytes(d))
    o("INIT_54", [1, 0, 0, 0])
    o("SET_OPERATION_MODE", [0, 0])
    o("INIT_56", [0x06, 0x00, 0x08, 0x00, 0x00, 0x00])
    o("INIT_55", [0x17, 0x00])
    o("INIT_56", [0x01, 0x00, 0x00, 0x06, 0x00, 0x00])
    o("INIT_56", [0x01, 0x00, 0x01, 0x06, 0x00, 0x00])
    a = b = 0
    while True:
        o("INIT_56", [0x02, 0x00, b, a, 0x00, 0x00])
        if b < 0xE0:
            b += 0x20
        else:
            b = 0
            a += 1
        if a == 0x09 and b == 0xE0:
            break
    o("INIT_55", [0x15, 0x00])
    o("SET_IMAGE_PROCESSING_MODE", [mode, 0x00])
    o("SET_OPERATION_MODE", [0x01, 0x00])
    return list(fw)


def port_path(bus: int, ports) -> str:
    return f"{bus}-" + ".".join(str(p) for p in (ports or ()))


def find_camera(usb_port: str | None = None):
    """The pyusb device: the first 289D:0011, or the one at usb_port (bus-p1.p2...)."""
    match = None if not usb_port else (lambda d: port_path(d.bus, d.port_numbers) == usb_port)
    return usb.core.find(idVendor=SEEK_VID, idProduct=PRO_PID, custom_match=match)


def wait_enumerated(wait_s: float, usb_port: str | None = None) -> None:
    end = time.monotonic() + wait_s
    while find_camera(usb_port) is None:
        if time.monotonic() > end:
            raise SystemExit(f"stream: no {SEEK_VID:04x}:{PRO_PID:04x} camera on the bus")
        time.sleep(0.25)


class FrameSink:
    """Assembles chunks into frames and writes one CSV row per frame."""

    def __init__(self, path: Path, raw_path: Path | None = None, raw_windows=(), start_ns: int = 0,
                 chunk_dir: Path | None = None):
        self.f = open(path, "w", newline="")
        # --chunk-log: per-transfer and per-credit timing (chunks.csv, credits.csv)
        self.cf = self.cw = self.kf = self.kw = None
        self.loop_ns = 0
        if chunk_dir is not None:
            self.cf = open(chunk_dir / "chunks.csv", "w", newline="")
            self.cw = csv.writer(self.cf)
            self.cw.writerow(["frame", "k", "t_ns", "nbytes", "loop_ns"])
            self.kf = open(chunk_dir / "credits.csv", "w", newline="")
            self.kw = csv.writer(self.kf)
            self.kw.writerow(["frame", "start_ns", "end_ns"])
        self.w = csv.writer(self.f)
        self.w.writerow(["t_mono_ns", "first_ns", "credit_ns", "type", "fc", "cam_us", "line_mean",
                         "nbytes", "chunks", "max_gap_us", "crc", "raw"])
        # Raw frames: every non-picture frame, and pictures inside the windows (s from start).
        self.raw = open(raw_path, "wb") if raw_path else None
        self.raw_windows = raw_windows
        self.start_ns = start_ns
        self.raw_n = 0
        self.buf = bytearray(FRAME_BYTES)
        self.n = 0
        self.credit_q: deque = deque()  # early-credit mode: credit times, oldest first
        self.new_frame(0)

    def new_frame(self, credit_ns: int) -> None:
        self.pos = self.chunks = self.first_ns = self.last_ns = self.max_gap = 0
        self.credit_ns = credit_ns

    def add(self, data, t: int) -> bool:
        """Add one chunk; True when the frame is complete (and written)."""
        k = min(len(data), FRAME_BYTES - self.pos)
        if self.cw is not None:
            self.cw.writerow([self.n, self.chunks, t, len(data), self.loop_ns])
        self.buf[self.pos:self.pos + k] = data[:k]
        if self.chunks == 0:
            self.first_ns = t
            if self.credit_q:
                self.credit_ns = self.credit_q.popleft()
        else:
            self.max_gap = max(self.max_gap, t - self.last_ns)
        self.last_ns = t
        self.pos += k
        self.chunks += 1
        if self.pos < FRAME_BYTES:
            return False
        h = struct.unpack_from("<16H", self.buf, 0)
        fc = (h[3] << 16) | h[4]
        cam_us = (h[12] << 48) | (h[13] << 32) | (h[14] << 16) | h[15]
        crc = zlib.crc32(memoryview(self.buf)[2 * LINE_BYTES:])
        raw = -1
        if self.raw is not None:
            ts = (t - self.start_ns) / 1e9
            if h[2] != 3 or any(a <= ts < b for a, b in self.raw_windows):
                self.raw.write(self.buf)
                raw = self.raw_n
                self.raw_n += 1
        self.w.writerow([t, self.first_ns, self.credit_ns, h[2], fc, cam_us, h[5], self.pos, self.chunks,
                         self.max_gap // 1000, f"{crc:08x}", raw])
        self.n += 1
        if self.n % 50 == 0:
            self.f.flush()
        credit_ns = self.credit_ns
        self.new_frame(credit_ns)  # a chunk that follows at once starts the next frame
        return True

    def log_credit(self, start_ns: int, end_ns: int) -> None:
        if self.kw is not None:
            self.kw.writerow([self.n, start_ns, end_ns])

    def close(self) -> None:
        self.f.close()
        for f in (self.cf, self.kf):
            if f is not None:
                f.close()
        if self.raw is not None:
            self.raw.close()


def run_sync(args, sink: FrameSink, info: dict) -> tuple[str, list]:
    """One bulk IN at a time (pyusb), the seek-fps checker's way."""
    dev = find_camera(args.usb_port)
    try:
        dev.get_active_configuration()
    except usb.core.USBError:
        dev.set_configuration()
    usb.util.claim_interface(dev, 0)
    out = lambda r, d: dev.ctrl_transfer(OUT_T, r, 0, 0, d, 1000)
    inp = lambda r, n: dev.ctrl_transfer(IN_T, r, 0, 0, n, 1000)
    info["firmware_info"] = pro_init(out, inp, args.mode)
    info["init_end_ns"] = time.monotonic_ns()
    chunk = array.array("B", bytes(32768))
    stalls, end_reason = [], "time"
    info["stream_start_ns"] = start = sink.start_ns = time.monotonic_ns()
    deadline = start + int(args.seconds * 1e9)
    try:
        while time.monotonic_ns() < deadline:
            if args.credit_delay_ms:
                time.sleep(args.credit_delay_ms / 1000)
            credit_ns = time.monotonic_ns()
            out(REQ["IMAGE_DATA"], CREDIT)
            sink.new_frame(credit_ns)
            try:
                while True:
                    k = dev.read(0x81, chunk, args.timeout_ms if sink.chunks == 0 else 1000)
                    if sink.add(memoryview(chunk)[:k], time.monotonic_ns()):
                        break
            except usb.core.USBTimeoutError:
                stalls.append({"t_mono_ns": time.monotonic_ns(), "credit_ns": credit_ns, "after_frame": sink.n,
                               "bytes": sink.pos})
                print(f"stream: frame read timed out ({len(stalls)}) after {sink.n} frames", file=sys.stderr)
                if args.no_recover:
                    end_reason = "timeout"
                    break
    except KeyboardInterrupt:
        end_reason = "interrupted"
    except usb.core.USBError as e:
        end_reason = f"usb error: {e}"
    for _ in range(3):
        try:
            out(REQ["SET_OPERATION_MODE"], bytes([0, 0]))
        except usb.core.USBError:
            pass
    usb.util.release_interface(dev, 0)
    usb.util.dispose_resources(dev)
    return end_reason, stalls


def run_async(args, sink: FrameSink, info: dict) -> tuple[str, list]:
    """N bulk INs kept queued (python-libusb1): the device never waits for a host read."""
    import usb1

    ctx = usb1.USBContext()
    h = None
    for d in ctx.getDeviceList(skip_on_error=True):
        if (d.getVendorID(), d.getProductID()) == (SEEK_VID, PRO_PID) and (
                not args.usb_port or port_path(d.getBusNumber(), d.getPortNumberList()) == args.usb_port):
            h = d.open()
            break
    if h is None:
        raise SystemExit("stream: cannot open the camera")
    h.claimInterface(0)
    out = lambda r, d: h.controlWrite(OUT_T, r, 0, 0, d, 1000)
    inp = lambda r, n: h.controlRead(IN_T, r, 0, 0, n, 1000)
    info["firmware_info"] = pro_init(out, inp, args.mode)
    info["init_end_ns"] = time.monotonic_ns()
    state = {"done": False, "last_data": 0, "error": None}

    def on_transfer(tr):
        st = tr.getStatus()
        if st == usb1.TRANSFER_COMPLETED:
            t = time.monotonic_ns()
            state["last_data"] = t
            n = tr.getActualLength()
            if n and sink.add(tr.getBuffer()[:n], t):
                state["done"] = True
        elif st not in (usb1.TRANSFER_TIMED_OUT, usb1.TRANSFER_CANCELLED):
            state["error"] = f"transfer status {st}"
        if st != usb1.TRANSFER_CANCELLED and not state.get("stopping"):
            tr.submit()

    transfers = []
    for _ in range(args.in_flight):
        tr = h.getTransfer()
        tr.setBulk(0x81, 32768, callback=on_transfer, timeout=0)
        tr.submit()
        transfers.append(tr)
    stalls, end_reason = [], "time"
    info["stream_start_ns"] = start = sink.start_ns = time.monotonic_ns()
    deadline = start + int(args.seconds * 1e9)
    if args.early_credit != "off":
        try:
            end_reason = early_loop(args, sink, state, ctx, out, stalls, deadline, info)
        except KeyboardInterrupt:
            end_reason = "interrupted"
    try:
        while args.early_credit == "off" and time.monotonic_ns() < deadline and not state["error"]:
            if args.credit_delay_ms:
                time.sleep(args.credit_delay_ms / 1000)
            credit_ns = time.monotonic_ns()
            sink.new_frame(credit_ns)
            state["done"] = False
            out(REQ["IMAGE_DATA"], CREDIT)
            sink.log_credit(credit_ns, time.monotonic_ns())
            limit = time.monotonic_ns() + args.timeout_ms * 1_000_000
            while not state["done"]:
                sink.loop_ns = time.monotonic_ns()
                ctx.handleEventsTimeout(0.05)
                now = time.monotonic_ns()
                if now > limit and sink.chunks == 0 or sink.chunks and now - sink.last_ns > 1e9:
                    stalls.append({"t_mono_ns": now, "credit_ns": credit_ns, "after_frame": sink.n, "bytes": sink.pos})
                    print(f"stream: frame read timed out ({len(stalls)}) after {sink.n} frames", file=sys.stderr)
                    break
            if stalls and stalls[-1]["credit_ns"] == credit_ns and args.no_recover:
                end_reason = "timeout"
                break
        if state["error"]:
            end_reason = state["error"]
    except KeyboardInterrupt:
        end_reason = "interrupted"
    state["stopping"] = True
    for _ in range(3):
        try:
            out(REQ["SET_OPERATION_MODE"], bytes([0, 0]))
        except usb1.USBError:
            pass
    for tr in transfers:
        try:
            tr.cancel()
        except usb1.USBError:
            pass
    t_end = time.monotonic() + 1
    while any(tr.isSubmitted() for tr in transfers) and time.monotonic() < t_end:
        ctx.handleEventsTimeout(0.05)
    h.releaseInterface(0)
    h.close()
    ctx.close()
    return end_reason, stalls


def early_loop(args, sink: FrameSink, state: dict, ctx, out, stalls: list, deadline: int, info: dict) -> str:
    """Credit ahead (--early-credit): first-chunk or spare (see the module doc)."""
    sent = 0
    last_credit = time.monotonic_ns()
    info["credits_sent"] = 0
    while time.monotonic_ns() < deadline and not state["error"]:
        while True:
            outstanding = sent - sink.n
            if args.early_credit == "spare":
                want = outstanding < 2
            else:  # first-chunk
                want = outstanding < 1 or (outstanding < 2 and sink.chunks > 0)
            if not want:
                break
            last_credit = time.monotonic_ns()
            sink.credit_q.append(last_credit)
            out(REQ["IMAGE_DATA"], CREDIT)
            sent += 1
        ctx.handleEventsTimeout(0.01)
        now = time.monotonic_ns()
        if now - max(state["last_data"], last_credit) > args.timeout_ms * 1_000_000:
            stalls.append({"t_mono_ns": now, "credit_ns": last_credit, "after_frame": sink.n, "bytes": sink.pos})
            print(f"stream: frame read timed out ({len(stalls)}) after {sink.n} frames", file=sys.stderr)
            if args.no_recover:
                return "timeout"
            sink.credit_q.clear()
            sink.new_frame(0)
            sent = sink.n  # credit afresh: a credit that finds the latch at 2 resyncs (the fix's cancel path)
    info["credits_sent"] = sent
    return state["error"] or "time"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--seconds", type=float, default=120)
    ap.add_argument("--out", help="output directory (required unless --list-cameras)")
    ap.add_argument("--mode", type=int, default=8, help="IP mode (default 8, Normal)")
    ap.add_argument("--in-flight", type=int, default=1, help="bulk INs kept queued (1: synchronous, as the checker)")
    ap.add_argument("--credit-delay-ms", type=float, default=0.0)
    ap.add_argument("--timeout-ms", type=int, default=2000)
    ap.add_argument("--no-recover", action="store_true", help="stop at the first frame timeout")
    ap.add_argument("--early-credit", choices=("off", "first-chunk", "spare"), default="off",
                    help="credit ahead (asynchronous host only; see above)")
    ap.add_argument("--chunk-log", action="store_true",
                    help="also write DIR/chunks.csv and DIR/credits.csv (asynchronous host, credit after frame)")
    ap.add_argument("--usb-port", help="the camera's bus and port path (BUS-P1.P2...), see --list-cameras")
    ap.add_argument("--list-cameras", action="store_true", help="print every 289D:0011 with its --usb-port and exit")
    ap.add_argument("--wait-s", type=float, default=15, help="wait this long for the camera to enumerate")
    ap.add_argument("--raw-windows", default="",
                    help="save raw frames to DIR/frames.raw (177,840 B each, the frames.csv 'raw' column indexes "
                         "them): every non-picture frame, and pictures in these windows, e.g. '30-45,120-135' "
                         "(seconds from the stream start)")
    args = ap.parse_args()
    if not args.list_cameras and not args.out:
        ap.error("--out is required")
    if args.list_cameras:
        for d in usb.core.find(find_all=True, idVendor=SEEK_VID, idProduct=PRO_PID):
            print(port_path(d.bus, d.port_numbers), f"address {d.address}")
        return 0

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    wait_enumerated(args.wait_s, args.usb_port)
    info = {"vid_pid": f"{SEEK_VID:04x}:{PRO_PID:04x}", "mode": args.mode, "in_flight": args.in_flight,
            "credit_delay_ms": args.credit_delay_ms, "timeout_ms": args.timeout_ms,
            "init_start_ns": time.monotonic_ns()}
    windows = [tuple(float(x) for x in w.split("-")) for w in args.raw_windows.split(",") if w.strip()]
    if args.chunk_log and (args.in_flight <= 1 or args.early_credit != "off"):
        ap.error("--chunk-log needs --in-flight > 1 and --early-credit off")
    sink = FrameSink(out / "frames.csv", out / "frames.raw" if windows else None, windows,
                     chunk_dir=out if args.chunk_log else None)
    if args.early_credit != "off" and args.in_flight <= 1:
        ap.error("--early-credit needs --in-flight > 1")
    info["early_credit"] = args.early_credit
    info["chunk_log"] = args.chunk_log
    info["usb_port"] = args.usb_port
    run = run_sync if args.in_flight <= 1 else run_async
    end_reason, stalls = run(args, sink, info)
    sink.close()
    info.update({"stream_end_ns": time.monotonic_ns(), "frames": sink.n, "stalls": stalls, "end_reason": end_reason})
    with open(out / "stream.json", "w") as f:
        json.dump(info, f, indent=1)
    print(f"stream: {sink.n} frames in {(info['stream_end_ns'] - info['stream_start_ns']) / 1e9:.1f} s, "
          f"in flight {args.in_flight}, {len(stalls)} timeout(s), end: {end_reason}", file=sys.stderr)
    return 0 if end_reason in ("time", "interrupted") else 1


if __name__ == "__main__":
    sys.exit(main())
