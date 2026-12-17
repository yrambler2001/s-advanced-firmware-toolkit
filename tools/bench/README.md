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
| `regs.py` | Reads the CGU and the firmware's RAM settings pages over J-Link without halting. These two are safe while the camera streams. Other blocks are opt-in (`--only`); read one at a time. |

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
tools/bench/measure.sh D-no37 120               # TEST form only (no type-37 frame), see below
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

## Results, 2026-12-17

The HT-201 ran 3.10.1.25 (stock flash `5e90e272`). Each form was in RAM only. Every run was 120 s
with the camera still, in IP mode 8, on a Mac (Python host). "If" is the number of bulk INs in flight.

| form | if | probe | median interval -> fps | mean fps, no shutter | picture gaps (captures x n) | type 37 per s; spacing (captures x n); longest gap | counter jumps (missed %) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| stock | 4 | on | 143.49 ms -> **6.97** | 6.91 | 2x711 3x4 4x3 5x1 10x19 | 1.74; 8x196, 9-12x7; 864 ms | 8 (0.73 %) |
| stock | 4 | off | 143.49 ms -> **6.97** | 6.92 | 2x714 3x1 4x5 10x19 | 1.73; 8x197, 9-10x6; 717 ms | 6 (0.67 %) |
| A | 4 | on | 71.99 ms -> **13.89** | 10.99 | 1x857 **2x269** 3-5x16 10-12x19 | 2.63; 5x272, 6-10x14; 721 ms | 21 (2.13 %) |
| B | 4 | on | 71.78 ms -> **13.93** | 12.25 | 1x1104 2x167 3-4x4 10x19 | 1.73; 8x195, 9-11x8; 789 ms | 8 (0.67 %) |
| D | 4 | on | 71.76 ms -> **13.94** | 13.04 | 1x1278 2x78 3-4x8 10x18 | 0.93; 16x80, **18-26x10**; 1865 ms | 14 (1.40 %) |
| D | 16 | on | 71.77 ms -> **13.93** | 13.15 | 1x1288 2x78 3x2 10-11x19 | 0.95; 16x85, 17-23x7; 1650 ms | 9 (0.55 %) |
| stock | 1 | on | 143.50 ms -> **6.97** | 6.75 | 2x675 4x23 10-13x19 | 1.69; 8x171, 9-12x26; 861 ms | 26 (3.04 %) |
| stock | 1 | off | 143.50 ms -> **6.97** | 6.73 | 2x671 3-4x26 10-13x19 | 1.68; 8x173, 10-14x24; 1004 ms | 27 (3.23 %) |
| A | 1 | on | 72.34 ms -> **13.82** | 10.82 | 1x834 2x253 3-5x28 10-13x19 | 2.57; 5x253, 6-11x29; 787 ms | 34 (3.84 %) |
| D | 1 | on | 71.76 ms -> **13.94** | 12.58 | 1x1208 2x67 3-4x36 10-14x18 | 0.87; 16x51, **17-27x33**; 1941 ms | 41 (4.87 %) |
| stock again | 4 | on | 143.49 ms -> **6.97** | 6.90 | 2x711 3-6x7 10-11x19 | 1.74; 8x195, 9-11x8; 811 ms | 8 (0.79 %) |

**What held in every run:**

- **The capture period.** The camera clock gave 71.737 ms per capture (13.94 Hz). The emulator
  gives 56.56 ms (17.68 Hz).
- **The flat-field.** About every 5 s it took 10 captures (718 ms), with frame types
  37, 6, 1, 39, 37. There were 18 to 19 flat-fields per 120 s.
- **The latch cancel count** stayed 0. There were no read timeouts, and the stream never stopped.
- **The probe never halted the core.** With the probe off, the run gave the same median and the same
  jump count.

**What the runs show:**

- **Why stock reads about 7 fps.** Stock publishes a picture every 2 captures, and the real capture
  is 71.7 ms, not the emulator's 56.6 ms: 2 x 71.7 ms = 143.5 ms, or 6.97 fps.
- **Why A's readout jumps.** One picture interval in four spans the type-37 frame and is 2 captures
  (143.5 ms). The other three are 1 capture (71.8 ms). A per-interval readout therefore swings
  between 13.9 and 7.0 fps.
- **B and D are steadier.** The 2-capture gap comes once per 8 captures in B and once per 16 in D.
- **Why counter jumps happen.** Each jump is a publish the firmware did not arm, followed by a row
  restart. The probe sees `pending_count` 2, then 1, then 0, with the latch at 1 (the credit was
  there): 24 of 26, 28 of 34 and 37 of 41 jumps with 1 in flight. The cause is the host. Most jumps
  follow a frame during which the host stopped reading for 25 to 55 ms, which starved the 4 line
  buffers. A credit later than the ~20 ms blanking also loses a 1-capture publish.
- **D's caveat is real on a host.** A row restart stretches D's 16-capture loop. With 1 in flight, 33
  of 84 loops were stretched, and type 37 came 0.87 per second with gaps up to 1.94 s. With a host
  that queues the whole frame, 7 of 92 loops were stretched (0.95 per second, up to 1.65 s).

**The website's seek-fps checker on the same camera, as a cross-check.** It reads one bulk IN at a
time and processes each frame in JavaScript before it sends the next credit. Over 5 s each run:

- Stock: per-second medians 5.0 to 6.9 fps. It received 35 frames, where the table gives about 43.6:
  about 80 %.
- D: per-second medians 11.0 to 13.7 fps. It received 48 frames, where a capture rate of 13.94
  gives 69.7: about 69 %.

## Follow-up, 2026-12-17: what sets the 71.74 ms capture period

**Does the type-37 capture take longer? No.** Every capture lasts 71.736 to 71.737 ms by the camera's
own clock, in every run. That holds at type-37 rates from 0.87 to 2.63 per second, and it includes the
captures into and out of the type-37 frame.

`D-no37` in `forms.json` is a TEST form, never a patch candidate. It turns row 20 into a picture
capture (class 0xFFFF, step `100301`), so no type-37 frame is published, and it removes the frame
that the SDK's mode 5 needs. Over 120 s, with 16 bulk INs in flight:

- the capture period stayed 71.737 ms;
- the median picture interval was 71.74 ms (13.94 fps), and the mean was 13.88 fps without shutter
  events;
- the picture gaps were 1 capture x 1477, 2 x 6, and 8 to 9 x 19 (the flat-fields).

So 9 / 18 fps cannot come from the frame program. The capture period is the limit.

**What sets the period: the sensor, through settings word +0x18.**

- **The sensor clocks the capture.** SGPIO is clocked from sensor pin SGPIO10, and pin interrupts
  mark the frame start and the rows. No MCU timer paces capture. The sensor's master clock CLK0 comes
  from PLL0AUDIO through BASE_OUT_CLK. Read live: CTRL `0x06002814`, MDIV `0x0F`, NP_DIV `0x01`. This
  is the same CLK0 code as in 4.9.2.0 (FW-V1 `clocks.c`, `gpio.c`).
- **The settings page.** Each frame, the firmware shifts the 64-byte settings page out to the
  sensor. 3.10.1.25's `load_settings_or_default` (FW-V1 `targets/compact_pro_3_10_1_25/src/helpers.c:355-358`)
  forces word +0x18 to **76** on both pages. 4.9.2.0 forces it to **4** (`compact_pro_9hz_4_9_2_0/src/helpers.c:336`).
  The live RAM pages (0x10003C24) hold 76.
- **The arithmetic.** The row time is 213.5 µs: the emulator's `SENSOR_ROW_US`, and 240 rows took
  51.2 ms here from first chunk to last. (260 + 76) rows x 213.5 µs = 71.74 ms, the measured period.
  (260 + 4) x 213.5 µs = 56.4 ms, against the Compact PRO's 56.56 ms.
- **INFERRED:** +0x18 is a count of blank rows that the sensor adds to each frame. That it alone sets
  the difference is not tested: writing it would change a sensor setting.
- **The pages themselves.** The real decrypted pages equal flash region 10 (0x80000), which the
  emulator's WHAT-IF stand-in also uses. The one exception: the real page 1 has word 6 = `0x10C6`
  where page 0 has `0x0422`.
- **PLL1.** Live PLL1_CTRL is `0x06070000` (XTAL, M=8, N=1, P=1, not direct, FBSEL=0). By UM10503's
  non-integer formula that is a 48 MHz core, while the source targets 96 MHz. This is not resolved,
  and it does not affect the period.
