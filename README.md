# LPC4330 SPIFI boot chain with a USB bootloader

```
SPIFI flash                                         CPU address
0x000000  bootloader-jmp/bl-14000000.bin      46 B  0x14000000  <- boot ROM starts here
   ...    free
0x330000  bootloader-main/blmain.bin         316 B  0x14330000  (64 KB)
0x340000  bootloader-app/bootloader-app.bin 13.0 KB 0x14340000  (64 KB)  always started
0x350000  app-1/app-1.bin                          0x14350000  (64 KB)  main firmware loader
0x360000  app-2/app-2.bin                    9.1 KB 0x14360000  (64 KB)  USB demo
0x370000  app-3/app-3.bin                          0x14370000  (64 KB)  firmware update encoder
0x380000  app-4/app-4.bin                         0x14380000  (64 KB)  bootloader dump
0x390000  app-5/app-5.bin                         0x14390000  (64 KB)  firmware dump
0x3a0000  app-6/app-6.bin                         0x143a0000  (64 KB)  bootloader encoder
0x3b0000  app-7/app-7.bin                         0x143b0000  (64 KB)  firmware encoder
0x3c0000  app-8/app-8.bin                         0x143c0000  (64 KB)  settings decoder
0x3d0000  app-9/app-9.bin                         0x143d0000  (64 KB)  settings encoder
0x3e0000  app-10/app-10.bin                       0x143e0000  (64 KB)  bootloader launcher
   ...    free
0x3f0000  saved original bootloader               0x143f0000  (64 KB)
0x400000  end of a 4 MB part
```

The addresses live in **`layout.mk`**, and nowhere else. The Makefiles pass
them to the C code, and `tools/` and `test/` read the file. Each image is
one 64 KB erase block. To move an image, change `layout.mk`, run `make`,
and flash `flash-4mb.bin`; stage 1 changes too, since it holds
bootloader-main's address.

```
boot ROM -> bootloader-jmp -> bootloader-main -> bootloader-app (USB serial, cafe:4001)
                                                    | boot <addr> -> app-1 -> existing main firmware
                                                    | boot <addr> -> app-2 (USB serial, cafe:4002)
                                                    | boot <addr> -> app-3 (USB serial, cafe:4003)
                                                    | boot <addr> -> app-4 (USB serial, cafe:4004)
                                                    | boot <addr> -> app-5 (USB serial, cafe:4005)
                                                    | boot <addr> -> app-6 (USB serial, cafe:4006)
                                                    | boot <addr> -> app-7 (USB serial, cafe:4007)
                                                    | boot <addr> -> app-8 (USB serial, cafe:4008)
                                                    | boot <addr> -> app-9 (USB serial, cafe:4009)
  patched XR GetShutterPolarity RPC -> app-10 -> bootloader-app
```

Every reset and power cycle lands in bootloader-app, so a bad image in the
app slot can't lock you out.

## Converting an attached device to this boot chain (`tools/bootchain_flash.mjs`)

Reads flash block 0 (0x14000000) from the attached unit to IDENTIFY it
(device c1/b1 match committed 64-byte references under `tools/bootchain_refs/`,
produced from the units' own 4 MB factory dumps; the encrypted units match by
Key1-dependent ciphertext so a cross-unit flash is impossible; device a is
identified structurally by the presence of plaintext reset vectors — no
reference bytes), then programs:

| flash addr | role | written content |
|---|---|---|
| 0x14340000 | bootloader-app (always started, cafe:4001) | bootloader-app.bin + 0xFF |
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
`tools/dump-flash.sh` + `tools/flash.sh`). RPC writes run one commit per fresh
boot (power-cycled via board3), starting with a self-test at the sanctioned
0x142D0000 window.

```
node tools/bootchain_flash.mjs                     # identify + plan (dry run)
node tools/bootchain_flash.mjs --write             # convert (typed confirmation)
node tools/bootchain_flash.mjs --write --transport jlink
```

Factory restore: `dd if=<unit dump> of=/tmp/bl0.bin bs=65536 count=1 &&
tools/usb-flash.sh /tmp/bl0.bin 0x14000000 --unlock` (over the bl-jmp chain) or
`tools/flash.sh /tmp/bl0.bin 0x14000000` (J-Link).

## Flash image

`make` also builds **`flash-4mb.bin`**: the whole 4 MB flash with
bootloader-jmp, bootloader-main and bootloader-app in place. Everything else
is 0xFF (erased), including both app slots. You can program
it at `0x14000000` three ways:

- `tools/flash.sh` over J-Link;
- `tools/usb-flash.sh --unlock` over USB, if bootloader-app is already
  running (see below);
- `loadbin flash-4mb.bin 0x14000000` in J-Link Commander.

Both tools only erase and program the 64 KB blocks that differ. Programming
this image also erases both app slots and the existing main firmware.
To use the main firmware loader on a converted device, program
individual blocks as shown below.

## Using it

```
tools/flash.sh              # make, flash flash-4mb.bin over J-Link, verify, reset
tools/usb.sh flashinfo      # safe first test over USB, writes nothing
tools/upload-app.sh         # build, program and boot the app-2 USB demo
tools/usb.sh version        # now answered by app-2
tools/usb.sh reset          # back to bootloader-app
tools/status.sh             # what is the board doing? (J-Link, no halt)

tools/read-full-flash.sh               # read 4 MiB to flash_full.bin
tools/read-original-bootloader.sh      # read 0x143f0000 to bootloader_original.bin
tools/read-original-firmware.sh        # read 0x14030000 to firmware_original.bin
tools/read-original-settings.sh        # read 0x141c0000 to output/original-settings/
tools/usb-read.sh all.bin               # read the whole flash over USB
tools/usb-flash.sh data.bin 0x14100000  # write 64 KB blocks over USB
tools/usb-flash.sh --unlock             # make, then all of flash-4mb.bin over USB
```

Scripts in `tools/` (bash; J-Link ones need SEGGER's `JLinkExe`):

| script | what it does |
|---|---|
| `flash.sh [FILE [ADDR]]` | J-Link: program, verify, reset and run. No args: `make` + `flash-4mb.bin` at `0x14000000`. One image: e.g. `tools/flash.sh bootloader-app/bootloader-app.bin 0x14340000` |
| `usb-flash.sh [--unlock] [FILE [ADDR]]` | USB: program whole 64 KB blocks (last one padded with 0xFF), skipping blocks that already match. No args: `make` + `flash-4mb.bin`. Boot blocks need `--unlock` |
| `usb-read.sh OUT [ADDR LEN]` | USB: read the flash (default all 4 MB, about 20 s) into a file; ADDR/LEN in 64 KB blocks |
| `read-full-flash.sh [OUT]` | Read 4 MiB from `0x14000000`; default `flash_full.bin` |
| `read-original-bootloader.sh [OUT]` | Read 64 KiB from `0x143f0000`; default `bootloader_original.bin` |
| `read-original-firmware.sh [OUT]` | Read 64 KiB from `0x14030000`; default `firmware_original.bin` |
| `read-original-settings.sh [OUT]` | Read 64 KiB from `0x141c0000`; default timestamped file in `output/original-settings` |
| `receive-bootloader.sh [OUT]` | Receive app-4 decrypted output; default timestamped file in `output/app-4` |
| `receive-firmware.sh [OUT]` | Receive app-5 decrypted output; default timestamped file in `output/app-5` |
| `receive-settings.sh {1,2} [OUT]` | Receive decoded settings from app-8 into `output/app-8` |
| `encode-settings.sh {1,2} INPUT [OUT]` | Encrypt settings with app-9 and save a 64 KiB block in `output/app-9` |
| `encode-bootloader.sh INPUT [OUT]` | Send plaintext to app-6 and save the ROM container in `output/app-6` |
| `encode-bootloader-full.sh INPUT [OUT]` | Create a ROM image and full 64 KiB bootloader block in one run |
| `patch-bootloader-jtag.sh INPUT [--write]` | Patch the decrypted bootloader with the CREG5 JTAG-enable stub, encode it with app-6, and (only with `--write`) program block 0. Default writes nothing |
| `encode-firmware-update.sh INPUT [OUT]` | Encode a firmware update using app-3 and hardware key 2 |
| `encode-firmware.sh INPUT [OUT]` | Encode a firmware image using app-7 |
| `encode-firmware-full.sh INPUT [OUT]` | Create an encrypted firmware image and full 64 KiB block in one run |
| `boot-1.sh` … `boot-9.sh` | Start the corresponding app at its address in `layout.mk` |
| `launch-bootloader.sh [--wait SECONDS]` | Send the patched XR GetShutterPolarity RPC and wait for bootloader-app USB |
| `upload-app.sh [FILE]` | USB: build, program and start the app-2 demo and check its version. With FILE, upload and start it in the primary app slot instead |
| `usb.sh [ARGS ...]` | USB: `usbcmd.py` with pyserial from `tools/.venv` (made on first run). No args gives an interactive prompt |
| `zig.sh ARGS ...` | the pinned Zig (0.17.1, clang 22.1.8) that builds bootloader-jmp, from `tools/.venv` (installed on first run) |
| `status.sh` | J-Link, no halt: running image, uptime, core/fault state, flash mode, USB state, leftover breakpoints |
| `reset.sh` | J-Link: reset and run (always lands in bootloader-app) |
| `clear-debug.sh` | J-Link: clear breakpoints/watchpoints/vector catch left by a debug session |
| `dump-flash.sh OUT [ADDR LEN]` | J-Link: read the flash (default all 4 MB) into a file |
| `jlink.sh CMD ...` | run any J-Link Commander commands, e.g. `tools/jlink.sh "mem32 0xE000ED08,1"` |

J-Link settings come from the environment: `JLINK_SERIAL` (choose a probe
when several are plugged in), `JLINK_DEVICE` (`LPC4330_M4`), `JLINK_SPEED`
(4000), `JLINKEXE`.

`usbcmd.py` finds whichever of the two devices is plugged in. With no
arguments it gives an interactive prompt, where `write FILE`,
`read ADDR LEN FILE` and `flash FILE ADDR [unlock]` work too.

## The images

**`bootloader-jmp/`**, stage 1. It branches to the address stored at
`BLMAIN_BASE + 4` (`0x14330004`, bootloader-main's reset handler). It has
no checks and changes no registers. It rarely needs rewriting: only when
bootloader-main moves.

One source (`bl.c`, `bl.ld`) is built once for each `bl-<ADDR>.ld`. The
code is the same in each build; only the vector table differs:

| build | runs from | for |
|---|---|---|
| `bl-14000000` | SPIFI flash block 0 | the boot ROM starts it; it's the one in `flash-4mb.bin` |
| `bl-10000000` | local SRAM at `0x10000000` | something else copies it there and starts it, with the flash already readable (memory mode) |

Each build gives:
- `bl-<ADDR>.elf`;
- `.bin`, with the vector checksum at `0x1C` filled in;
- `.lst`;
- `.h`: the `.bin` as `bootloader_jmp_<addr>_bytes[]`, plus its address,
  `BLMAIN_BASE` and SHA256.

`tools/post.py` does the checksum, the vector checks and the header.

The compiler is Zig 0.17.1 (clang 22.1.8), not arm-none-eabi-gcc. It's
pinned so the bytes come out the same on every machine, and
`tools/zig.sh` installs it into `tools/.venv` on first use.

**`bootloader-main/`**, stage 2. It sets its own SP and VTOR, checks
bootloader-app's vector table and starts it as if from reset: `MSP` = word 0,
`VTOR`, `CONTROL` = 0, `LR` = `0xFFFFFFFF`, interrupts off and un-pended
(`start_image()` in `common/boot_common.h`). It never starts the app slot.

**`bootloader-app/`** sets the CREG5 JTAG access bits at startup, then opens
a USB CDC serial port with these commands
(`<addr>` is a hex CPU address of a 64 KB block, e.g. `14100000`):

| command                  | what it does |
|--------------------------|--------------|
| `flashinfo`              | runs the boot ROM flash driver's init, reports JEDEC ID and size. Writes nothing. |
| `write <len> <crc32>`    | app slot upload: replies `ready`, receives `<len>` raw bytes, checks CRC and that the image is linked for the app slot, pads it with 0xFF, erases + programs the slot, verifies, replies `ok …` |
| `read <addr>`            | replies `data 65536 <crc32>`, then the block's 65536 raw bytes |
| `crc <addr>`             | replies `crc <crc32>` of the block |
| `program <addr> <crc32>` | replies `ready`, receives exactly 65536 raw bytes, checks CRC, erases + programs the block, verifies, replies `ok …`. No check of the contents |
| `unlock`                 | lets the *next* command program a boot block. Any other command in between locks again |
| `boot <addr>`            | checks and starts the image at the given 64 KiB-aligned flash address |
| `reset`                  | chip reset (watchdog), back to bootloader-app |
| `ping`, `version`, `uptime`, `echo <text>`, `help` | as named |

The **boot blocks** are `0x14000000` (bootloader-jmp), `BLMAIN_BASE` and
`BLAPP_BASE`. A bad write to any of them leaves the board unable to reach
USB, and only J-Link brings it back. Without `unlock`, `program` refuses
them. `usb-flash.sh` also refuses data whose vector table can't boot from
that address, because that is usually a wrong file or a wrong address.

**`app-1/`** loads the existing main firmware from flash. It scans
the `CODE` window at `0x14030000` and falls back to the first 128 KB of flash.
It uses the ROM AES engine with OTP key 1 to verify the image MAC and decrypt
the payload in 512-byte chunks into SRAM at `0x10000000`. It sets VTOR and
MSP from the RAM image and passes the flash slot address in R0 to the reset
handler. The loader reads through the existing SPIFI memory window. If it
finds no valid image, it waits for reset.

**`app-3/`** is a firmware update encoder at `0x14370000`, enumerating as
`cafe:4003`. It accepts a plaintext firmware file through USB CDC and creates
an update image using hardware key slot 2. Install and use it with:

```sh
make -C app-3
tools/usb-flash.sh app-3/app-3.bin 0x14370000
tools/boot-3.sh
tools/encode-firmware-update.sh path/to/firmware.bin
```

The encoder accepts 1–65,024 bytes, pads the payload with `0xff` to a 512-byte
boundary, and saves the encrypted header and payload in a timestamped file under
`output/app-3`. An optional output filename, `--port`, and `--timeout` may be
specified. On the wire, send `encode <length>`, wait for `ready <length>`, then
send the input bytes. App-3 replies `data <length>` followed by the encoded bytes.

**`app-4/` and `app-5/`** authenticate and decrypt images, then send the
plaintext over USB CDC. App-4 reads the saved bootloader at `0x143f0000`;
app-5 searches for firmware in the CODE window. Each accepts the `dump`
command and replies with `data <length>\r\n` followed by that many binary
bytes. The receiver scripts save complete responses to timestamped files:

```sh
make -C app-4 && make -C app-5
tools/usb-flash.sh app-4/app-4.bin 0x14380000
tools/usb-flash.sh app-5/app-5.bin 0x14390000
tools/boot-4.sh
tools/receive-bootloader.sh
# Reset or power-cycle to return to bootloader-app, then:
tools/boot-5.sh
tools/receive-firmware.sh
```

The address-based boot command requires the updated bootloader-app. The raw
read scripts above return encrypted flash blocks; the receiver scripts return
authenticated, decrypted payloads. An optional output filename can be passed
to each script. `receive-bootloader.sh` and `receive-firmware.sh` also accept
`--port` and `--timeout`.

**`app-6/`** creates an LPC43S30 ROM boot container using the device's
hardware key 1. It is linked at `0x143a0000` and enumerates as `cafe:4006`.
The host sends `encode <length>`, waits for `ready <length>`, then sends the
plaintext bytes. App-6 returns `data <length>` and the binary container.
Inputs from 1 to 65,024 bytes are padded with `0xff` to a 512-byte boundary.
The returned image contains the 16-byte header and padded ciphertext; unrelated
flash-block metadata is not included.

```sh
make -C app-6
tools/usb-flash.sh app-6/app-6.bin 0x143a0000
tools/boot-6.sh
tools/encode-bootloader.sh output/app-4/bootloader-20261206-154632-788602.bin
```

The encoder saves a timestamped file in `output/app-6` by default, and accepts
an optional output filename, `--port`, and `--timeout`.
`tools/encode-bootloader-full.sh INPUT` creates both the ROM container and a
64 KiB block in one transfer. It constructs a `BOOT` trailer with embedded
metadata from the reference bootloader, updates the image length, and places
the trailer at the end of the image's 16 KiB span. Unused bytes are `0xff`.
Both files are saved under `output/app-6` by default. The embedded timestamp,
version and model identify the reference bootloader and may not describe other
inputs or devices.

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
tools/receive-bootloader.sh            # decrypted factory bootloader from app-4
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

**`app-7/`** encodes a plaintext firmware image using hardware key 1. It is
linked at `0x143b0000` and enumerates as `cafe:4007`. Its serial `encode`
protocol matches app-6. To create both the encrypted image and a full block:

```sh
make -C app-7
tools/usb-flash.sh app-7/app-7.bin 0x143b0000
tools/boot-7.sh
tools/encode-firmware-full.sh path/to/firmware.bin
```

The full-block tool places a `CODE` trailer at the end of the image's 16 KiB
span and fills unused bytes with `0xff`. Its embedded metadata is from the
reference firmware and may not describe a different image or device. Outputs
are saved in `output/app-7` by default; `--port` and `--timeout` are supported.

**`app-8/`** reads encrypted settings at `0x141c0000` and decrypts them
using hardware key slot 1 and the IV from `0x14020004`. Choose the firmware
variant when receiving:

```sh
make -C app-8
tools/usb-flash.sh app-8/app-8.bin 0x143c0000
tools/boot-8.sh
tools/receive-settings.sh 1  # two 64-byte pages, fields +0x18/+0x1a set to 76/0
# or tools/receive-settings.sh 2  # one 64-byte page, both fields cleared
```

The receiver saves two timestamped files under `output/app-8`: `-decoded.bin`
contains the raw decrypted pages, and `-decoded-processed-by-fw.bin` includes
the field overrides. An optional output filename prefix, `--port`, and
`--timeout` may be specified. The serial commands `dump 1` and `dump 2` return
a `data <length>` line followed by the raw pages and then the processed pages.

**`app-9/`** encrypts a 128-byte variant 1 or 64-byte variant 2 settings
file with the device's hardware key and configuration IV. It is linked at
`0x143d0000` and enumerates as `cafe:4009`.

```sh
make -C app-9
tools/usb-flash.sh app-9/app-9.bin 0x143d0000
tools/boot-9.sh
tools/encode-settings.sh 1 path/to/settings.bin
```

The host saves a 64 KiB block in `output/app-9`, with encrypted settings at
the start and `0xff` padding. An optional output filename, `--port`, and
`--timeout` may be specified. The firmware-processed app-8 output overrides the fields at offsets `0x18`
and `0x1a` in each page, so re-encoding it may not reproduce the original
ciphertext. Use the raw `-decoded.bin` output for a lossless round trip. App-9 verifies its encryption by decrypting
and comparing the result to the supplied input before returning it.

**`app-10/`** is an experimental launcher at `0x143e0000` for the patched
Compact XR 4.8.2.1 `GetShutterPolarity` RPC. It defers the handoff out of USB
interrupt context, stops USB and DMA, and enters bootloader-app at
`0x14340000`. It is not a standalone USB app.

```sh
make -C app-10
tools/flash.sh app-10/app-10.bin 0x143e0000
tools/launch-bootloader.sh
tools/usb.sh ping version
```

The launch tool sends a device-recipient USB vendor IN request (`0xc0`), request
`0x39`, value and index zero, requesting two bytes. It expects exactly one
`289d:0010` camera and waits for `cafe:4001` to appear. It uses PyUSB and
libusb; the wrapper installs PyUSB into `tools/.venv` if needed.

On the tested camera the RPC reached bootloader-app and USB CDC enumerated;
`ping`, `version`, `flashinfo` and a flash block CRC passed. The launcher clears
the camera firmware's `SLEEPONEXIT` setting so the bootloader's foreground USB
task can run. Streaming handoff and flash writes are not verified. The factory
boot chain is not modified. Do not start app-10 via the bootloader's `boot`
command: its entry point expects the RPC handler's arguments.

On a device already converted to this boot chain, update bootloader-app
individually to use the address-based boot command. Use `write` and `boot`
to install and start the main firmware loader.

```sh
make
tools/usb-flash.sh --unlock bootloader-app/bootloader-app.bin 0x14340000
tools/usb.sh --write app-1/app-1.bin "boot 0x14350000"
```

**`app-2/`** brings up the USB CDC demo (`cafe:4002`) with
`ping`, `version`, `uptime`, `echo`, `reset` and `help`. Add demo
commands in `handle()` in `app-2/main.c`.

**`common/`** provides shared startup and USB code.

| file | what |
|---|---|
| `boot_common.h` | flash layout checks, image check, `start_image()`, `chip_reset()` (also used by bootloader-main) |
| `startup.c` | vector table (all 53 IRQs, weak), SP/VTOR, FPU, `.data`/`.bss`/`.ramfunc` set-up |
| `clock.c` | 24 MHz crystal → CPU 96 MHz, USB 480 MHz; `clock_deinit()` undoes it |
| `usbcdc.c` | USB start/stop, line input, reply output, common commands |
| `usb_descriptors.c`, `tusb_config.h` | TinyUSB CDC set-up; product ID/name from each app's `app_config.h` |
| `app.ld`, `app.mk` | shared linker script and build; each app's Makefile sets name, address, sources |
| `port/` | stand-ins for LPCOpen's `chip.h` and the C library functions TinyUSB needs |

TinyUSB 0.21.0 (MIT) is a git submodule in `third_party/tinyusb`, pinned
to the 0.21.0 commit. It's used unmodified; only `src/` is built.

## How flashing works

bootloader-app executes from the same flash it writes. While the SPIFI
controller erases or programs, it can't serve instruction fetches, so:

- the boot ROM's SPIFI driver does the flash work. Its code is in ROM, and
  the ROM used it to bring up this flash, so it knows the chip;
- it's called from functions in RAM (`.ramfunc`, copied at start-up) that
  never call back into flash. Each driver call is bracketed:
  `spifi_init()`, the erase or program, `spifi_init()` again, then
  `set_mem_mode()`, and only then back to flash;
- interrupts are off while a block is written, because the vector table and
  ISRs are in flash. The work is always one whole 64 KB block: erase it,
  then program it 4 KB at a time, skipping 4 KB pieces that are all 0xFF;
- the ROM's own read-back (`S_VERIFY_ERASE` / `S_VERIFY_PROG`) is not used.
  bootloader-app checks the CRC of the whole block itself, once memory mode
  is back.

Why the extra `spifi_init()`: on the bench board (W25Q32, SPIFI at 12 MHz),
going straight from an erase/program back to memory mode left the flash
reading as all ones. The ROM's verify then failed, and the return into
flash code executed `0xFFFF…` (NOCP fault). `spifi_init()` +
`set_mem_mode()` is the sequence that worked every time.

**bootloader-app's own block** can't be written that way: after the erase,
there's no code to return to. For `program <BLAPP_BASE>`, bootloader-app
works through these steps:
1. Check that the flash driver comes up.
2. Reply `ok: writing bootloader-app, then reset`.
3. Stop USB, so the host sees a detach.
4. Hand over to one RAM function that erases, programs and verifies the
   block (up to 3 tries), then resets the chip through the watchdog.

The host waits for the port to go away and come back, then checks the
block with `crc`. `usb-flash.sh` writes this block last. A power cut during
that second or so leaves no bootloader-app; recover with J-Link
(`tools/flash.sh`).

Guards: nothing is written unless the ROM driver table points into ROM, and
the driver reports the flash at `0x14000000` or its `0x80000000` alias
(the LPC4330 ROM reports the alias) with at least the 4 MB the layout
needs. Addresses must be 64 KB aligned and inside the flash.

## What a slot image must do

- be linked for the app slot (`APP_SLOT_BASE`, `0x14350000`, or `0x0`) and
  be at most 64 KB. `write` refuses images whose vector table doesn't fit;
- set up its own clocks: it starts on the 12 MHz IRC, PLLs off, USB off,
  like after a reset (the crystal is left running).

## Build and test

```
git clone --recursive <repo>    # or, in an existing clone:
git submodule update --init     # fetches TinyUSB 0.21.0
make            # all five images + flash-4mb.bin (tools/mkflash.py)
make test       # boot chain in Unicorn (pip install unicorn)
```

`make` needs `arm-none-eabi-gcc` and `python3`. The first build also
downloads Zig for bootloader-jmp (`pip install ziglang==0.17.1` into
`tools/.venv`, about 50 MB).

The emulator has no clocks, USB or flash writing. It checks:

- the loader logic with probe images (`test/probe.c`);
- the hand-off into the app slot with the real `start_image()`
  (`test/handoff.c`);
- the real bootloader-app up to its first instruction;
- that both app binaries pass the vector checks for their slots;
- that `flash-4mb.bin` itself boots to bootloader-app with both app slots empty;
- bootloader-jmp's SRAM build started at `0x10000000` with flash block 0
  erased, and that both of its builds are the same code.

## Gotchas

* **Tested on one board.** On an LPC4330 with a 24 MHz crystal and a
  W25Q32 (JEDEC `EF 40 16`) on SPIFI, all of the following work:
  - `flash-4mb.bin` over J-Link;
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
  address. `__wrap_dcd_set_address` in `common/usbcdc.c` (linked with
  `-Wl,--wrap`, see `common/app.mk`) writes the address first. TinyUSB
  itself is unmodified.
* **TinyUSB counts are 16 bits.** `tud_cdc_write()` / `tud_cdc_read()` take
  a `uint32_t` but truncate it to 16 bits inside, so a 65536-byte request
  becomes 0 and a loop around it never ends. `usbcdc_write()` and the
  receive loop in `bootloader-app/main.c` ask for at most a FIFO's worth.
* **ROM driver interface.** `bootloader-app/spifi_rom.h` was written from
  memory of NXP's `spifi_rom_api.h`. The function table (at `0x104075DC` on
  this chip) and the base/size/ID fields check out on hardware. If
  `flashinfo` reports an odd base or size on another chip, writes are
  refused.
* **Debugger leftovers.** A J-Link breakpoint or vector catch left armed
  after a session survives a reset and turns into a HardFault (HFSR
  DEBUGEVT) once no debugger is attached. `tools/clear-debug.sh` clears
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
* **Checksum.** `bootloader-jmp/tools/post.py` writes the LPC vector
  checksum at `0x1C` of stage 1. I'm not sure the SPIFI boot path checks it,
  but it does no harm.
