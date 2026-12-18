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
| `blank_rows_test.py` | A **sensor-setting TEST**, RAM only. It polls like `probe.py` and, on a schedule, sets settings word +0x18 (0x10003C3C and 0x10003C7C) to 4 or 76. No other value or word is accepted, and +0x1A is never written. A power cycle restores 76. Use it through `measure.sh --poke-schedule`. |
| `blank_rows_analyze.py <run>` | Splits a `blank_rows_test` run at the poke times. It gives each condition's timing (through `analyze.py`) and its picture statistics from the raw frames, and writes the mean-frame and difference images to `<run>/images/`. |
| `profile-cpro-4.18.2.0.json` | A second profile: the Seek Compact PRO FF 4.18.2.0. It holds the probe fields and the native frame program, and it boots directly (no bl-jmp chain). Select it with `measure.sh --profile cpro-4.18.2.0` or `BENCH_PROFILE=cpro-4.18.2.0`. `forms.json` stays the HT-201 default. |
| `code_patch.py` | Puts the **transfer fix** (`transfer-fix.json`, five code edits from FW-V1) into the running firmware's RAM at the relocated runtime addresses. It halts the core and checks the relocation entry, the stock image's load copy, all five stock byte runs, and that no edited function is running or waiting to be returned to. It then writes all five, reads them back and resumes; if anything fails, it puts stock back. `--identify` reads without halting; `--dry-run` and `--revert` are also there. Use it through `measure.sh --fix`. |
| `transfer-fix.json` | The fix's edits (image offset, runtime address, stock and patched bytes, disassembly, purpose), copied from FW-V1 `emu/data/custom_sensor_transfer_fix.json`. |
| `regs.py` | Reads the CGU and the firmware's RAM settings pages over J-Link without halting. These two are safe while the camera streams. Other blocks are opt-in (`--only`); read one at a time. |
| `gap_analyze.py <run>...` | Drift-free lateness (the camera clock against the Mac's, fitted), each camera's credit deadline, chunk lateness (with `chunks.csv`), what the camera did while a chunk was late (with `devsample.csv`) and host load against misses (with `hostlog.csv`). See Follow-up 3. |
| `devsample.py` | Reads the HT-201's line-buffer states and the stream endpoint's queue head (dQH[3]) over J-Link, about every 4 ms, without halting (RAM only). `--w18 4` first does the +0x18 = 4 test write. |
| `cpuclk.py` | The core clock measured live from SysTick against the host clock; the CGU clock words and the NVIC priorities. Reads only, except that it switches on DWT CYCCNT if it is off. |
| `hostlog.py <out> <s>` | The Mac's CPU busy share once a second, on the frames.csv clock. |
| `interleave.sh [s] [sequence]` | Follow-up 4's session: the 4.18.2.0 board (outside the switch, `PORT_418`) and the HT-201 (`PORT_HT`) streamed in turn, every run with `--chunk-log --hostlog --no-probe`; the HT-201 gets its form and +0x18 = 4 before it streams. |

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

## Follow-up 2, 2026-12-17: settings word +0x18 = 4 in RAM (the owner's OK)

**The runs.** Each run streamed 360 s with 16 bulk INs in flight. The word was switched live:
76 → 4 → 76 → 4, 90 s each.

```sh
tools/bench/measure.sh stock 360 --in-flight 16 --poke-schedule 90:4,180:76,270:4 --raw-windows 40-60,130-150,220-240,310-330
tools/bench/.venv/bin/python tools/bench/blank_rows_analyze.py output/bench/<run>
```

**How the value reaches the sensor.** At every capture the worker copies the RAM page to the
outgoing page at 0x10009AA0 (`target_sensor_capture.c` RELOAD). `sgpio_frame_start` shifts that page
out to the sensor at every frame start (`isr_sgpio_start.c:105-121`). `load_settings_or_default`
runs only at boot, at mode-2 entry, after a memory upgrade and after MFi authentication. So a live
write takes effect within a capture or two, and nothing puts 76 back while the camera streams.

**What the frame shows.** Row 1 echoes the page. Its word 12 read `0x004C` under 76 and `0x0004`
under 4.

| run | +0x18 | capture (camera clock) | median picture interval | mean fps, no shutter | missed captures |
| --- | --- | --- | --- | --- | --- |
| stock | 76 | 71.737 ms | 143.49 ms = 6.97 fps | 6.96 | 0.08 / 0.17 % |
| stock | 4 | **56.364 ms** | 112.76 ms = **8.87 fps** | 8.43 / 8.59 | 5.2 / 3.2 % |
| D | 76 | 71.737 ms | 71.75 ms = 13.94 fps | 13.10 / 13.13 | 0.8 / 0.3 % |
| D | 4 | **56.365 ms** | 56.45-56.53 ms = **17.7 fps** | 14.86 / 15.04 | 11.8 / 10.7 % |

- **The period.** (260 + 4) rows x 213.5 µs = 56.364 ms. That is the Compact PRO 4.9.2.0 rate.
- **The blank rows carry no data.** The frame stays 260 lines (0x2B6B0 B). Nothing captures,
  counts, processes or sends the blank rows. The only other uses of the word are the echo check and
  the page shift.
- **Everything else stays the same.** The drift-centred difference, (window 1 + window 3) / 2 -
  window 2, gave the following.
  - Image mean: -0.4 counts (stock) and -13.9 (D), on a level of ~8100. The setting doesn't move it.
  - Temporal noise: 3.8-4.7 counts under both values.
  - Dark columns 326-341: within 1.5 counts.
  - hw5 (line 2's mean): 7277-7297 under both.
  - Type-37 and flat-field frame levels: they follow the same slow drift.
  - The flat-field schedule: it is set in milliseconds, so it doesn't change.
  - Per-pixel differences between windows track time, not the setting. For example, the same-setting
    pair 76 vs 76 differs by an s.d. of 1111, while the adjacent pair 76 vs 4 differs by 128.
- **One non-image change.** Row 3 is mostly zeros. Under 76 a few of its columns are nonzero in most
  frames; under 4 only the tag column 325 is.
- **What 76 buys: time for the host.** With 4, the blanking between frames is ~0.85 ms instead of
  ~16 ms. A publish 1 capture after the previous one needs the host's credit inside that gap.
  - In stock, every missed capture at 4 is a 37→3 or 3→37 step. None is a 2-capture step, and the
    probe never showed a buffer starving.
  - In D, which publishes every capture, 11-12 % of captures are missed. D's 16-capture type-37 loop
    stretched to as many as 37 captures, and the longest gap without type 37 was 2.1 s.
- **The images.** Each run's `<run>/images/` holds `mean_w18_76.png`, `mean_w18_4.png`,
  `diff_4_minus_76.png` and `diff_centred_4_minus_76.png`, plus 16-bit PGMs.

## Compact PRO FF 4.18.2.0 on the bench, 2026-12-17

**The board.** A Compact PRO board with a Spansion S25FL032P flash (JEDEC 01 02 15 4D; SR1 0x00, no
block protection).

- **Flashing.** I wrote the whole 4.18.2.0-FF dump with `tools/jlink/flash.sh <dump> 0x14000000`
  (7 ranges, 2 MB, differed; "Verify successful").
- **The check.** A halted read (`r`, `h`, `savebin` 4 MiB) was byte-identical to the dump.
- **Enumeration.** After a USB connection was reseated, the board enumerates as 289D:0011 at high
  speed.

**Read live (no halt), matching FW-V1 `targets/compact_pro_ff_18hz_4_18_2_0`:**

- **The image.** It runs as a flat copy at 0x10000000. Its decrypted image is `48f0ebfd`.
- **IP mode** 8.
- **The settings.** Page 0 (0x1000CB94): +0x18 = 4 (forced in `src/helpers.c:336`); +0x1A = 336.
- **The frame program.** Mode-8 row 20 (0x1000A660, `01 14 14 00 ffff 200301`) is count 1, loops to
  itself and publishes a type-3 picture on every capture. The 0xEEEE type-0x25 rows are never
  reached, so no type-37 frame comes.
- **The probe cells** are in the profile. 4.18 has no `cmd_ImageData` cancel count or time, no
  `pending_count` and no `frame_valid`.

| run (150 s, probe on) | capture | median | mean fps, no shutter | missed captures | jumps | flat-fields | stalls / timeouts |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4.18.2.0, 16 in flight | 56.561 ms | 17.67 fps | 16.25 | 7.2 % | 190, all 1 capture | 34 (every 2-4 s) | 0 / 0 |
| 4.18.2.0, 4 in flight | 56.561 ms | 17.67 fps | 16.17 | 7.6 % | 199 | 34 | 0 / 0 |
| HT-201 D, +0x18 = 4, 16 in flight | 56.365 ms | 17.7 fps | 14.9-15.0 | 10.7-11.8 % | all 1 capture | | 4-5 / 0 |

**How the miss rate depends on the credit delay.** Each row is a publish one capture after the
previous one, grouped by the host's credit delay after the frame's last byte.

| credit delay | < 0.25 ms | 0.25-0.5 ms | 0.5-1 ms | >= 2 ms |
| --- | --- | --- | --- | --- |
| 4.18.2.0 | 5.8-6.0 % | 8.3-9.0 % | 10.0-11.3 % | 50-52 % |
| HT-201 D at 4 | 7.2 % | 11.4-13.9 % | 15-16 % | 52-65 % |

**Reading:**

- **The same mechanism on both builds: host timing.** With 4 blank rows, the host's credit has to
  land inside ~0.85 ms of blanking.
- **The HT-201 misses more at the same delay** (INFERRED cause). A source diff points at:
  - its arm gate (endpoint busy, `pending_count`);
  - `cmd_ImageData`'s always-cancel-then-increment;
  - 4 line buffers against 4.18's 6.
- **The comparison is not exactly matched.** The HT-201 runs also saved raw frames and polled two
  more words.

## The transfer fix in RAM, 2026-12-17

**What was applied.** The five edits of FW-V1's transfer fix (`docs/FPS_SCAN_CUSTOM_SENSOR.md` sec. 19)
were written by `code_patch.py`. The camera was the HT-201 with stock `5e90e272` (`patch identify`).

- **Where.** At the runtime addresses 0x10080C14, 0x1008125C, 0x100837AA, 0x100837EE and 0x100837F8,
  that is, image offset + 0x1007C198. The startup copies image +0x4490..+0xC90C to 0x10080628:
  `g_startup_data_table2` entry 1 at image +0x2BC is {0x10004490, 0x10080628, 0x847C}. Entry 0, at
  +0x2B0, is {0x10000000, 0x10000000, 0x404}.
- **The checks before the write.** After `boot-firmware`, all five runtime runs held the stock bytes. The
  load copy at 0x10000000 + offset held them too.
- **The write.** It took one halt of about 1 s (the same as `ram_patch.py`), with the camera enumerated
  and before the host init. It read back right every time, and `--identify` showed `fix` while the
  camera streamed.

**The runs.** All were on the Mac host, form D, settings word +0x18 = 4 (`--poke-schedule 0:4,6:4`; the
probe saw 4/4 in every poll) or 76. The probe fields were the same in every run (`blank_rows_test.py`
at 20 Hz), and nothing was saved raw. Runs were 150 s; the ones marked (90 s) and (30 s) were shorter.
D and D + fix were interleaved. "Credit" is when the host sends the ImageData credit:

- after: after each frame's last byte;
- spare: two outstanding;
- first-chunk: when the frame's first chunk arrives.

| run | fix | credit | in flight | +0x18 | median fps | mean fps, no shutter | interval ms p5 / p95 / max | missed captures (jumps) | missed % by credit delay < 0.25 / 0.25-0.5 / 0.5-1 / >= 2 ms | type 37 per s; longest gap | stalls / timeouts | cancels | misaligned frames |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| D | - | after | 16 | 4 | 17.69 | 15.10 | 54.1 / 112.5 / 282 | 10.46 % (271) | 11.0 / 9.9 / 10.4 / 52.8 | 0.91; 2.20 s | 8 / 0 | 0 | 0 |
| D | fix | after | 16 | 4 | 17.68 | 14.82 | 54.2 / 112.7 / 225 | 12.17 % (320) | 9.1 / 12.1 / 17.3 / 69.1 | 0.87; 2.37 s | 8 / 0 | 0 | 0 |
| D | - | after | 16 | 4 | 17.66 | 14.77 | 53.8 / 112.7 / 225 | 12.37 % (324) | 12.6 / 12.0 / 17.7 / 52.4 | 0.85; 2.43 s | 7 / 0 | 0 | 0 |
| D | fix | after | 16 | 4 | 17.70 | 14.91 | 53.9 / 112.7 / 224 | 11.57 % (304) | 9.4 / 12.3 / 16.5 / 55.6 | 0.89; 2.03 s | 10 / 0 | 0 | 0 |
| D | - | after | 4 | 4 | 17.68 | 14.75 | 54.0 / 112.8 / 220 | 12.48 % (314) | 10.2 / 12.0 / 12.3 / 63.9 | 0.85; 2.60 s | 9 / 0 | 0 | 0 |
| D | fix | after | 4 | 4 | 17.67 | 14.81 | 54.0 / 112.7 / 221 | 11.99 % (304) | 9.8 / 12.0 / 15.6 / 58.7 | 0.88; 2.38 s | 14 / 0 | 0 | 0 |
| D | fix | **spare** | 16 | 4 | **17.74** | **16.78** | 50.5 / 109.6 / 128 | **0 (0)** | (every credit early) | 1.19; 0.92 s | 0 / 0 | 0 | 0 |
| D (90 s) | fix | **first-chunk** | 16 | 4 | **17.74** | **16.80** | 50.7 / 109.6 / 128 | **0 (0)** | (every credit early) | 1.20; 0.92 s | 0 / 0 | 0 | 0 |
| D | fix | spare | 4 | 4 | 17.74 | 16.56 | 50.4 / 112.4 / 390 | 1.18 % (14, 2-4 captures each) | (every credit early) | 1.17; 1.47 s | 10 / 0 | 0 | 0 |
| D (30 s) | **-** | first-chunk | 16 | 4 | - | - | - | - | - | none found | 1 timeout | **2** | **all 405** |
| stock (90 s) | fix | after | 16 | 76 | 6.97 | 6.97 | 137.7 / 149.5 / 170 | 0 | 0 / 0 / 0 / 0 | 1.74; 0.59 s | 0 / 0 | 0 | 0 |
| D (90 s) | fix | after | 16 | 76 | 13.94 | 13.23 | 65.4 / 137.3 / 195 | 0.16 % (2) | 0.2 / 0.2 / 0 / 0 | 0.96; 1.30 s | 0 / 0 | 0 | 0 |
| D (90 s) | fix | spare | 16 | 76 | 13.94 | 13.25 | 66.1 / 138.3 / 158 | 0 | (every credit early) | 0.96; 1.17 s | 0 / 0 | 0 | 0 |

**The references.**

- Compact PRO 4.18.2.0-FF: 7.2 % / 7.6 % missed at 16 / 4 in flight, median 17.67 fps, mean 16.25 / 16.17.
- Today's HT-201 D at +0x18 = 76: 0.3-0.8 % missed, mean 13.10-13.13.

Every capture ran at 56.365 ms (76 rows: 71.737 ms) by the camera clock. "Stalls" are intervals over 3x the
median: at +0x18 = 4 those are 3-capture gaps of about 170 ms. All run directories are under
`output/bench/20261217T13*`.

**What the runs show.**

- **The fix alone changes nothing for a host that credits after each frame.** Interleaved:
  - D missed 10.5-12.5 %, and D + fix 11.6-12.2 %;
  - the type-37 gaps stayed up to 2-2.6 s.

  So the fix alone does not reach 4.18's 7.2 %.
- **Why it changes nothing: the deadline and the host's latency.** `analyze.py` now puts each publish on the
  camera clock (`miss_by_credit_phase_ms`):
  - **The deadline.** Credits sent up to ~4 ms after a frame's fastest-seen last-byte time almost never
    miss, 5-9 ms rises from about 5 % to 75-90 %, and >= 10 ms always misses.
  - **The latency.** The Mac's last byte arrives a median 3.7-3.85 ms after that fastest time (p95 ~10 ms)
    in every +0x18 = 4 run but the first-chunk one (2.5 ms), with or without the fix. A credit can only follow the last byte, so about 11 %
    come too late.
  - **The latch.** Between the last chunk's decrement and the credit, the latch is 0. With the latch at 0,
    the relaxed arm gate has no credit to arm on.
  - **4.18.2.0 on the same measure.** It has the same deadline shape (5-9 ms), but a tighter latency: a
    median of 2.7 ms and a p95 of 7.6 ms. That fits its lower miss rate. Whether the extra HT-201 latency
    comes from the device or the host is not resolved. At +0x18 = 76 the median is 2.4 ms.
- **The fix with an early credit removes the misses.** At 16 in flight, both early modes gave:
  - 0 missed captures in 2,542 and 1,506 steady frames;
  - the latch at 2 in 99 % and 87 % of polls, and 0 cancels;
  - no misaligned or odd-chunk frames;
  - type 37 exactly every 16 captures (8 around a flat-field), with the longest gap 0.92 s;
  - a median of 17.74 fps and a mean of 16.8 without shutter events.

  That is better than 4.18.2.0 (7.2 %, 16.25).
- **An early credit without the fix breaks the stream, as the emulator showed.** In the 30 s check:
  - the cancel count went 0 -> 2, and every one of the 405 frames came misaligned (the header "type" read
    pixel values around 7700);
  - there was 1 read timeout;
  - the camera was power-cycled straight after.
- **Line-buffer starvation is left.** With an early credit and only 4 bulk INs queued, 1.18 % of captures
  were missed, in 2-4-capture losses. The probe saw `pending_count` 1 or 2 in 28 polls: records with no
  line buffer. The normal-credit runs at 4 in flight show the same (25-26 polls); 16 in flight shows none.
  That points at the original diff's items 2 and 3 (the pending block and the 4 line buffers), which the
  fix does not port. A host that keeps 16 reads queued avoids it.
- **At 76 nothing got worse.** Stock + fix had 0 missed, 6.97 fps. D + fix had 0.16 % missed and a mean
  of 13.23, against today's D at 76 with 0.3-0.8 % and 13.10-13.13.
- **Blank rows.** With the fix and an early-credit host, +0x18 = 4 is best: a 17.74 fps median and a 16.8
  mean, with no misses. At 76 it is 13.94 and 13.25. Without an early credit, 4 still has the higher mean
  (14.8-15.1 against 13.2), but with 11-12 % missed and 2+ s type-37 gaps.

```sh
tools/bench/measure.sh D 150 --in-flight 16 --poke-schedule 0:4,6:4 --fix --early-credit spare --label fix-w4-if16-spare
tools/bench/.venv/bin/python tools/bench/code_patch.py --identify   # stock / fix / mixed, no halt
```

**The end state.** The camera was power-cycled into the USB bootloader, with both switch channels on. A
read through the app afterwards (`app read`) was byte-identical to the morning backup:

- the whole flash: sha256 `a75aa0be8c739b24...`;
- the firmware area 0x30000-0x8FFFF: `e91a8427c73d2163...`.

## Follow-up 3, 2026-12-17: why the HT-201 misses more captures than 4.18.2.0 at 4 blank rows

The question: same Mac, same host (16 reads in flight, credit after each frame), same +0x18 = 4. The
4.18.2.0 board missed 7.2-7.6 % of captures, the HT-201 (form D) 10.5-12.5 %, with or without the
transfer fix. Tools: `gap_analyze.py` (drift-free lateness, the deadline, chunk lateness, camera
samples, host load), `stream.py --chunk-log` (`measure.sh --chunk-log`: chunks.csv, credits.csv),
`devsample.py`, `cpuclk.py`, `hostlog.py`.

**The answer, top to bottom.**

1. **The deadline (CONFIRMED).** A capture one after the previous frame is published only if the
   host's credit reaches the camera in time for the next capture's first record. On the camera clock,
   with the drift taken out, the deadline is sharp. 50 % are missed at a credit 4.6 ms after the
   previous frame's fastest last byte on the HT-201, in every run, and at 4.9 ms on 4.18. Credits
   0.2 ms before it almost never miss, and 0.2 ms after it nearly all do. The missed share equals
   the share of credits at or past the deadline: 4.18 8.9 / 8.5 %, HT-201 12.6 / 11.7 %
   (`20261217T115337Z`, `20261217T130834Z`).
2. **A missed capture is a late last chunk (CONFIRMED).** The host credits 0.2-0.3 ms (median) after
   the program sees the previous frame's last chunk. So a frame whose last chunk reaches the program
   about 4.3 ms or more after the fastest delivery loses the next capture.
3. **The HT-201 sends on time; the Mac hands the chunk over late (CONFIRMED for the HT-201).**
   - `devsample.py` read the capture's line buffers and the stream endpoint's queue head (dQH[3]
     at 0x100800C0) 34,376 times, about every 4 ms (`20261217T140828Z-D-devsample`).
   - While a chunk was more than 2 ms late at the host, the camera had already sent that batch and
     freed its buffer in 84.9 % of the samples. The rest were the next batch: sending (7.7 %), or
     done but not yet freed (7.3 %). A filled buffer was never waiting for submission (0.0 %), and a
     primed transfer was never left unread by the host (0 samples in the whole run).
   - Each batch keeps its buffer only ~0.5 ms of its 4.27 ms; there is a single dTD (0x10080360).
   - The Python thread was idle inside the libusb wait: a late last chunk came a median 9.5 ms after
     the wait began (`chunks.csv` loop_ns). The delay is in macOS between the USB controller and the
     callback.
4. **That host delay grows with host load (CONFIRMED on the HT-201).**
   - Over 300 s (`20261217T141620Z-D-w4-if16-hostlog`, 15 s windows), the host's CPU busy share
     correlates with lateness (Spearman 0.54) and with misses (0.47). In the quieter half (50 %
     busy), 11.9 % of last bytes were > 4 ms late and 14.7 % of publishes missed. In the busier half
     (61 %), 16.5 % and 18.9 %.
   - Same camera and form, four minutes apart: D at a load average of ~80 missed 19.5 % of captures
     (`20261217T140356Z`); `20261217T140828Z` missed 11.8 %.
5. **Why the 4.18 runs show less of that delay (INFERRED, not settled).**
   - Nothing on the host path depends on the camera. The two firmwares have the same USB
     descriptors (FW-V1 `usb_descriptors.c`, the same interfaces and endpoints), and the transfers
     and the host program are the same.
   - The 4.18 lateness sits at the low end of what the HT-201 showed. 4.18 had 8.1-8.7 % of last
     bytes > 4 ms late. One HT-201 run reached 8.1 % (B at 76 rows, 10:22 UTC, `20261217T102236Z`),
     and the other 22 asynchronous runs had 10.1-21.1 %. 10 of 141 HT-201 15 s windows were at or
     below 8.1 %, against a 4.18 window median of 8.1 %.
   - Both 4.18 runs fall within 6 minutes (11:53-11:59 UTC), and there is no host-load record for
     them. The pure host turnaround (callback to credit) was shorter then: p25 108-113 µs, against
     114-221 µs in the HT-201 runs. But across the HT-201 runs the turnaround does not predict the
     lateness (Spearman -0.24), so it does not show a quieter host either.
   - So the likeliest reason, by elimination, is a quieter host during the 4.18 runs. It is not
     proven; the interleaved session below settles it.
6. **The deadline comes 0.3 ms earlier on the HT-201 (CONFIRMED; its source INFERRED).**
   - The 4.18 capture is 56.561 ms, the HT-201's 56.365 ms. The 12-batch span from the first chunk
     to the last is the same, 51.2 ms (the batch 4.27 ms, the same row time), so 4.18's extra
     0.196 ms lies outside the data rows: more blanking before the next capture.
   - INFERRED: it comes from another sensor setting. 4.18's page has +0x1A = 336, the HT-201's 0.
   - What it is worth: with 4.18's deadline (4.9 ms), the HT-201's credits would miss 12.4 % instead
     of 13.6 %; with the HT-201's (4.6 ms), 4.18's would miss 9.9 % instead of 8.7 %. So the deadline
     is 1.2 of the 4.9 points. The other 3.7 points are the later host delivery in the HT-201 runs (4, 5).

**What it is not.**

- **The "latency gap" (3.7-3.85 ms against 2.7 ms median).** It is clock drift:
  - analyze.py measures each frame against the run's single fastest frame. The HT-201's crystal
    runs +37.5 ppm against the Mac and 4.18's -27.5 ppm, so over 147 s that floor ramps by 5.5 and
    4.0 ms;
  - with a fitted floor, the medians are 0.2-0.35 ms (HT-201) and 0.10 ms (4.18);
  - the "2.5 ms" first-chunk run and the "2.4 ms" runs at 76 rows were simply shorter (87-90 s).
- **Type 37 (CONFIRMED not the cause).**
  - D-no37 at 4 rows (`20261217T135855Z-D-no37-w4-if16-chunks`, 150 s, every capture a picture)
    missed 13.5 % of captures. The D runs right before and after missed 10.5-12.5 % (13:08-13:27)
    and 19.5 / 11.8 % (14:04 / 14:08).
  - D's miss share by loop position is flat, at 12-17 % for every position.
  - A type-37 frame's own last byte comes 0.4-0.6 ms later (median; handler 7 runs over its lines),
    but that touches 1 publish in 16.
- **The CPU clock (CONFIRMED 96 MHz).**
  - SysTick, which runs on the core clock (CSR = 7), counted 94.8 MHz against the Mac over 8 s of
    back-to-back reads (`cpuclk.py`; the error is from timing each read).
  - RVR + 1 = 960,000 = SystemCoreClock / 100, so the firmware also sets 96 MHz.
  - PLL1_CTRL 0x06070000 with BASE_M4_CLK 0x09000800 (PLL1) therefore runs at 96 MHz. The 48 MHz
    reading of UM10503's formula above is wrong for this chip.
  - DWT CYCCNT does not count on this board: it stayed at 0xED092E9A with CYCCNTENA set.
- **The HT-201's transfer path (CONFIRMED at 16 in flight).**
  - There is no backlog to remove (3 above), and the fix moved nothing.
  - The 4 against 6 line buffers, the retry count and the arm gate are not on the critical path
    here. At 4 in flight the README's buffer starvation still applies.
- **Where in the frame (CONFIRMED).**
  - Every chunk position is equally late: 10-15 % of each of the 13 chunks are > 4 ms late, and the
    fastest chunks are 4.27 ms apart.
  - A late last chunk is usually late on its own: the lateness started at chunk 12 in 218 of 331
    cases and at chunk 11 in 82.
  - Lateness is not locked to the camera's 10 ms SysTick or to 1 ms (flat over the phase), and it
    does not depend on whether the previous capture was missed.
- **The NVIC, read live (idle, after a stream).**
  - Priorities: TIMER2 0, PIN_INT0-3 1, USB0 3, TIMER1 and PendSV 5, SysTick 6, TIMER0 7.
  - Enabled at idle: USB0 and TIMER0-2.
  - The capture runs PIN_INT (1) → `pinint_ring_process` → PendSV (5) `sensor_capture_worker` →
    `usb_ep_submit_td`.

**Not settled without the 4.18 board.** It is not settled whether, under the same host load,
4.18's last chunks reach the program as late as the HT-201's. One session with both boards would
settle it:

1. 4.18 and HT-201 runs interleaved (A, B, A, B, A, B), 150 s each, all with `--chunk-log` and
   `hostlog.py`, and the same probe rate. Judge them with `gap_analyze.py`. If the lateness matches
   window for window, the gap is the host plus the 0.3 ms deadline.
2. A `devsample.py`-style run on 4.18. Its capture-state and dQH addresses must be taken from
   `targets/compact_pro_ff_18hz_4_18_2_0` first. It shows whether 4.18 also sends on time.
3. `cpuclk.py` on 4.18: its live CPU clock (SysTick).
4. 4.18's settings page words (+0x1A and the rest, RAM read only): which one adds the 0.196 ms.

## Follow-up 4, 2026-12-17: both cameras interleaved under the same host load

The question was Follow-up 3's open point 5: were the 4.18 runs less late only because the Mac was
quieter? The 4.18.2.0 board was plugged in next to the HT-201, and the two were streamed in turn.

**Answer: (a), CONFIRMED.** At the same host load, the two cameras see the same drift-free last-chunk
lateness and the same miss share. The earlier 4.18 figures (7.2-7.6 % of captures missed, 8.1-8.7 %
of last bytes > 4 ms late) came from a quieter host. Today they are 11.7-13.7 % and 12.7-13.8 %.
The gap was host load. The HT-201's earlier deadline is 0.1-0.2 ms in this session, and its effect
is within the noise here.

**The session (`interleave.sh`, 15:18-15:40 UTC).**

- Eight runs of 150 s: 4.18, HT-201 D-no37, 4.18, HT-201 D, 4.18, D-no37, 4.18, D.
- Every run: 16 reads in flight, a credit after each frame, `--chunk-log` and `hostlog.py`. There was
  no J-Link probe while streaming and nothing was saved raw.
- The HT-201 got its table form and +0x18 = 4 (RAM) through the J-Link before streaming
  (`--w18-once 4`; read back 4/4), and the J-Link was closed.
- While one camera streamed, the other was idle: the HT-201 in its bootloader, the 4.18 enumerated
  and not streaming.
- The 4.18 board was not power-cycled (`--no-power`). Each camera was picked by its port
  (`stream.py --usb-port`).

**The USB topology (ioreg).** The two cameras did not share a controller or a hub.

- HT-201: `1-1.4`, AppleT6000USBXHCI@01000000, then a 1a40:0101 USB 2.0 hub (the switch). That hub
  also carries the J-Link, a wireless microphone receiver and a mouse dongle.
- 4.18: `2-1.1.2.4`, AppleT6000USBXHCI@02000000, then three Genesys 05e3:0610 USB 2.1 hubs. They
  also carry the switch's RP2040 and a YubiKey, and that controller carries the USB 3 dock (LAN and
  two other devices).
- In the 11:53 runs, the 4.18 board was on the switch, the HT-201's path today. Its path differed
  this time and its lateness still matched, so the hub and the controller are not the variable either.

| run | camera | last byte > 4 ms late | missed publishes | missed captures | deadline (50 %) | host CPU busy | credit turnaround median |
| --- | --- | --- | --- | --- | --- | --- | --- |
| il1 `151840Z` | 4.18 | 12.7 % | 15.0 % | 11.7 % | 4.8 ms | 55 % | 316 µs |
| il2 `152112Z` | HT-201 D-no37 | 12.9 % | 14.4 % | 12.0 % | 4.7 ms | 52 % | 312 µs |
| il3 `152400Z` | 4.18 | 13.4 % | 15.8 % | 12.8 % | 4.8 ms | 59 % | 311 µs |
| il4 `152632Z` | HT-201 D | 13.0 % | 16.0 % | 13.6 % | 4.6 ms | 57 % | 320 µs |
| il5 `152920Z` | 4.18 | 13.8 % | 15.2 % | 13.3 % | 4.8 ms | 59 % | 318 µs |
| il6 `153152Z` | HT-201 D-no37 | 12.0 % | 14.5 % | 12.6 % | 4.6 ms | 55 % | 313 µs |
| il7 `153441Z` | 4.18 | 13.8 % | 16.6 % | 13.7 % | 4.8 ms | 56 % | 321 µs |
| il8 `153712Z` | HT-201 D | 15.1 % | 18.3 % | 15.8 % | 4.6 ms | 58 % | 318 µs |

The table's columns:

- **Late and missed publishes:** over the whole run.
- **Missed captures:** from analyze.py's summary.
- **Host CPU busy:** the mean over the run's 15 s windows (iostat, whole machine).

**Lateness against host load.** The 15 s windows of all eight runs, pooled by camera
(`gap_analyze.py ... --windows-csv`):

| host CPU busy | 4.18: late / missed (windows) | HT-201 D | HT-201 D-no37 |
| --- | --- | --- | --- |
| 40-50 % | - | 10.0 / 13.2 % (2) | 8.0 / 10.2 % (5) |
| 50-60 % | 13.0 / 15.2 % (25) | 13.1 / 16.5 % (10) | 13.5 / 15.2 % (9) |
| 60-70 % | 15.0 / 17.2 % (11) | 18.6 / 21.2 % (6) | 17.6 / 19.6 % (3) |

Straight lines through each camera's windows, compared at the same load:

| host CPU busy | 4.18 late / missed | HT-201 D | HT-201 D-no37 |
| --- | --- | --- | --- |
| 53 % | 12.4 / 14.7 % | 12.7 / 15.9 % | 12.7 / 14.6 % |
| 56 % | 13.4 / 15.6 % | 14.2 / 17.3 % | 14.0 / 15.9 % |
| 61 % | 14.7 / 16.8 % | 16.2 / 19.2 % | 15.7 / 17.7 % |

The mean late share has a standard error of 0.4-0.9 points. Every camera's lateness rises with
host load, by 0.3-0.4 points per point of CPU.

**What the session shows.**

- **4.18 against D-no37 (the same program shape): the same lateness and misses (CONFIRMED).** At
  53 % CPU: 12.4 % against 12.7 % late, and 14.7 % against 14.6 % missed. The host turnaround was the
  same for both cameras, 311-321 µs (the earlier 4.18 runs had 204-219 µs: a faster host).
- **The deadline.** 4.18's is 4.8 ms, the HT-201's 4.6-4.7 ms (Follow-up 3 gave 4.9 against 4.6,
  from coarser bins). At equal load, that 0.1-0.2 ms did not show as fewer misses on 4.18.
- **D against D-no37.** At equal load and equal lateness, D misses 1.3-1.5 points more.
  - CONFIRMED in part: the publish after a type-37 frame misses 21.7 % (its type-37 frame's last
    byte is > 4 ms late 17.7 % of the time), against 17.2 % for picture to picture.
  - Those are only 5 % of the publishes. INFERRED: the rest is noise from two runs each, or the
    row restart after a miss.
  - Either way, this is D's own cost and not a 4.18-against-HT-201 difference.
- **Follow-up 3 point 5 is settled.** The HT-201 did worse in the earlier comparison because its
  runs met a busier host than the two 4.18 runs did.

```sh
PORT_418=2-1.1.2.4 PORT_HT=1-1.4 tools/bench/interleave.sh 150
tools/bench/.venv/bin/python tools/bench/gap_analyze.py output/bench/20261217T15{1840,2112,2400,2632,2920,3152,3441,3712}Z-* --windows-csv windows.csv
```

## Patch 3, 2026-12-17: D + the transfer fix + 4 blank rows, in flash

The owner chose "D + the fix + 4 blank rows, normal app". It is bl-jmp patch `"3"` (`host/shared/patch-map.json`). It
starts from the same stock image as `"2"` (5e90e272) and gives `eb56dab4...` (FW-V1 `emu/fps_patch.py --transfer-fix
--blank-rows-4`, docs/FPS_SCAN_CUSTOM_SENSOR.md sec. 20). It holds 14 edits on the decrypted image:

- form D's 8 table edits;
- the transfer fix's 5 code edits;
- the blank-rows edit: image +0x865E (runtime 0x100847F6), `movs r2,#76` -> `movs r2,#4`. The settings load then stores
  4, not 76, into both pages' +0x18. +0x1A stays 0.

**Flashing.** A whole-flash `app read` came first. It was the morning image: sha256 `a75aa0be8c739b24...`. Then `app
patch apply 3 --yes` saved the slot's 64 KiB, wrote and verified it, and `patch identify` named "3" patched. A second
`app read` differed from the first only inside the slot 0x30000-0x3FFFF: 1,883 bytes in 0x30000-0x3880F.

```sh
npm run --silent app -- patch apply 3 --yes --backup-dir output/backup/<dir>    # from stock (the app running)
npm run --silent app -- patch revert 3 --yes --backup-dir output/backup/<dir>   # back to stock 5e90e272
tools/bench/measure.sh D 150 --in-flash --fix --in-flight 16 --chunk-log --hostlog --usb-port <HT-201 port> --no-probe
```

`--in-flash` writes nothing to RAM. It stops the run unless `ram_patch.py --identify` names the form; `code_patch.py
--identify` logs the fix. A read-only J-Link check ran after a stream (`--leave-running`). It found:

- both pages' +0x18 = 4 and +0x1A = 0;
- all 14 edit sites patched, and the whole relocated payload equal to the image;
- the cancel counter at 0.

**Measured from flash.** Normal host (credit after each frame), no J-Link while streaming, the Mac 28-30 % busy:

| run | in flight | capture period | median fps | mean fps (steady / no shutter) | missed | type-37 longest gap | shutter events | stalls | timeouts |
|---|---|---|---|---|---|---|---|---|---|
| 162948Z, 150 s | 16 | 56.365 ms | 17.724 | 14.32 / 15.51 | 7.8 % | 1.92 s | 22 | 7 | 0 |
| 163239Z, 150 s | 16 | 56.365 ms | 17.705 | 13.91 / 15.14 | 10.2 % | 1.92 s | 22 | 8 | 0 |
| 163525Z, 150 s | 4 | 56.365 ms | 17.703 | 13.79 / 14.89 | 11.4 % | 2.37 s | 21 | 14 | 1 |
| 163944Z, 60 s | 16 | 56.365 ms | 17.708 | 13.66 / - | 10.3 % | - | - | 3 | 0 |

Notes on the table:

- **Missed** is the counter jumps beyond the program, as a share of captures. `gap_analyze.py`'s publish-miss figures
  for the same runs are 9.2, 12.3, 12.8 and 12.4 %.
- **No frozen pictures.** Every frame but one had 13 chunks.
- **For comparison, the same edits in RAM** (131124Z, 131705Z and 132733Z, with a J-Link poll running and no hostlog)
  missed 12.2, 11.6 and 12.0 %, at a median of 17.68-17.70 fps.
- **The one timeout** (4 in flight, 2,049 frames in):
  1. The host stalled for 33 ms in the middle of a frame.
  2. Two frame starts then arrived 0.16 ms apart.
  3. The next frame stopped after 12 chunks.
  4. stream.py timed out after 1 s and credited again, and the stream went on aligned.

  This gave a 1.17 s picture gap and a 21-capture counter step. The Mac's CPU was 70 % idle at the time.

## Patch 2 (D10) on the camera, 2026-12-17

D10 is bl-jmp patch `"2"`: D10 + the transfer fix + 4 blank rows. It was not flashed; patch `"3"` stayed in flash
(`eb56dab4...`, named by `patch identify` at the start of the second run). `measure.sh --in-flash --from D` boots the
flashed D, then `ram_patch.py D10 --from D` writes D10's 21 changed table bytes (rows 21-24) into RAM, reads them back
and resumes (1.05 s halt, before streaming). The fix and +0x18 = 4 come from flash, so this is patch 2 as it would run
from flash. Patch 3 as flashed (no RAM write) ran straight after.

`--fix` with `--in-flash` writes nothing: measure.sh skips `code_patch.py`, and `code_patch.py --identify` logs the
fix either way (both runs: "transfer fix in RAM: fix"). It only sets `"fix": 1` in run.json, so it was left off.

```sh
tools/bench/measure.sh D10 150 --in-flash --from D --in-flight 16 --chunk-log --hostlog --usb-port <HT-201 port> --no-probe --label d10-ram
tools/bench/measure.sh D 150 --in-flash --in-flight 16 --chunk-log --hostlog --usb-port <HT-201 port> --no-probe --label d-flash
```

Both: 150 s, 16 in flight, a credit after each frame, no J-Link while streaming, capture period 56.365 ms.

| | D10 in RAM (`173458Z`) | D in flash (`173743Z`) |
|---|---|---|
| median fps, all / no shutter | 17.674 / 17.682 | 17.713 / 17.715 |
| mean fps, steady / no shutter | 13.13 / 14.31 | 14.09 / 15.26 |
| picture interval p5 / p95 / max (ms) | 54.2 / 115.8 / 678 | 54.1 / 112.7 / 679 |
| max interval outside shutter events (ms) | 220 | 173 |
| missed captures (analyze.py) | 11.4 % | 9.3 % |
| missed publishes (gap_analyze.py) / Mac CPU busy | 14.0 % / 32 % (28-43) | 11.0 % / 29 % (28-29) |
| the same in the 0-30 % CPU windows | 14.1 % (3 windows) | 11.0 % (9 windows) |
| last byte > 4 ms late (drift-free) | 11.3 % | 8.0 % |
| type 37: count, per second | 218, 1.47/s | 140, 0.94/s |
| type 37 spacing: median / max (ms) | 625 / 1466 | 1071 / 2311 |
| type 37 spacing in captures: program, mode, histogram | 10, 10: {8: 19, 9: 4, 10: 48, 11: 38, 12: 35, 13: 23, 14: 15, 15: 8, 16: 10, 17-26: 17} | 16, 16: {8: 19, 9-10: 3, 16: 18, 17: 15, 18: 9, 19: 10, 20: 15, 21-41: 50} |
| shutter events, spacing median, length | 23, 6.9 s, 563-678 ms (10-12 captures) | 22, 5.9 s, 564-620 ms (10-11 captures) |
| "stalls" (> 3x median, not shutter) | 14 (170-220 ms) | 4 (170-173 ms) |
| read timeouts; torn or misaligned frames | 0; none | 0; none |

- **The type-37 interval matches 0.564 s on the camera when no capture is missed.** The shortest spacing in the loop
  is 10 captures (563.8 ms is also the p25); 8-9 only follow a shutter's own type 37. Each missed capture in the loop
  delays the next type 37 by one capture, as in D (program 16, median 19 captures = 1.07 s). So D10's median is 11
  captures (625 ms), and its longest gap 1.47 s against D's 2.31 s.
- **The cost.** The median fps is the same (one capture). The no-shutter mean falls by 0.95 fps (6 %): 0.67 fps is the
  program (9 of 10 captures against 15 of 16), the rest is more misses. The 32 % against 29 % CPU explains part of that,
  but not the 0-30 % windows (14.1 against 11.0 %). D10 misses more often just before a type-37 frame: 39 of its 218
  type-37 frames against 9 of 140 for D. One run each; patch 3's earlier runs spread 7.8-11.4 % missed.
- **The "stalls" are not host stalls.** They are 3-4 capture intervals; 49 of D10's 51 3-capture intervals span a
  type-37 frame (a type 37 and one missed capture), and D10 has 1.6x the type-37 frames. Every frame had 13 chunks;
  no short frames, unknown types or backward counter steps.

## Patches 2 and 3 become D9 and D18, 2026-12-18 (emulator only)

The host decides when the camera may send a frame, so the owner set the type-37 cadence to round times. Both patches
keep the transfer fix and 4 blank rows; only the table rows change (FW-V1 `docs/FPS_SCAN_CUSTOM_SENSOR.md` sec. 22):

| patch | form | rows 21-24 | loop | type 37 every | image |
|---|---|---|---|---|---|
| `"2"` | D9 | 2 / 2 / 2 / 2 | 9 captures, 8 pictures | 9 x 56.365 = 507 ms | `d28dfb86...` |
| `"3"` | D18 | 5 / 4 / 4 / 4 | 18 captures, 17 pictures | 18 x 56.365 = 1015 ms | `9055c156...` |

`forms.json` has both (`D9`, `D18`) for `ram_patch.py` and `analyze.py`. D18's row 21 holds 5 picture steps (a row has
16 step slots). A missed publish restarts its row, so on a camera each loop stretches with the miss rate, as D's did
above. At 10 % missed captures, with misses independent, the expected loop is 10.5 captures (0.59 s) for D9 and 23.8
captures (1.34 s) for D18. The fifth step in one row costs about 0.6 of a capture (33 ms) of that. Neither form has run
on the camera yet.
