# Frame-rate bench for the HT-201 (custom sensor firmware 3.10.1.25)

These scripts measure what frame rate the HT-201's firmware delivers to a Mac, and why. They work on
the stock table and on three frame-rate table forms (A, B and D). Each form is written into the
running firmware's RAM, never into flash, so a power cycle brings back the stock image.

| File | What it does |
| --- | --- |
| `measure.sh <form> <seconds>` | One run, end to end. It power-cycles the camera, starts the app, runs `boot-firmware`, RAM-patches the form, starts the probe, streams and writes the summary. It ends with the camera back in the USB bootloader. |
| `forms.json` | The forms as `{offset, before, after}` edits against stock (the format of `host/shared/patch-map.json`), each form's image SHA-256, and the probe addresses with their source cites. |
| `ram_patch.py <form>` | Halts the core briefly and checks guard bytes and that the starting form is the one expected (stock unless `--from`). It writes, reads back and resumes. It refuses on any mismatch. `--identify` names the live form without halting. |
| `probe.py` | Polls the capture state over J-Link without halting the core (at most 20 Hz): the sensor counter, row and substep, `pending_count`, the dispatch byte, the stream latch, the loss-of-sync cancel count and time, and the IP mode. `--once` prints one poll. |
| `stream.py` | The host. It sends the Pro init that the website's seek-fps checker sends, in IP mode 8, then one ImageData credit per frame. It logs every frame to `frames.csv`. |
| `analyze.py <run>` | Per-frame interval statistics: `summary.json` and `summary.txt`. |
| `table.py <run>...` | A Markdown table over several runs. |

## Setup

```sh
python3 -m venv tools/bench/.venv
tools/bench/.venv/bin/pip install pylink-square pyusb libusb1
```

This needs the SEGGER J-Link software (`libjlinkarm`), Homebrew `libusb`, the rp2040 USB power switch
checkout (`SWITCH_DIR`; the camera is on channel `CAM_CH`, default 2) and `npm ci` in this repository.
The J-Link must be wired to the camera.

## Run

```sh
tools/bench/measure.sh stock 120                # stock, 4 bulk INs in flight, probe at 20 Hz
tools/bench/measure.sh D 120                    # form D in RAM
tools/bench/measure.sh D 120 --in-flight 1      # one read at a time, as the seek-fps checker reads
tools/bench/measure.sh stock 120 --no-probe     # to check what the probe costs
python3 tools/bench/table.py output/bench/*/
```

Each run writes `output/bench/<UTC>-<form>[-label]/`, which is gitignored. It holds:

- `frames.csv`: one row per frame. The columns are the host arrival time (`time.monotonic_ns`),
  the credit time, the type, the camera counter, the camera time stamp, the chunks and the longest
  gap between chunks, and a CRC of the body (to find frozen pictures).
- `probe.csv`: the J-Link polls, on the same clock as `frames.csv`.
- `stream.json`, `run.json`, `ram_patch.json`, `measure.log`.
- `summary.json` and `summary.txt`.

The bench is shared. `measure.sh` refuses to start while `pgrep -fl -i "jlink|seek-fps|usbcmd|switch.js|picotool"`
finds anything.

## What the summary reports

**The headline.** It is the median picture-to-picture interval, as fps (the owner's rule). The summary
also gives the intervals' count, mean, min, max, p5, p25, p75, p95 and p99. It gives histograms in
5 ms bins and in captures (from the camera counter).

**The other numbers:**

- **Shutter events.** These are intervals with a shutter or flat-field frame (any type other than 3
  or 37) inside. Each one is listed with its start, its length and the types inside it. The interval
  statistics are given again without them.
- **Type 37.** The summary gives the intervals that span a type-37 frame. It also gives the type-37
  cadence and the longest stretch without one.
- **Counter jumps.** These are steps of the camera counter that are larger than the form's table gives.
  The summary gives each jump's transition, its position in the loop and the probe samples around it.
- **Stalls.** These are intervals over 3 x the median that are not shutter events. The summary lines
  them up with the probe log.
- **Other numbers.** The summary also gives the capture period from the camera's own clock, and the
  host timing (the credit delay and the chunk gaps). Per-second picture counts are a secondary
  figure.

## Firmware facts used here

Source: FW-V1 `targets/compact_pro_3_10_1_25`, and `docs/FPS_SCAN_CUSTOM_SENSOR.md` sections 12, 14.5
and 18.

- **The flat copy.** The decrypted image runs as a flat copy at `0x10000000`. Rows 20 to 25 read back
  over J-Link equal the image bytes at `0x10000000 + offset`.
- **The probe addresses.** They are confirmed by the image's literal pools; see `forms.json` `probe`.
  `cmd_ImageData`'s pool (`0x1008384C` to `0x10083858`) holds the latch (`0x100039B4`), the dispatch
  byte (`0x10001684`), the cancel count (`0x100028A0`) and the cancel time (`0x1000289C`).
- **One frame is 13 bulk transfers.** A frame comes as one bulk transfer per 20-line batch (13,680 B,
  ending with a short packet). The capture has 4 line buffers (`src/isr.c` `pinint_ring_process`,
  `channel_index & 3`). A buffer is freed only when the host has read the transfer that carries it.
- **A host that falls behind costs captures.** If the host falls about three batches behind the
  sensor readout, the next batch finds no free buffer. `write_ptr = 0` then gives the worker an empty
  record (`target_sensor_capture.c`: `transfer_mode = 1`, `pending_count = 2`). The next publish
  captures are not armed, and the row restarts at substep 0.
- **What the probe shows.** It catches this as `pending_count` 2, then 1, then 0, with the latch at 1:
  the credit was there.
