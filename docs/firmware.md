# MCU firmware

## Combined app

**`firmware/app/`** combines apps 1 through 10 in one USB utility. It is linked
at `0x143e0000` and enumerates as `cafe:4111`. With the bulk bootloader
running, install or replace just the combined app as follows:

```sh
make app
tools/usb/usb-flash.sh build/app.bin 0x143e0000
tools/usb/boot.sh app
tools/usb/usb.sh help
```

The name on the wire remains `app-11`. See the [USB protocol](usb-protocol.md)
for commands and [host guide](tools.md) for the CLI and browser.

## Bootloaders

**`firmware/bootloader/jmp/`**, stage 1. It branches to the address stored at
`BLMAIN_BASE + 4` (`0x14330004`, bootloader-main's reset handler). It has
no checks and changes no registers. It rarely needs rewriting: only when
bootloader-main moves.

One source (`bl.c`, `bl.ld`) is built once for each `bl-<ADDR>.ld`. The
code is the same in each build; only the vector table differs:

| build | runs from | for |
|---|---|---|
| `bl-14000000` | SPIFI flash block 0 | the boot ROM starts it; it's the one in `build/flash-4mb.bin` |
| `bl-10000000` | local SRAM at `0x10000000` | something else copies it there and starts it, with the flash already readable (memory mode) |

Each build gives:
- `bl-<ADDR>.elf`;
- `.bin`, with the vector checksum at `0x1C` filled in;
- `.lst`;
- `.h`: the `.bin` as `bootloader_jmp_<addr>_bytes[]`, plus its address,
  `BLMAIN_BASE` and SHA256.

`firmware/bootloader/jmp/tools/post.py` does the checksum, the vector checks and the header.

The compiler is Zig 0.17.1 (clang 22.1.8), not arm-none-eabi-gcc. It's
pinned so the bytes come out the same on every machine, and
`tools/build/zig.sh` installs it into `tools/.venv` on first use.

**`firmware/bootloader/main/`**, stage 2. It sets its own SP and VTOR, checks
bootloader-app's vector table and starts it as if from reset: `MSP` = word 0,
`VTOR`, `CONTROL` = 0, `LR` = `0xFFFFFFFF`, interrupts off and un-pended
(`start_image()` in `firmware/common/boot_common.h`). It never starts the app slot.

**`firmware/bootloader/plain/`**, the plain-loader: stage 1 for a camera
board whose LPC43S30 was replaced by a plain LPC4330. It is not part of
`build/flash-4mb.bin`. The Read ZIP's plain-LPC4330 images hold it in block 0
(see [Plain-LPC4330 images](tools.md#plain-lpc4330-images)). It is built with
the same pinned Zig; `host/shared/plain-loader.ts` is its committed copy.

The [USB bootloader](../firmware/bootloader/usb/) runs after reset. Its
[command reference](usb-protocol.md#usb-bootloader) describes slot uploads,
raw flash operations and starting an image.

## Standalone images

Use `make standalone` to build all ten images. The USB examples for apps 3–9
use their equivalents in the combined app, not the standalone CDC protocol.

**`firmware/standalone/app-1/`** loads the existing main firmware from flash. It scans
the `CODE` window at `0x14030000` and falls back to the first 128 KB of flash.
It uses the ROM AES engine with OTP key 1 to verify the image MAC and decrypt
the payload in 512-byte chunks into SRAM at `0x10000000`. It sets VTOR and
MSP from the RAM image and passes the flash slot address in R0 to the reset
handler. The loader reads through the existing SPIFI memory window. If it
finds no valid image, it waits for reset.

**`firmware/standalone/app-2/`** brings up the USB CDC demo (`cafe:4002`) with
`ping`, `version`, `uptime`, `echo`, `reset` and `help`. Add demo
commands in `handle()` in `firmware/standalone/app-2/main.c`.

**`firmware/standalone/app-3/`** is a firmware update encoder at `0x14370000`, enumerating as
`cafe:4003`. It accepts a plaintext firmware file through USB CDC and creates
an update image using hardware key slot 2. Use the combined app equivalent with:

```sh
tools/usb/boot.sh app
tools/usb/encode-firmware-update.sh path/to/firmware.bin
```

The encoder accepts 1–65,024 bytes, pads the payload with `0xff` to a 512-byte
boundary, and saves the encrypted header and payload in a timestamped file under
`output/app-3`. An optional output filename, `--device BUS:ADDRESS`, and `--timeout` may be
specified. On the wire, send `encode <length>`, wait for `ready <length>`, then
send the input bytes. App-3 replies `data <length>` followed by the encoded bytes.

**`firmware/standalone/app-4/` and `firmware/standalone/app-5/`** authenticate and decrypt images, then send the
plaintext over USB CDC. App-4 reads the backed-up bootloader at `0x143f0000`;
app-5 searches for firmware in the CODE window. Each accepts the `dump`
command and replies with `data <length>\r\n` followed by that many binary
bytes. The receiver scripts save complete responses to timestamped files:

```sh
tools/usb/boot.sh app
tools/usb/receive-bootloader.sh
tools/usb/receive-firmware.sh
```

The address-based boot command requires the updated bootloader-app. The
[raw read scripts](tools.md#shell-tools) return encrypted flash blocks; the receiver scripts return
authenticated, decrypted payloads. An optional output filename can be passed
to each script. `receive-bootloader.sh` and `receive-firmware.sh` also accept
`--device BUS:ADDRESS` and `--timeout`.

**JTAG-enable byte patch.** The factory bootloader never touches CREG5
(`0x40043118`), so SWD is only usable while the custom bootloader-app or
another image that writes CREG5 is running. `tools/patch-bootloader-jtag.sh`
takes the *decrypted* 8 KB image, retargets the reset path's final `B.W`
(`0x10000354`) through a 32-byte CREG5 stub dropped into the unused zero
tail at `0x10001C24`

```
*creg5 = (*creg5 & ~JTAG_CLEAR_BIT) | JTAG_ACCESS_BITS;   // bit 7 clear, 9|6|5 set
```

(the same write `bootloader-app/main.c` performs at the top of `main`),
and then falls through to the untouched C entry. After this, every boot
through the factory bootloader — power-on, watchdog, `boot <addr>` —
enables JTAG/SWD before any application runs.

```sh
tools/usb/receive-bootloader.sh            # decrypted factory bootloader from app-4
tools/patch-bootloader-jtag.sh output/app-4/bootloader-*.bin
# files only (default). To actually write block 0:
tools/patch-bootloader-jtag.sh output/app-4/bootloader-*.bin --write
```

`--write` programs **block 0** (`0x14000000`) over USB with `--unlock`
(or `--transport jlink`). Block 0 is the unit's real boot device: a bad
write takes USB down with it, and J-Link recovers from the block-0 backup
(`output/bootchain_*/block0_factory.bin`). The 16 extra ciphertext bytes
the factory block carries past the declared image length are not
preserved; the full-block rebuild drops them. `--assemble` re-builds the
stub with `arm-none-eabi` and refuses if it does not equal the committed
bytes. `tools/test_bootloader_jtagpatch.py` is the no-hardware self-check.

**`firmware/standalone/app-6/`** creates an LPC43S30 ROM boot container using the device's
hardware key 1. It is linked at `0x143a0000` and enumerates as `cafe:4006`.
The host sends `encode <length>`, waits for `ready <length>`, then sends the
plaintext bytes. App-6 returns `data <length>` and the binary container.
Inputs from 1 to 65,024 bytes are padded with `0xff` to a 512-byte boundary.
The returned image contains the 16-byte header and padded ciphertext; unrelated
flash-block metadata is not included.

```sh
tools/usb/boot.sh app
tools/usb/encode-bootloader.sh output/build/bootloader-20261206-154632-788602.bin
```

The encoder saves a timestamped file in `output/app-6` by default, and accepts
an optional output filename, `--device BUS:ADDRESS`, and `--timeout`.
`tools/usb/encode-bootloader-full.sh INPUT` creates both the ROM container and a
64 KiB block in one transfer. It constructs a `BOOT` trailer with embedded
metadata from the reference bootloader, updates the image length, and places
the trailer at the end of the image's 16 KiB span. Unused bytes are `0xff`.
Both files are saved under `output/app-6` by default. The embedded timestamp,
version and model identify the reference bootloader and may not describe other
inputs or devices.

**`firmware/standalone/app-7/`** encodes a plaintext firmware image using hardware key 1. It is
linked at `0x143b0000` and enumerates as `cafe:4007`. Its serial `encode`
protocol matches app-6. To create both the encrypted image and a full block:

```sh
tools/usb/boot.sh app
tools/usb/encode-firmware-full.sh path/to/firmware.bin
```

The full-block tool places a `CODE` trailer at the end of the image's 16 KiB
span and fills unused bytes with `0xff`. Its embedded metadata is from the
reference firmware and may not describe a different image or device. Outputs
are saved in `output/app-7` by default; `--device BUS:ADDRESS` and `--timeout` are supported.

**`firmware/standalone/app-8/`** reads encrypted settings at `0x141c0000` and decrypts them
using hardware key slot 2 and the IV from `0x14020004`. Choose the firmware
variant when receiving:

```sh
tools/usb/boot.sh app
tools/usb/receive-settings.sh 1  # two 64-byte pages, fields +0x18/+0x1a set to 76/0
# or tools/usb/receive-settings.sh 2  # one 64-byte page, both fields cleared
```

The receiver saves two timestamped files under `output/app-8`: `-decoded.bin`
contains the raw decrypted pages, and `-decoded-processed-by-fw.bin` includes
the field overrides. An optional output filename prefix, `--device BUS:ADDRESS`, and
`--timeout` may be specified. The serial commands `dump 1` and `dump 2` return
a `data <length>` line followed by the raw pages and then the processed pages.

**`firmware/standalone/app-9/`** encrypts a 128-byte variant 1 or 64-byte variant 2 settings
file with the device's hardware key and configuration IV. It is linked at
`0x143d0000` and enumerates as `cafe:4009`.

```sh
tools/usb/boot.sh app
tools/usb/encode-settings.sh 1 path/to/settings.bin
```

The host saves a 64 KiB block in `output/app-9`, with encrypted settings at
the start and `0xff` padding. An optional output filename, `--device BUS:ADDRESS`, and
`--timeout` may be specified. The firmware-processed app-8 output overrides the fields at offsets `0x18`
and `0x1a` in each page, so re-encoding it may not reproduce the original
ciphertext. Use the raw `-decoded.bin` output for a lossless round trip. App-9 verifies its encryption by decrypting
and comparing the result to the supplied input before returning it.

**Shared slot:** app-9 and app-10 are alternative builds for offset
`0x3d0000`. Installing either replaces the other. app-10 is entered only
through the patched XR RPC (or the AA02 overflow launcher); app-11 has its
own block at `0x3e0000`.

**`firmware/standalone/app-10/`** is an experimental launcher at `0x143d0000`
for the patched Compact XR 4.8.2.1 `GetShutterPolarity` RPC. It defers the
handoff out of USB interrupt context, stops USB and DMA, and enters
bootloader-app at `0x14340000`. It is not a standalone USB app.

```sh
make -C firmware/standalone/app-10
tools/jlink/flash.sh build/app-10.bin 0x143d0000
tools/launch-bootloader.sh
tools/usb/usb.sh ping version
```

The launch tool sends a device-recipient USB vendor IN request (`0xc0`),
request `0x39`, value and index zero, requesting two bytes. It expects exactly
one `289d:0010` camera and waits for `cafe:4101` to appear. It uses PyUSB and
libusb; the wrapper installs PyUSB into `tools/.venv` if needed.
`tools/patch-xr-launcher.py` builds the experimental patched camera firmware
image that enters app-10's reset vector.

On the tested camera the RPC reached bootloader-app; `ping`, `version`,
`flashinfo` and a flash block CRC passed. The launcher clears
the camera firmware's `SLEEPONEXIT` setting so the bootloader's foreground USB
task can run. Streaming handoff and flash writes are not verified. The factory
boot chain is not modified. Do not start app-10 via the bootloader's `boot`
command: its entry point expects the RPC handler's arguments.

## Shared code

**`firmware/common/`** provides shared startup and USB code.

| file | what |
|---|---|
| `boot_common.h` | flash layout checks, image check, `start_image()`, `chip_reset()` (also used by bootloader-main) |
| `startup.c` | vector table (all 53 IRQs, weak), SP/VTOR, FPU, `.data`/`.bss`/`.ramfunc` set-up |
| `clock.c` | 24 MHz crystal → CPU 96 MHz, USB 480 MHz; `clock_deinit()` undoes it |
| `flash/` | SPIFI driver and ROM interface shared by the app and USB bootloader |
| `usb/usb_command.c` | USB start/stop, line input, reply output, common commands |
| `usb/usb_descriptors.c`, `usb/tusb_config.h` | TinyUSB vendor bulk or standalone CDC setup; product ID/name from each app's `app_config.h` |
| `app.ld`, `app.mk` | shared linker script and build; each app's Makefile sets name, address, sources |
| `port/` | stand-ins for LPCOpen's `chip.h` and the C library functions TinyUSB needs |

TinyUSB 0.21.0 (MIT) is a git submodule in `third_party/tinyusb`, pinned
to the 0.21.0 commit. It's used unmodified; only `src/` is built.

## What a slot image must do

- be linked for the app slot (`APP_SLOT_BASE`, `0x14350000`, or `0x0`) and
  be at most 64 KB. `write` refuses images whose vector table doesn't fit;
- set up its own clocks: it starts on the 12 MHz IRC, PLLs off, USB off,
  like after a reset (the crystal is left running).
