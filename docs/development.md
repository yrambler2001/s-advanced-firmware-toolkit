# Development and testing

## Build and test

```
git clone https://github.com/yrambler2001/s-advanced-firmware-toolkit.git
cd s-advanced-firmware-toolkit
git submodule update --init     # fetches TinyUSB 0.21.0
make            # combined app, bootloaders and build/flash-4mb.bin
make app        # build/app.bin only
make bootloader # all three stages, including the SRAM jump variant
make standalone # build/app-1.bin through build/app-10.bin
make all        # default and standalone builds
make clean      # remove generated MCU and emulator outputs
make test       # boot chain in Unicorn (pip install unicorn)
npm ci
npm test                # shared USB protocol and CLI tests, translations (jsdom)
npm run test:browser    # type-check, build both targets, exercise offline UI with mock USB,
                        # the 360 px layout in every language
python3 tools/test_bootloader_jtagpatch.py    # no-hardware JTAG-enable patch self-check
tools/.venv/bin/python tests/test_usb_bulk.py  # requires PyUSB
```

`make` needs `arm-none-eabi-gcc` and `python3`. The first build also
downloads Zig for bootloader-jmp (`pip install ziglang==0.17.1` into
`tools/.venv`, about 50 MB).

The emulator does not model real clock or USB timing. It checks:

- the loader logic with probe images (`tests/emulator/probe.c`);
- the hand-off into the app slot with the real `start_image()`
  (`tests/emulator/handoff.c`);
- the real bootloader-app up to its first instruction;
- both flash drivers against simulated SPIFI registers and stubbed ROM and
  USB calls, including protection, failed operations and self-write retries;
- the bulk descriptors, partial writes, a five-second TX stall, and recovery
  with pending uploads and unlocks cleared on a new session;
- CRC framing for decoded images, settings and all four encoders using a
  simulated ROM cipher, including rejection of corrupt uploads;
- that both app binaries pass the vector checks for their slots;
- that `build/flash-4mb.bin` itself boots to bootloader-app with both app slots empty;
- bootloader-jmp's SRAM build started at `0x10000000` with flash block 0
  erased, and that both of its builds are the same code.

## CI and publishing

[CI](../.github/workflows/ci.yml) skips all runner jobs while the repository
is private. Once public, branch pushes, pull requests, version tags (`v*`)
and manual runs build and test the firmware and host tools without hardware.

1. After making the repository public, select **Settings → Pages → Build and
   deployment → Source → GitHub Actions**.
2. The visibility change starts CI on the default branch. If Pages wasn't
   enabled when CI checked, select **Actions → CI → Run workflow → main**.
3. Each successful push to `main` deploys only `dist/web/` to
   [GitHub Pages](https://yrambler2001.github.io/s-advanced-firmware-toolkit/).
   Pull requests never deploy.

Pushing a `v*` tag creates a GitHub Release with generated notes after both
jobs pass. No binaries, offline HTML, ZIPs or checksums are attached by CI.

## Electron WebUSB tests

`npm run test:browser` uses a simulated app. To test the simulated bootloader,
run `npm run test:electron -- --mock --bootloader`. Neither needs a board.
The tests load the production single-file build, not the development server.

Close other USB clients and connect exactly one matching board. Use a
current **post-flash** 4 MiB dump from the same board as the reference.
The test runs the real page in a hidden Electron window. It never writes
flash, unlocks, boots or resets the board. The npm script fetches the
pinned Electron version on demand; the app test also needs `unzip`.

```sh
mkdir -p output
tools/jlink/dump-flash.sh output/reference.bin
# With bootloader-app running:
npm run test:electron -- output/reference.bin --bootloader
tools/usb/boot.sh app
# After the app enumerates:
npm run test:electron -- output/reference.bin
npm run test:electron -- output/reference.bin --reads 24
```

Both modes interrupt a read after the header, corrupt the retried payload
on the host and require recovery on attempt three. Each full read (default
two) must match the reference SHA-256 and return `pong` afterward. The
midpoint reconnect is deliberate. App mode also tests rejection of a
corrupted encoder upload, round-trips the identified settings, and clicks
**Read** to verify the timestamped ZIP, its CRCs, flash hash and decoded
file sizes. It compares every archived file with a separate CLI snapshot
and checks the **Patch** tab's enabled actions against the ZIP's
decoded firmware hash without applying any patch. This requires decodable
firmware, main bootloader and settings.

## Gotchas

* **Hardware coverage.** Tested bootloader-app 0.4 and app-11 0.5 on
  macOS with an LPC4330 and W25Q32 (JEDEC `EF 40 16`). Both enumerated
  at high speed. Full 4 MiB reads with Node, Python and Electron WebUSB
  matched the J-Link dump through both images. Node and Python produced
  identical results for all four encoders. Re-encoded firmware, backed-up
  bootloader and variant 1 settings matched flash.

  J-Link installed the USB bootloader. Its direct-command writer programmed
  the app slot over USB: a deliberately wrong upload CRC was rejected,
  then Python discarded the success acknowledgement to simulate a timeout
  and verified the destination CRC without another write. J-Link confirmed
  that only the two intended slots changed. This test did not exercise
  bootloader self-update or programming flash from the running app.

  The earlier ROM-based writer was tested on an LPC4330
  with a 24 MHz crystal and a W25Q32 (JEDEC `EF 40 16`) on SPIFI:
  - `build/flash-4mb.bin` over J-Link;
  - bootloader-app enumerating at high speed, and `flashinfo`;
  - `write` and `boot` of the USB demo before its move to the second slot, its own USB port, and `reset` back;
  - `read` of the whole chip;
  - `program` of free blocks, of the boot blocks and of bootloader-app
    itself.

  Other flash chips are untested. bootloader-jmp's Zig build (`bl-14000000`
  in block 0, `bl-10000000` from SRAM) has only run in the emulator so far;
  the board was last flashed with its earlier arm-none-eabi-gcc build, the
  same jump in different instructions.
* **USB SET_ADDRESS.** TinyUSB's ChipIdea driver writes DEVICEADDR after
  queuing the status ZLP. Running from SPIFI that's too late, and macOS failed
  enumeration with "transaction error" on the first request to the new
  address. `__wrap_dcd_set_address` in `firmware/common/usb/usb_command.c` (linked with
  `-Wl,--wrap`, see `firmware/common/app.mk`) writes the address first. TinyUSB
  itself is unmodified.
* **TinyUSB counts are 16 bits.** The buffered vendor stream narrows counts
  to 16 bits internally. A single 65,536-byte request would become zero.
  `usb_write()` and the raw flash upload loops pass at most one FIFO's worth at a time.
* **ROM driver interface.** `build/spifi_rom.h` was written from
  memory of NXP's `spifi_rom_api.h`. The function table (at `0x104075DC` on
  this chip) and the base/size/ID fields check out on hardware. If
  `flashinfo` reports an odd base or size on another chip, writes are
  refused.
* **Debugger leftovers.** A J-Link breakpoint or vector catch left armed
  after a session survives a reset and turns into a HardFault (HFSR
  DEBUGEVT) once no debugger is attached. `tools/jlink/clear-debug.sh` clears
  them.
* **A hang during write.** If the board hangs while writing a block other
  than bootloader-app's, power-cycle it: the boot ROM re-initialises the
  flash and bootloader-app comes back.
* **USB doesn't show up.** Check the clocks first (`clock.c` assumes a
  24 MHz crystal); a PLL that doesn't lock hangs in `clock_init()`.
  USB0_VBUS must see 5 V.
* **SPIFI speed.** `clock.c` runs the SPIFI from the 12 MHz IRC, so
  execute-in-place is slow, and so is `read` (about 210 KB/s). Raise it
  once you know your flash's limits.
* **USB IDs.** `0xCafe` is TinyUSB's test vendor ID: fine for development,
  but a product needs its own.
* **Flash size.** The layout assumes a 4 MB part (`SPIFI_SIZE`). On a
  smaller chip, addresses wrap silently. Writes check the size the ROM
  driver reports.
* **Checksum.** `firmware/bootloader/jmp/tools/post.py` writes the LPC vector
  checksum at `0x1C` of stage 1. I'm not sure the SPIFI boot path checks it,
  but it does no harm.
