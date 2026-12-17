# Flashing and recovery

**Back up the device first.** The full flash image erases existing firmware,
settings and apps. Use the individual images for upgrades. Run commands
from the repository root.

## Install the combined app

**`firmware/app/`** combines apps 1 through 10 in one USB utility. It is linked
at `0x143e0000` and enumerates as `cafe:4111`. With the bulk bootloader
running, install or replace just the combined app as follows:

```sh
make app
tools/usb/usb-flash.sh build/app.bin 0x143e0000
tools/usb/boot.sh app
tools/usb/usb.sh help
```

## Upgrading from USB serial

The USB bootloader (`cafe:4101`) and combined app (`cafe:4111`) use **vendor
bulk only**. They expose no serial port. The browser, Node CLI and Python
tools won't detect older CDC builds, and older clients won't see these builds.
Standalone apps 2–10 still use CDC.

On a board already running this boot chain, back up flash first. Install just
these two images via J-Link (each command verifies and resets the board).
The app lives in its own `0x143e0000` block; app-9 and standalone app-10 share
`0x143d0000`. **Do not use the full
`build/flash-4mb.bin` for this upgrade**: it erases unrelated firmware and settings.

```sh
make bootloader
make app
tools/jlink/flash.sh build/bootloader-app.bin 0x14340000
tools/jlink/flash.sh build/app.bin 0x143e0000
tools/usb/usb.sh --list
tools/usb/usb.sh flashinfo
tools/usb/boot.sh app
# Wait for the app to re-enumerate.
tools/usb/usb.sh version
```

If the bootloader doesn't appear after J-Link reports a successful verify,
check `tools/jlink/status.sh`. On the tested board, J-Link's reset left the core in
HardFault/LOCKUP with VTOR zero, before the USB bootloader started. A full
watchdog reset restored enumeration. Power-cycle the board after programming
has finished rather than reflashing it.

## Update the USB bootloader and install the standalone loader

On a board already running the bulk bootloader, you can also update it
individually. Use `write` and `boot`
to install and start the main firmware loader.

```sh
make all
tools/usb/usb-flash.sh --unlock build/bootloader-app.bin 0x14340000
tools/usb/usb.sh --write build/app-1.bin "boot 0x14350000"
```

## Flash image

`make` also builds **`build/flash-4mb.bin`**: the whole 4 MB flash with
bootloader-jmp, bootloader-main and bootloader-app in place. Everything else
is 0xFF (erased), including both app slots. You can program
it at `0x14000000` three ways:

- `tools/jlink/flash.sh` over J-Link;
- `tools/usb/usb-flash.sh --unlock` over USB, if bootloader-app is already
  running;
- `loadbin build/flash-4mb.bin 0x14000000` in J-Link Commander.

Both tools only erase and program the 64 KB blocks that differ. Programming
this image also erases both app slots and the existing main firmware.
To use the main firmware loader on a converted device, program
individual blocks as shown above.

## Converting an attached device to this boot chain (`tools/factory/bootchain_flash.mjs`)

Run `npm ci` and `make bootloader` first. The factory conversion tools use the legacy libusb API
(`usb-legacy`, pinned to v2); the app CLI uses WebUSB from `usb` v3.

Reads flash block 0 (0x14000000) from the attached unit to IDENTIFY it
(device c1/b1 match committed 64-byte references under `tools/bootchain_refs/`,
produced from the units' own 4 MB factory dumps; the encrypted units match by
Key1-dependent ciphertext so a cross-unit flash is impossible; device a is
identified structurally by the presence of plaintext reset vectors — no
reference bytes), then programs:

| flash addr | role | written content |
|---|---|---|
| 0x14340000 | bootloader-app (always started, cafe:4101) | bootloader-app.bin + 0xFF |
| 0x14330000 | bootloader-main | blmain.bin + 0xFF |
| 0x14000000 | stage 1, written LAST | device c1/b1: the unit's own encrypted stage-1 container (528 B); device a: bl-14000000.bin (46 B, structural plaintext-vector match) |

The stage-1 write preserves the factory block's metadata: the current block is
read, everything from the first 64-byte 0xFF run onward is kept byte-verbatim
(the `BOOT … 32K_43S30_Bootloader…` record at 0x3FC0 survives), and because the
RPC commit erases the whole 64 KB block, the preserved tail is carried inside
the staged image. Every write is verified by a full-block readback before the
next block is touched ("RPC commit OK" alone is not a persistence proof).

Transports: `--transport rpc` (default; USB RPC 82/80/81, selectors 54/53/2/47
derived from the reconstructed RPC command source, cross-checked across three
firmware targets) or `--transport jlink` (this repo's
`tools/jlink/dump-flash.sh` + `tools/jlink/flash.sh`). RPC writes run one commit per fresh
boot (power-cycled via board3), starting with a self-test at the sanctioned
0x142D0000 window.

```
node tools/factory/bootchain_flash.mjs                     # identify + plan (dry run)
node tools/factory/bootchain_flash.mjs --write             # convert (typed confirmation)
node tools/factory/bootchain_flash.mjs --write --transport jlink
```

The conversion tool checks binary hashes in `tools/bootchain_refs/pins.json`.
It refuses unreviewed rebuilds. The pinned 46-byte stage 1 predates the
author credit; the rebuilt loaders do not match the factory conversion pins.
The two-slot upgrade above does not use the factory conversion tool.

Factory restore: `dd if=<unit dump> of=/tmp/bl0.bin bs=65536 count=1 &&
tools/usb/usb-flash.sh --unlock /tmp/bl0.bin 0x14000000` (over the bl-jmp chain) or
`tools/jlink/flash.sh /tmp/bl0.bin 0x14000000` (J-Link).

## How flashing works

bootloader-app and app-11 share `firmware/common/flash/flash.c`. Both execute
from the flash they write. While SPIFI is in command mode the driver runs
from RAM with interrupts disabled. It uses the ROM for initialization and
memory mapping, but sends serial flash commands directly so it can check
the write-enable latch and failure flags for each erase and page program.

Writes require a 4 MiB device and a direct JEDEC read matching the ROM:

| Device | ID | Protection handling |
| --- | --- | --- |
| W25Q32JV | `EF 40 16` or `EF 70 16` | Uses volatile status writes, accounting for SEC, TB and CMP. With WPS set, unlocks only the target block's locked regions (16 separate 4 KiB sectors at either end of the chip). |
| MX25L3233F | `C2 20 16` | Checks BP3:0 and TB. Preserves QE, SRWD and the configuration byte, including OTP TB. Reads E_FAIL/P_FAIL from the security register. |
| S25FL032P | `01 02 15 4D` | Clears stale error flags, requires BP2:0 clear for sector erase and refuses frozen protection. Writes only the status byte, not the configuration register. |

The driver verifies protection changes before erasing. It checks the whole
64 KiB for `0xff` before programming 256-byte pages, skipping blank pages.
It restores changed protection and disables writing even on a normal error
path, then restores memory mode and checks the whole block's CRC on success.
Unknown IDs and failed protection checks stop the write before erase.
An unresponsive controller or persistently busy flash triggers a watchdog
reset rather than returning to code in unavailable flash.

**Keep power connected.** BP changes can temporarily expose more than one
block. On Macronix and on Infineon with nonvolatile BP, a power cut can
leave protection changed. A protection restore error can occur **after**
data was written: check both the contents and protection before retrying.
The separate USB `unlock` requirement for boot blocks still applies.

Why the extra `spifi_init()`: on the bench board (W25Q32, SPIFI at 12 MHz),
going straight from an erase/program back to memory mode left the flash
reading as all ones. The ROM's verify then failed, and the return into
flash code executed `0xFFFF…` (NOCP fault). `spifi_init()` +
`set_mem_mode()` is the sequence that worked every time.

**bootloader-app's own block** can't be written that way: after the erase,
there's no code to return to. For `program <BLAPP_BASE>`, bootloader-app
works through these steps:
1. Check the ID, test write enable and restore protection without erasing.
2. Reply `ok: writing bootloader-app, then reset`.
3. Stop USB, so the host sees a detach.
4. Hand over to one RAM function that erases, programs and verifies the
   block (up to 3 tries), then resets the chip through the watchdog.

The host waits for the port to go away and come back, then checks the
block with `crc`. `usb-flash.sh` writes this block last. A power cut during
that second or so leaves no bootloader-app; recover with J-Link
(`tools/jlink/flash.sh`).

Guards: nothing is written unless the ROM driver table points into ROM, and
the driver reports the flash at `0x14000000` or its `0x80000000` alias
(the LPC4330 ROM reports the alias) with the 4 MB the layout
needs. Addresses must be 64 KB aligned and inside the flash.
