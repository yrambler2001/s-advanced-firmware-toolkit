# Host tools

Run commands from the repository root. The [combined app](firmware.md#combined-app)
uses the version identifier `app-11`. See the [USB protocol](usb-protocol.md)
for transport requirements.

## Node.js CLI

Install Node.js 22.18+ (22 LTS) or 24.2+ and run `npm ci`
from the repository root. The CLI runs TypeScript directly and uses
`usb` v3's WebUSB API. Close other USB clients first. Use `list` to find
a board and copy its exact `--device BUS:ADDRESS` value if several match.
The address can change when the board reconnects.

```sh
npm run --silent app -- --help
npm run --silent app -- list
npm run --silent app -- bootloader info
npm run --silent app -- bootloader start-app
# Wait for the app to re-enumerate.
npm run --silent app -- ping
npm run --silent app -- read --output-dir output
npm run --silent app -- flash map --json
npm run --silent app -- flash read-all full-backup.bin
npm run --silent app -- flash read 0x350000 backup.bin
npm run --silent app -- flash crc 0x350000
npm run --silent app -- flash write 0x350000 replacement.bin --dry-run
npm run --silent app -- flash write-all full-backup.bin --dry-run
npm run --silent app -- image read firmware firmware.bin
npm run --silent app -- image read main-bootloader main-bootloader.bin
npm run --silent app -- image read bootloader backed-up-bootloader.bin
npm run --silent app -- image encode update firmware.bin update.bin
npm run --silent app -- image write firmware firmware.bin --plaintext --dry-run
npm run --silent app -- image backup-bootloader --dry-run
npm run --silent app -- settings identify
npm run --silent app -- settings read decoded.bin processed.bin
npm run --silent app -- settings encode decoded.bin settings.bin --variant 1
npm run --silent app -- settings write settings.bin --encoded --variant 1 --dry-run
npm run --silent app -- patch list
npm run --silent app -- patch list --letters
npm run --silent app -- patch identify
npm run --silent app -- patch apply --rate 18 --temp-every 1s --dry-run
npm run --silent app -- patch apply rate=18,temp-every=1s --dry-run
npm run --silent app -- patch apply 1 --dry-run
npm run --silent app -- patch restore --dry-run
npm run --silent app -- patch plain read-….zip --rate 32 --temp-from 1 --temp-every 0.5s
```

Each invocation runs one command. `node host/cli/main.ts ping` is
equivalent to `npm run --silent app -- ping`. Use `help` for device commands
and `<group> --help` for CLI syntax. Basic commands and raw flash reads work
in either mode. Writes, decoded images, settings, patches and ZIP snapshots
require the app. `read` saves the same timestamped ZIP as **Commands → Read**;
`--output FILE` overrides its name. A partial ZIP exits with code 2; an error
exits with code 1. `--json` prints the result on stdout. Progress and errors
go to stderr. Use `--verbose` for USB logs or `--quiet` to suppress progress.

Writes, resets and boots prompt on a terminal; scripts and `--json` require
`--yes` to proceed. `--dry-run` previews changes without programming flash,
unlocking, booting or resetting; it can still read and encode on the device.
Before programming, the CLI saves the previous block (or full flash for a
restore) under `--backup-dir`. A failed backup stops the write. Both this
directory and `--output-dir` default to the current directory. Existing files
are never overwritten.

For a full backup, run `flash read-all OUTPUT` in the CLI or choose **Flash →
Read all flash (4 MiB)** in the browser (console prompt: `dump-flash`).
The client reads all 64 blocks in order, including the running app, checks
each block's CRC32 and returns one raw 4,194,304-byte file with no headers.
If a block still fails after retries, the client stops without offering a partial backup.

To restore a raw 4 MiB backup from the same device, select **Flash → Write
all flash (4 MiB)**. The browser reads and CRC-checks the current flash,
skips the running app block reported by `flash-map` and compares all other
blocks byte for byte. It asks for confirmation of the changed block count
and separately confirms any boot changes before writing anything. It starts
a full backup download and waits for you to confirm the file was saved.
It then writes and verifies each changed
block, including erased data. Boot blocks go last, with `0x14000000` last of
all. The first error stops the restore without undoing earlier writes.
Keep power connected until verification finishes.

The CLI's `flash write ADDR INPUT` sends the raw
`program` command. Single-block writes in the CLI and the **Flash** tab require an
exact 64 KiB file, skip matching blocks, back up the previous block and
recheck the CRC after a write. The browser asks you to confirm you saved
the backup before programming.
Boot blocks (offsets `0x000000`, `0x330000`, `0x340000`) also require
`--unlock` or a second browser confirmation. **A bad boot block can
disable USB recovery and require J-Link.**

## USB transfer test

The browser **test** button and CLI `test` command share one implementation.
It reads the three embedded boot blocks (`bootloader-app`, `app-10`, `app-11`)
over the stock RPC flash path, writes only blocks whose contents do not match
(using the reset command between writes), and then runs the binary handshake on
interface 0 with endpoints `01` and `81`. After the final packet it watches the
original device identity: a device that stays away is taken as the bootloader,
a device that returns as the previous firmware is reported as a reboot.
In the browser, disconnect the current session, click **test** beside
**Connect device**, and choose the intended USB device; the picker is filtered
to vendors `0x289d` and `0xcafe`.

```sh
npm run --silent app -- test --dry-run
npm run --silent app -- list --all
npm run --silent app -- test --device BUS:ADDRESS --verbose
```

Replace `BUS:ADDRESS` with the address from `list --all`. The test can select
devices outside the normal app and bootloader list. It filters to vendors
`0x289d` and `0xcafe` by default; override with `--vid` and narrow with `--pid`
in decimal or `0x`-prefixed hex. The CLI requires exactly one match. A dry run prints sample packets without accessing USB. Use `--wait SECONDS` to change the
overall observation window; retries (up to 10 extra attempts after an echo
reset or reboot) and the settle window are fixed. If WebUSB does not list the reset device
automatically, the browser shows a **Select device** button to pick it again.

## Browser console (WebUSB only)

Run `npm ci` and `npm run build` from
the repository root. Open the standalone `dist/app.html` in desktop Chrome
or Edge, or serve `dist/web/` over HTTPS. On macOS, run
`open -a "Google Chrome" dist/app.html`. For development, run `npm run dev`
and open the localhost URL Vite prints. The React UI and Node CLI both use
[the same TypeScript library](../host/shared/) for USB operations.
Close any other USB client before connecting.
Choose **Connect device** and select the app (`cafe:4111`) or the USB
bootloader (`cafe:4101`). The page verifies the version before enabling commands.
If local file access is restricted, run
`python3 -m http.server 8111 --bind 127.0.0.1 --directory dist/web`
and open `http://127.0.0.1:8111/`.

**Bootloader** opens automatically when you select the bootloader.
You can also use **Connect bootloader** there to show only bootloaders.
Choose **Start app** and confirm to run the image at `0x143e0000` without
writing flash. This starts app-11 at its own block (app-9 and standalone
app-10 share `0x143d0000`); it does not install the app. Once USB reconnects,
choose **Connect device** again and select the app (`cafe:4111`). Reset
returns to the bootloader.

**Android 16:** Serve the contents of `dist/web/` over trusted HTTPS
and open the page in Chrome. A plain HTTP address on another computer's
LAN IP won't work. Connect the phone in USB host mode using a data cable
or OTG adapter. Grant USB access when prompted, including after switching
from the bootloader to the app. Close other USB clients if Chrome cannot
claim the interface.

Use **Commands** or the console prompt for text commands. Boot and reset
require confirmation and end the session. **Read** and **Encode** in
**Images** and **Settings** download files immediately without changing flash.
Allow multiple downloads if prompted: **Read settings** saves the decoded
and processed files separately.

- **Commands → Read** (browser prompt: `read`) downloads a UTC-timestamped
  ZIP containing a `README.md` describing its files, the unchanged,
  CRC-checked 4 MiB `flash.bin`, decoded `firmware.bin` and `main-bootloader.bin`,
  and both decoded and firmware-processed settings for the variant
  identified from that flash copy. If identification or a device decoder
  fails, the ZIP is marked `partial` and includes `errors.txt` instead of
  substituting raw data. A transfer CRC mismatch or transport failure that
  persists after retries stops the download without producing a ZIP.
  Use `read <address>` as before for a single raw block. For known
  firmware the ZIP also holds `plain-lpc4330/`: see
  [Plain-LPC4330 images](#plain-lpc4330-images).
- **Images → Read image** authenticates and decrypts on the device and
  returns only the decoded payload. **Read main bootloader** reads `0x14000000`. **Read backed-up bootloader** reads
  `0x143f0000`. **Read firmware** scans from `0x14030000`, then falls back
  to the first 128 KiB of flash. Use **Flash → Read block** for plaintext
  boot stubs, raw containers or firmware slots 2 and 3.
- **Images → Back up bootloader** copies the entire raw 64 KiB block from
  `0x14000000` to `0x143f0000`, preserving padding and metadata. **This can
  replace the original factory backup with the installed jump stub.**
  The browser checks both CRCs, skips identical blocks and asks before
  writing. It downloads the previous backup, waits for you to confirm it
  was saved and verifies the new copy after writing. The main block is
  never written by this action.
- **Images → Write image** targets firmware slots 1, 2 and 3
  (`0x14030000`, `0x14050000` and `0x14070000` respectively), the
  backed-up bootloader (`0x143f0000`), or the **main bootloader**
  (`0x14000000`, the first block the ROM boots, not `blmain.bin` at
  `0x14330000`). Writing the main bootloader requires a second confirmation
  and can disable USB recovery. Both bootloader destinations use the same
  ROM container format. Use **Flash** for raw blocks without a trailer. Select
  plaintext (1–65,024 bytes) to encode on the device, or supply an encoded
  container or full 64 KiB block. The browser adds a `CODE` or `BOOT` trailer
  with reference metadata and `0xff` padding to short containers. Full blocks
  must have the matching trailer and are written unchanged. Use only images
  for this device and destination: structural checks cannot authenticate the
  ciphertext or distinguish a firmware update from a short flash image.
- **Patch** shows the [firmware options](#firmware-options) of one version
  at a time, with or without a camera: a version list (3.8.1.24,
  3.9.2.0, 3.10.1.25, 14.12.1.24; the last one viewed, else 3.10.1.25), the
  option controls, the description, **Compare all variants** with a line
  that says what it shows ("To see how each variant uses the sensor's
  captures over time, open Compare all variants."), and **Apply** and
  **Restore stock**; the capture timelines are in the dialog only. An
  interval button names the interval it gives at the chosen rate, as the
  description and "stock: …" write it (within 10 % of 0.5 s or 1 s the
  nominal value, else one decimal): "0.6 s" / "1.3 s" at 25 fps on
  14.12.1.24, "0.5 s" / "1 s" at 32 fps and on 3.10.1.25. **Compare all
  variants** is a table sized to its content: stock first (its own values,
  muted), then one row per variant with each option's value (the second
  choice in bold), **Pictures/s** (the pictures sent a second, net of
  temperature frames), **Lost/s** (what the temperature frames cost, as the
  description says), the temperature offset ("+0.4 °C" or "—"), the timeline
  (the widest column, as wide as its letters need on one line, its axis in
  the header) and **Apply**. Pictures/s and Lost/s, each rounded to 0.1, add
  up to the description's rate between temperature frames (22.2 + 3.2 = 25.4
  at 25 fps); stock's Pictures/s is what its letter row sends in its
  first whole pass (6.3 on 14.12.1.24, 7.0 on 3.10.1.25, 8.0 on 3.8.1.24,
  8.9 on 3.9.2.0), its Lost/s "—". Every version has timelines, stock's
  first. The chevron before a row
  shows its full description, and the legend (a coloured swatch per kind of
  capture) sits beside **Close**. On a phone, or wherever the table would not
  fit its letters on one line, each variant is a card: its values and
  **Apply**, its numbers, then its timeline in lines, each with its own axis.
  **Apply** and **Restore stock** stay off until
  Identify finds a camera running the version on view; the line under them
  says why ("Connect a camera and click Identify to apply", or "The camera
  runs X; switch to X to apply").
- **Patch → Identify** checks Firmware 1 at `0x14030000` against the
  [firmware options](#firmware-options) and switches the view to the
  camera's version. The decoded length and SHA-256 must
  match stock or a hash-locked variant exactly. The browser also re-encodes
  the image on the device and compares it with the raw slot, so a fallback
  image cannot enable a write. For a known version the tab shows one
  two-button control per option, with a dot on the choice the camera holds,
  the chosen variant's description and its capture
  timeline. **Apply** writes the chosen variant and **Restore stock** the stock
  firmware; **Compare all variants** opens a table of every variant with an
  **Apply** per row. A variant that is not built yet is shown as "Not
  available yet" and cannot be applied. Unknown firmware gets no controls.
  Every write re-reads the firmware, reverts it to stock in memory, applies
  the target's edits, checks the result's SHA-256 against the lock, and
  encodes the new plaintext on the device. Confirm the change and save the
  downloaded 64 KiB backup before proceeding. Only Firmware 1 is written,
  preserving its trailer and padding. The browser verifies the raw block and
  decoded firmware after writing.
- **Settings → Identify** reads and CRC-checks the block at `0x141c0000`
  without writing. Two populated 64-byte pages indicate variant 1; one
  followed by erased bytes (`0xff`) indicates variant 2. The rest of the
  block must be erased. This checks layout, not the validity of the settings.
  An empty or unrecognized block leaves the selection unchanged.
- **Settings → Write settings** replaces the same block (`0x141c0000`) for
  both variants. Choose the raw decoded file (128 bytes for variant 1 or
  64 for variant 2) to encode on the device, or a matching encoded 64 KiB
  block padded with `0xff`. The processed file from **Read settings** has
  modified fields and won't necessarily reproduce the original settings.

Review the destination and CRC before confirming. For image and settings
writes, the browser skips matching blocks. Otherwise it downloads a
CRC-checked backup and waits for you to confirm it was saved before
replacing the entire 64 KiB block. Keep power connected until verification
finishes. Restore a raw backup through **Flash** at the address in its filename.

Run `npm test`, `npm run test:browser` and
`tools/.venv/bin/python tests/test_usb_bulk.py` (after `tools/usb/usb.sh --list`)
to exercise the host tools without a board.

## Firmware options

Each supported firmware version has a few **options** with two **choices**
each. A **variant** is one choice per option; switching from any variant (or
stock) to any other is one write. The data is
[`host/shared/patch-options.json`](../host/shared/patch-options.json):

- `options`: each option's choices. A choice adds named **edit groups**,
  some only when another option has a given choice
  (`{ "group": "D9", "when": { "rate": "18" } }`); `always` lists the
  groups every variant carries. A choice's `effects` name its sentences in
  the description, and `offset` how many °C higher than stock temperatures
  read with it (the compare table's "+0.4 °C").
- `groups`: each group's edits (offset, before, after, a one-line comment;
  the groups, names included, are FW-V1's `docs/patch_options.json`, commit
  `36b448073`; 3.8.1.24's and 3.9.2.0's are the old patches 1 and 5) and what it does to the timing (`captureMs`, `capturesPerPicture`,
  `picturesPerLoop`, `temperatureCaptures`). A group without `edits` is
  **pending** (`pending` says what it waits for), and so is every variant
  that needs it.
- `tests`: per variant, whether it ran in FW-V1's emulator and on which
  camera. `letters`: its capture letter row (below).
- `aliases`: the old patch ids `1` and `5` as CLI names.

The variants are generated from this data (`host/shared/patches.ts`), not
listed. [`host/shared/patch-lock.json`](../host/shared/patch-lock.json) is
generated: for every variant whose groups are all built, the firmware SHA-256
the stock image gives with its edits, a CRC-32 of those edits, and the
SHA-256 of the same firmware with the version's plain-LPC4330 edits. A
variant is available only when it is built and locked with the same edits,
so a changed byte without a new lock disables it, and the tests fail. Make
the lock from the stock decrypted images (kept out of the repo):

```sh
npm run patch-lock -- <directory with the stock images>          # writes the lock
npm run patch-lock -- <directory with the stock images> --check  # fails if it would change
PATCH_FIRMWARE=<directory> npm test   # also checks the lock and every plain image against the images
```

### The options per version

The numbers in each description are computed from the timing: the time
between two pictures, the temperature frame's interval (`loop` captures ×
the capture period), the captures it is made from, and the pictures a second
it costs (its captures ÷ the interval). Temperature frames are sent to the
app to measure temperature and are not shown.

| Version | Option | Choices | Always |
| --- | --- | --- | --- |
| 3.8.1.24 (Scan, Mosaic) | Frame rate | 32 fps (old patch 1; stock is 8 fps): every capture a picture, 31.064 ms | — |
| 3.9.2.0 (HT-A2) | Frame rate | 18 fps (old patch 5; stock is 9 fps): every capture a picture, 56.365 ms | — |
| 3.10.1.25 (HT-201) | Frame rate | 14 fps (stock capture timing, 71.737 ms) / 18 fps (`blank-rows-4`: +0x865E `4c → 04`, 56.365 ms) | `usb-transfer-fix` (5 edits) |
| | Temperature frame every | ~0.5 s (14 fps: `temperature-every-7`, 0.50 s; 18 fps: `temperature-every-9`, 0.51 s) / ~1 s (14 fps: `temperature-every-14`, 1.00 s; 18 fps: `temperature-every-18`, 1.01 s) | |
| 14.12.1.24 (HT-18) | Frame rate | 25 fps (43 empty rows, 39.411 ms) / 32 fps (`rate-32fps`: 0 rows and SCT 80, 31.063 ms) | `publish-every-capture` and `dma-no-skip` (patch 4) |
| | Temperature frame from | 2 captures, as stock / 1 capture (`temperature-from-1-capture`) | |
| | Temperature frame every | 16-capture loop (~0.5 s) / 32-capture loop (`temperature-loop-32`, ~1 s) | |

No option offers the stock firmware as a choice: **Restore stock** (CLI
`patch restore`) puts it back. So 3.8.1.24 and 3.9.2.0 have one choice
each, and their Patch tab shows that single choice with the stock rate as
its hint.

Only 3.10.1.25's four schedule groups share bytes, and a variant uses one of
them; no two 14.12.1.24 groups share a byte.

The Patch tab and `patch list` show only each choice's short effect (for
example "Temperatures read about 0.9 °C higher than stock.") and nothing
about testing; the background:

- **3.10.1.25, 18 fps:** temperatures read about 0.9 °C higher than stock.
  Measured on one HT-201: with a shorter pause before each capture, the
  camera's self-temperature reading comes out lower. Which reading is correct
  is not known.
- **14.12.1.24, 32 fps:** temperatures read about 0.4 °C higher than stock.
  Measured on a test board with a Seek Scan's calibration; not measured on an
  HT-18. The app has less time to fetch each frame (about 7 ms instead of
  about 15 ms), so a busy phone or computer loses a few more frames (on the
  bench Mac, 5-9 in 800).
- **14.12.1.24, every ~1 s (32-capture loop):** shutter calibrations come a
  little less often (after 49/113/177/273 captures instead of
  33/97/161/257; e.g. every 4.45 s instead of 3.82 s at 25 fps in the first
  minutes).
- **14 fps and 25 fps** keep stock capture timing and have no temperature
  offset; so do 3.8.1.24's 32 fps and 3.9.2.0's 18 fps, which send no
  temperature frame in their steady stream.
- **14.12.1.24, temperature frame from 1 capture:** one more picture per
  temperature frame; slightly noisier temperatures (stock already uses a
  single capture for most pixels). On a real HT-18 the SDK takes every
  temperature from these frames (its factory setting at flash `0x14020440`
  is 5).

A shown interval is the choice's nominal value (0.5 s, 1 s) when the computed
one is within 10 % of it, else rounded to one decimal (0.63 → 0.6 s, 1.26 →
1.3 s); the data and the tables here keep the exact values. For example,
3.10.1.25 at 18 fps, every ~0.5 s: "A picture every 56.4 ms (17.7 a second)
between temperature frames. A temperature frame every 0.5 s, from 1 of every
9 captures. It is not shown: about 2.0 fewer pictures a second." 14.12.1.24
at 25 fps, from 2 captures, every ~0.5 s: "… every 0.6 s, from 2 of every 16
captures … about 3.2 fewer pictures a second."

### Available and tested

Every variant is built and hash-locked; a group without `edits` (none now)
would make its variants "Not available yet".

| Version | Variant | Tested |
| --- | --- | --- |
| 3.8.1.24 | `rate=32` | emulator and camera (Mosaic) |
| 3.9.2.0 | `rate=18` | emulator |
| 3.10.1.25 | `rate=18,temp-every=0.5s` (`d28dfb86…`) | emulator and camera (HT-201) |
| 3.10.1.25 | `rate=18,temp-every=1s` (`9055c156…`), `rate=14,temp-every=0.5s` (`75ffc65e…`), `rate=14,temp-every=1s` (`aa6a859e…`) | emulator, not yet on a camera |
| 14.12.1.24 | all 8 (`rate=25\|32`, `temp-from=2\|1`, `temp-every=0.5s\|1s`) | emulator and the bench board (a Seek Scan board running 14.12.1.24) |

The 3.10.1.25 18 fps variants are made of the same bytes as two earlier
builds, so a camera that holds one of those builds identifies as that
variant. Every variant's firmware SHA-256 and plain-LPC4330 firmware SHA-256
equal FW-V1's (`docs/patch_options.json`, its bench `build.json`).

### Capture letter rows

`letters` gives a variant (or `stock`) a row of one letter per capture:
`P`, `T`, `S` is the capture that completes a sent frame (picture,
temperature, shutter); `p`, `t`, `s` a capture that goes into the next such
frame; `c` only adjusts the sensor; `x` is used for nothing. The row has a
`shutter` group and a `steady` part (white space separates its loop passes
and takes no time), an optional `label`, optional `counts` (else computed),
an optional `captureMs` (else the variant's capture period) and optional
`times` (seconds from the end of the shutter group, for captures that are not
evenly spaced). The compare dialog draws one row per variant under the stock
row, on a true time scale, with no scrolling sideways: every row spans the same
time (from the earliest shutter capture to at least 2.0 s) and every capture is
a letter (11 px monospace) at least 7 px from the next, centred in its own slot;
there are no marks. In the table a row is one line, the timeline column as wide
as the fastest row's letters need. In a card narrower than that, the time wraps
into lines that break at 0.5 s marks (for example −0.6 to 0.5 s, 0.5 to 1.5 s,
1.5 to 2.0 s), each as long as fits; every line of every row has the px per
second of the longest line, so a tick sits at the same x on a line in every
row, and each line has its own axis. The shutter group is hatched to the left
of 0 s, the steady passes are banded, and the axis's 0.5 s ticks run through
the rows. The axis labels sit beside their ticks (the last one before it),
never crossed by a line; where a line is too narrow for every label, one that
would come within 12 px of its neighbour is left out. Pointing at a row (mouse
or touch), or the arrow keys after focusing it, names the nearest capture and
its time, for example "0.47 s: Picture: sent and shown.", in a tooltip placed
with fixed positioning below the row, or above it where there is no room,
inside the viewport and the dialog: it never scrolls or lengthens the dialog
or the page. The rows' `label` and `counts` are for `app patch list
--letters`, which prints the rows as text. The rows are FW-V1's (`docs/patch_options.json`): the shutter group,
then 2.0 s of steady captures, evenly spaced. 3.10.1.25's shutter group is
`xxSSSxx` (each shutter frame is one capture).

3.8.1.24 and 3.9.2.0 send no temperature frame, so a pass there is one
pass of the picture loop. Their rows, stock first:

```text
3.8.1.24 stock    [xxsssScsssSSxx] pppP pppP pppP … (16 passes)   2.0 s: 16 P from 64 | shutter: 3 S from 9, 1 c, 4 x
3.8.1.24 rate=32  [xxsssScsssSSxx] P P P … (64 passes)            2.0 s: 64 P from 64 | shutter: 3 S from 9, 1 c, 4 x
3.9.2.0 stock     [xxSxSxSxx] P xP xP … (1 + 17 passes)           2.0 s: 18 P from 18, 17 x | shutter: 3 S from 3, 6 x
3.9.2.0 rate=18   [xxSxSxSxxx] P P P … (35 passes)                2.0 s: 35 P from 35 | shutter: 3 S from 3, 7 x
```

- **3.8.1.24:** a stock picture is the mean of 4 captures. Its flat-field
  is counted in captures, as on 14.12.1.24, without the type-39 frame.
- **3.9.2.0:** a stock picture is one capture, and the capture before it
  is not used. Its flat-field (types 6, 1, 20, one capture each) is timed
  in milliseconds, as on 3.10.1.25.
- **18 fps** adds one unused capture to 3.9.2.0's flat-field: the slot
  where stock resumes with a picture is now empty.
- **The capture periods** are the cameras' own:
  - 3.8.1.24: 31.064 ms, from a Seek Scan's recordings;
  - 3.9.2.0: 56.365 ms, from 3.9.2.0's frame timestamps on an HT-201.
- **Checked:**
  - all four rows, frame by frame, in FW-V1's emulator;
  - both stock rows, against those recordings.

## Plain-LPC4330 images

**Read** (**Commands → Read** and the CLI's `read`) also builds 4 MB flash
images for this camera's own board after its LPC43S30 is replaced by a plain
LPC4330, when the firmware it decoded is a known version. They go in the
ZIP's `plain-lpc4330/` folder, with a `README.txt` that lists each image, its
firmware and image SHA-256, and how to flash it. Nothing else changes:

- **Known firmware:** `plain-lpc4330/<version>-stock.bin`, and, if the
  camera holds a variant, `plain-lpc4330/<version>-<variant>.bin` (for
  example `3.10.1.25-rate-18_temp-every-1s.bin`); `plain-lpc4330/README.txt`.
- **Unknown firmware** (or firmware that did not decode): no plain-LPC4330 images.
- **Known firmware whose images cannot be built** (for example, the settings
  did not decode): no images, `notes.txt` says why. The read itself still
  succeeds and is not `partial`.

The line under **Read** (the CLI's output, and `plain` in `--json`) says
which of the three happened. The builder is `host/shared/plain4330.ts`; the
browser and the CLI call it from the same `readSnapshot`.

**Why.** The HT-201 (3.10.1.25) and the Seek Scan (3.8.1.24) use the
LPC43S30: the boot ROM decrypts the Seek bootloader with an OTP key, and the
firmware slots and settings pages are AES-encrypted with per-chip keys. A
plain LPC4330 has no AES engine and no keys. Its boot ROM sees no header in
the encrypted block 0, and its ROM AES calls return "not supported" and leave
the buffer as it was. The Read already decodes the firmware and the settings
on the camera's own chip, so the images need no input beyond the read.
Compact and Compact PRO boards are plain LPC4330s already and are not in the
table. Firmware 3.9.2.0 (the Compact PRO 4.9.2.0 application with the AES
layer of 3.10.1.25) is AES firmware for the same part; its entry comes from an
HT-A2's read (see below).

### Known firmware and variants

`host/shared/plain4330-map.json`; each entry is hash-locked: the stock
SHA-256, the trailer, every edit's before-bytes, and (in `patch-lock.json`)
each variant's resulting firmware SHA-256.

| Version | Camera | Stock firmware SHA-256 | Settings at `0x141c0000` | Images |
| --- | --- | --- | --- | --- |
| 3.10.1.25 | HT-201 | `5e90e272…` | variant 1, 128 bytes | stock and 4 variants |
| 3.8.1.24 | Seek Scan | `7f08ed0f…` | variant 2, 64 bytes | stock and 1 variant |
| 3.9.2.0 | HT-A2 | `deba63af…` | variant 2, 64 bytes | stock and 1 variant |
| 14.12.1.24 | HT-18 | `812a37c0…` | variant 1, 128 bytes | stock and 8 variants |

The settings variant follows each firmware's own settings load, not its
lineage: 3.9.2.0 reads `0x40` bytes and decrypts 4 blocks (and pins +0x18),
where 3.10.1.25 reads two pages. Key slot 1 and the IV at `0x14020004` are the
same in all three, which is what `dump-settings 1|2` decodes with.

Each entry's `trailer` is the 56 bytes after `CODE` and the length in that
camera's own firmware 1 trailer (time, version bytes, build name, model code,
generation), hash-locked in the table.

After the chip swap, `patch apply` cannot work: it decrypts and re-encrypts
the slot with the AES engine. So each variant needs its own 4 MB image. One
image per variant would make a ZIP of up to 36 MB (14.12.1.24: stock and 8
variants; Read stores files uncompressed), so **Read adds two images at
most: stock, and the variant the camera holds** if it is not stock. Any
other available variant is built later from the saved ZIP, without the
camera:

```sh
npm run --silent app -- patch plain read-….zip rate=32,temp-from=1,temp-every=0.5s
npm run --silent app -- patch plain read-….zip --rate 18 --temp-every 1s -o image.bin
```

`patch plain` takes the ZIP as Read saved it or packed again by an archive
tool; options not given keep the camera's own choices. Its `README.txt`
lists the command for each other variant. Every image is built from the
stock plaintext. If the camera holds a variant, it is first reverted in
memory with the variant's before-bytes, then the target's edits are applied.
The HT-A1 is not in the table: no decrypted image of it exists.

### Firmware edits for a chip without AES

Applied after the variant's edits; none overlaps an edit of any variant. The
offsets are image offsets.

| Version | Offset | Before → after | What |
| --- | --- | --- | --- |
| 3.10.1.25 | `0x865A` | `01f0edfb` → `00bf00bf` | settings load: no `aes_cbc_decrypt`, the pages are read as plaintext |
| 3.10.1.25 | `0x9D46` | `1022` → `20e0` | `fw_image_verify`: no CMAC, the slot header's length is returned. Required: unpatched, the slot search reads an uninitialised stack buffer |
| 3.10.1.25 | `0x7006` | `04d9` → `00bf` | firmware update: always refused (`0x50000`) |
| 3.8.1.24 | `0x2106` | `03f083f9` → `00bf00bf` | settings load: no `aes_cbc_decrypt` |
| 3.8.1.24 | `0x531E` | `1022` → `20e0` | `fw_image_verify`: no CMAC |
| 3.8.1.24 | `0x0A72` | `04d9` → `00bf` | firmware update: always refused |
| 3.9.2.0 | `0x4992` | `01f011fc` → `00bf00bf` | `load_settings_or_default`: no `aes_cbc_decrypt` (its only call, 4 blocks) |
| 3.9.2.0 | `0x60C6` | `1022` → `20e0` | `fw_image_verify` (`+0x60AC`): no CMAC |
| 3.9.2.0 | `0x32CA` | `04d9` → `00bf` | `fw_validate_decrypt_program`: firmware update always refused |
| 14.12.1.24 | `0x210A` | `03f09ff9` → `00bf00bf` | settings load: no `aes_cbc_decrypt` (8 blocks, both pages) |
| 14.12.1.24 | `0x535A` | `1022` → `20e0` | `fw_image_verify` (`+0x5340`): no CMAC |
| 14.12.1.24 | `0x0A72` | `04d9` → `00bf` | firmware update: always refused |

The 3.9.2.0 edits are the same three, found by function and checked
instruction by instruction against its parent (3.10.1.25) in the FW-V1
reconstructions: the settings load's one
`aes_cbc_decrypt` call (the other two, the one-block slot-header decrypt and
the update path's chunk decrypt, stay as in the parent: on a plain LPC4330
the ROM call answers "not supported" and leaves the buffer as it was), the
`movs r2, #16` before the CMAC in `fw_image_verify` (a `b.n` to the same
return, the same `20e0` encoding), and the `bls` before the `0x50000` refusal.

**USB firmware updates are refused** on every image. To change the firmware,
flash another image with a J-Link.

### The image

Each image is the read's `flash.bin` with:

| Flash | Content |
| --- | --- |
| `0x14000000` block | the plain-loader at 0 (`0x20`–`0x3ff` erased: the firmware reads `0x14000218` as a key cell); the dump's `BOOT` footer at `0x3fc0` kept; the rest erased |
| `0x14030000` | firmware 1 as a plaintext slot: header, firmware, `CODE` trailer |
| `0x14040000`–`0x1407ffff` | erased (firmware 2 and 3) |
| `0x141c0000` block | the decoded settings pages (`settings-N-decoded.bin`, not `-processed`: the firmware pins +0x18/+0x1A itself), the rest erased |
| everything else | as read: factory data, region 10, calibration, bl-jmp's blocks |

The settings and calibration are this camera's own, so **the images are for
this camera's board only**. Region 10 (`0x14080000`) holds page 0 only and
differs from page 1, so it is not used for settings.

**Flash** a whole image at offset 0 (`0x14000000`) with a J-Link:
`tools/jlink/flash.sh plain-lpc4330/3.10.1.25-rate-18_temp-every-1s.bin 0x14000000`.
Save a full read of the flash first.

### The plain-loader and the slot format

[`firmware/bootloader/plain/`](../firmware/bootloader/plain/), stage 1 for
the plain LPC4330: 1,468 bytes, SHA-256 `5a05206b…`. It is built with the
pinned Zig of bootloader-jmp, so the bytes are reproducible.
`host/shared/plain-loader.ts` is the committed copy the host embeds: `make`
fails when it differs from the build, and
`make -C firmware/bootloader/plain host` rewrites it.

The boot ROM finds no image header (word 0 is a stack pointer) and runs the
vector table in place. The loader is `firmware/app/boot_firmware.c` without
the AES:

1. It scans `0x14030000`–`0x1408ffff` in 16 KB steps for a plaintext slot.
2. It checks the header, the trailer (`CODE`, the length, the u16 at +50
   with even parity) and the CRC-32.
3. It copies the firmware to `0x10000000`.
4. It sets VTOR and MSP and enters the reset vector with r0 = the slot's
   address: the hand-off the Seek bootloader gives.

It leaves the clocks and SPIFI as the ROM sets them, as the Seek bootloader
does. With no slot it waits in `wfi`.

| Slot offset | Bytes | Content |
| --- | --- | --- |
| `+0x00` | 2 | `25 00` |
| `+0x02` | 2 | chunks: firmware length / 512, u16 LE |
| `+0x04` | 4 | `PLN1` (with no MAC, it keeps an encrypted slot from being taken for a plaintext one) |
| `+0x08` | 4 | CRC-32 (zlib's) of the firmware, u32 LE |
| `+0x0C` | 4 | `ff ff ff ff` |
| `+0x10` | chunks × 512 | the decrypted firmware |
| span − 64 | 64 | `CODE`, 16 + length (u32 LE), the version's 56 bytes of metadata |

The span is 16 + length rounded up to 16 KB. The header, the CRC and the
trailer are computed; the table stores only the trailer's metadata.

### Checked in the emulator only

Images built by this code from a 3.10.1.25 read, and from the Seek Scan
corpus dump, ran in FW-V1's emulator with the OTP part ID of a plain LPC4330
(`0xa0000a30`), no mock bootloader and no settings stand-in hooks. The boot
went ROM → plain-loader → firmware; each enumerated (`289d:0011` PIR324,
`289d:0010` PIR206), GetFirmwareInfo reported the version, and each streamed
64 of 64 frames:

| Image | Median rate | Temperature frame (type 0x25) |
| --- | --- | --- |
| 3.10.1.25 stock | 8.840 Hz | every 8 captures |
| 3.8.1.24 stock | 8.065 Hz (= the encrypted dump with the mock bootloader) | — |
| 3.8.1.24 `rate=32` | 32.258 Hz | — |

The Scan run used the dump's region-10 page as its settings, as no decoded
Scan settings were at hand; a real read gives the camera's own pages.

**3.9.2.0** was checked the same way (2026-12-19), on another camera's flash:
the 3.10.1.25 custom-sensor corpus dump, the donor board FW-V1's frame-rate
work used for this version. The read fed to this code was made up from that
dump:

- the version's stock decrypted image as `firmware.bin`;
- the dump's plaintext region-10 page as the decoded settings;
- a firmware 1 trailer at `0x1403bfc0`: the dump's own trailer metadata
  with the version bytes set to the version.

The boot went ROM → plain-loader → firmware with the plain part ID, no mock
bootloader and no settings hooks. Each image enumerated (`289d:0011`), and
GetFirmwareInfo reported the version from the trailer. The settings in SRAM
were the decoded page exactly, plus the firmware's own pin (+0x18 = 4). Each
image streamed 80 of 80 frames, with FW-V1's IP-mode init (IP 8):

| Image | Median rate | Temperature frame (type 0x25) |
| --- | --- | --- |
| 3.9.2.0 stock | 8.840 Hz (= the corpus entry through the mock bootloader) | — |
| 3.9.2.0 `rate=18` | 17.680 Hz | — |

**Checked against a real 3.9.2.0 read.** An HT-A2 running 3.9.2.0 was read
with this toolkit on 2026-12-19 (app-11 decoded its firmware and settings on
the camera):

- its firmware 1 is the table's stock image (`deba63af…`); its `CODE` trailer
  sits at `0x1403bfc0`, where a 16 + 44,544-byte slot puts it, and is the
  table's `trailer`; firmware 2 and 3 (and one more copy at `0x14060000`)
  hold the same image, each trailer at +0xBFC0 of its slot;
- its decrypted main bootloader is byte-identical to the HT-201's
  (`32K_43S30_Bootloader_3.0.2.1`), so the same slot search boots both
  firmware versions;
- its settings are variant 2, one 64-byte page;
- **Read**'s image builder, run on this read, gives both images with the
  table's firmware SHA-256s (stock `b86c607c…`, `rate=18` `c6ec2918…`).

Neither image has run on a real plain LPC4330 in an HT-A2.

**Checked against a real 14.12.1.24 read.** An HT-18 core running 14.12.1.24
was read with this toolkit (app-11 decoded its firmware and settings on the
camera):

- its firmware 1 is the table's stock image (`812a37c0…`); its `CODE`
  trailer sits at `0x1403bfc0`, where a 16 + 40,448-byte slot puts it, with
  the version bytes 14.12.1.24, and is the table's `trailer`;
- its settings are variant 1, two 64-byte pages;
- `app patch plain` on this read gives the stock image and the variants'
  images with the lock's plain-LPC4330 firmware SHA-256s.

The variants' plain-LPC4330 firmware for FW-V1's options A and B
(`rate=32,temp-from=2,temp-every=0.5s`, `15b71ab5…`; `…temp-from=1…`,
`509e2aec…`) is the firmware FW-V1 ran on its HT-18 bench board (a board with
a Seek Scan's calibration). No image has run on a real plain LPC4330 in an
HT-18.

**Compared with FW-V1's bench images.** `app patch plain` on the HT-201 read
gives the four 3.10.1.25 images byte for byte as FW-V1 built them. Built on
the Seek Scan's read (firmware 1 replaced by stock 14.12.1.24, its settings
page as both pages, as FW-V1 did), the eight 14.12.1.24 images equal FW-V1's
in every byte but 36 in the firmware 1 trailer's metadata: this table uses
the HT-18's own trailer, FW-V1's bench images the Seek Scan's with the
version bytes set to 14.12.1.24. The slot header, its CRC and the firmware
are the same.

### Hardware assumptions and caveats

- **Untested on a real plain LPC4330.**
- **As the board is, a new plain LPC4330 will not boot.** The HT-201's
  LPC43S30 boots SPIFI from its OTP, not from the boot pins. Read over
  J-Link, without halting, on 2026-12-17:
  - `PART_ID` `0xa0000a60` (LPC43S30);
  - `CUST_CTRL` `0x64000000`: `BOOT_SRC` = 2 = SPIFI, key 1 and key 2
    programmed;
  - `CREG_BOOTPINS` (`0x40043204`, the pins latched at reset) `0x1f`: P2_9,
    P2_8, P1_2, P1_1 and P2_7 all high.

  A new LPC4330 most likely has `BOOT_SRC` = 0. Its ROM then takes the boot
  source from those four pins, and SPIFI needs L, L, L, H. All four high is
  no boot source: the ROM blinks P1_1 at 1 Hz and resets after 60 s. So before
  you fit the chip, do one of these:
  - pull P2_9, P2_8 and P1_2 low (P1_1 stays high);
  - program `BOOT_SRC` = SPIFI into the new chip's OTP (it cannot be undone).

  The pins' levels now can't be read without changing anything: they are
  in GPIO mode with the input buffer off.
- **The boot pins and OTP of a 3.9.2.0 board were not read.** Treat it as
  the board above: before fitting a plain LPC4330, pull the pins for SPIFI or program
  `BOOT_SRC` = SPIFI.
- On a plain LPC4330 the debug port is always on, so a J-Link can always
  rewrite the flash.
- Not checked: a USB update actually refused through the upgrade RPC, and a
  warm reset (RPC 89) going back through the loader.

## Shell tools

Run `tools/usb/boot.sh app` from the bulk bootloader before using the image or
settings helpers. The examples under the standalone app descriptions use
their equivalents in the combined app, not the standalone CDC commands.

```
tools/jlink/flash.sh              # make, flash build/flash-4mb.bin over J-Link, verify, reset
tools/usb/usb.sh flashinfo      # safe first test over USB, writes nothing
tools/usb/upload-app.sh         # build, program and boot the app-2 USB demo
# After the standalone demo, reset the board to return to the bulk bootloader.
tools/jlink/status.sh             # what is the board doing? (J-Link, no halt)

tools/legacy/read-full-flash.sh               # read 4 MiB to flash_full.bin
tools/legacy/read-original-bootloader.sh      # read 0x143f0000 to bootloader_original.bin
tools/legacy/read-original-firmware.sh        # read 0x14030000 to firmware_original.bin
tools/legacy/read-original-settings.sh        # read 0x141c0000 to output/original-settings/
tools/usb/usb-read.sh all.bin               # read the whole flash over USB
tools/usb/usb-flash.sh data.bin 0x14100000  # write 64 KB blocks over USB
tools/usb/usb-flash.sh --unlock             # make, then all of build/flash-4mb.bin over USB
```

Script paths in the table are relative to `tools/` (bash; J-Link ones need SEGGER's `JLinkExe`):

| script | what it does |
|---|---|
| `jlink/flash.sh [FILE [ADDR]]` | J-Link: program, verify, reset and run. No args: `make` + `build/flash-4mb.bin` at `0x14000000`. One image: e.g. `tools/jlink/flash.sh build/bootloader-app.bin 0x14340000` |
| `usb/usb-flash.sh [--unlock] [FILE [ADDR]]` | USB: program whole 64 KB blocks (last one padded with 0xFF), skipping blocks that already match. No args: `make` + `build/flash-4mb.bin`. Boot blocks need `--unlock` |
| `usb/usb-read.sh OUT [ADDR LEN]` | USB: read the flash (default all 4 MB) into a file; ADDR/LEN in 64 KB blocks |
| `legacy/read-full-flash.sh [OUT]` | Read 4 MiB from `0x14000000`; default `flash_full.bin` |
| `legacy/read-original-bootloader.sh [OUT]` | Read 64 KiB from `0x143f0000`; default `bootloader_original.bin` |
| `legacy/read-original-firmware.sh [OUT]` | Read 64 KiB from `0x14030000`; default `firmware_original.bin` |
| `legacy/read-original-settings.sh [OUT]` | Read 64 KiB from `0x141c0000`; default timestamped file in `output/original-settings` |
| `usb/receive-bootloader.sh [OUT]` | Receive the decrypted backed-up bootloader from app-11; default timestamped file in `output/app-4` |
| `usb/receive-firmware.sh [OUT]` | Receive decrypted firmware from app-11; default timestamped file in `output/app-5` |
| `usb/receive-settings.sh {1,2} [OUT]` | Receive decoded settings from app-11 into `output/app-8` |
| `usb/encode-settings.sh {1,2} INPUT [OUT]` | Encrypt settings with app-11 and save a 64 KiB block in `output/app-9` |
| `usb/encode-bootloader.sh INPUT [OUT]` | Send plaintext to app-11 and save the ROM container in `output/app-6` |
| `usb/encode-bootloader-full.sh INPUT [OUT]` | Create a ROM image and full 64 KiB bootloader block in one run |
| `patch-bootloader-jtag.sh INPUT [--write]` | Patch the decrypted bootloader with the CREG5 JTAG-enable stub, encode it with app-6, and (only with `--write`) program block 0. Default writes nothing |
| `usb/encode-firmware-update.sh INPUT [OUT]` | Encode a firmware update using app-11 and hardware key 2 |
| `usb/encode-firmware.sh INPUT [OUT]` | Encode a firmware image using app-11 |
| `usb/encode-firmware-full.sh INPUT [OUT]` | Create an encrypted firmware image and full 64 KiB block in one run |
| `usb/boot.sh app` or `usb/boot.sh N` | Start the installed combined app or numbered image (1–9, 11) at its address in `firmware/layout.mk`. App-10 is launched only through the patched XR RPC |
| `launch-bootloader.sh [--wait SECONDS]` | Send the patched XR GetShutterPolarity RPC and wait for bootloader-app USB (`cafe:4101`) |
| `usb/upload-app.sh [FILE]` | USB: build, program and start the app-2 demo and check its version. With FILE, upload and start it in the primary app slot instead |
| `usb/usb.sh [ARGS ...]` | USB: `usbcmd.py` with PyUSB from `tools/.venv` (made on first run). No args gives an interactive prompt |
| `build/zig.sh ARGS ...` | the pinned Zig (0.17.1, clang 22.1.8) that builds bootloader-jmp, from `tools/.venv` (installed on first run) |
| `jlink/status.sh` | J-Link, no halt: running image, uptime, core/fault state, flash mode, USB state, leftover breakpoints |
| `jlink/reset.sh` | J-Link: reset and run (always lands in bootloader-app) |
| `jlink/clear-debug.sh` | J-Link: clear breakpoints/watchpoints/vector catch left by a debug session |
| `jlink/dump-flash.sh OUT [ADDR LEN]` | J-Link: read the flash (default all 4 MB) into a file |
| `jlink/jlink.sh CMD ...` | run any J-Link Commander commands, e.g. `tools/jlink/jlink.sh "mem32 0xE000ED08,1"` |

J-Link settings come from the environment: `JLINK_SERIAL` (choose a probe
when several are plugged in), `JLINK_DEVICE` (`LPC4330_M4`), `JLINK_SPEED`
(4000), `JLINKEXE`.

`tools/usb/usb.sh --list` lists bulk devices. If multiple boards are connected,
use `tools/usb/usb.sh --device BUS:ADDRESS version` with the current address.
The address can change after reset or boot. With no
arguments it gives an interactive prompt, where `write FILE`,
`read ADDR LEN FILE` and `flash FILE ADDR [unlock]` work too.
