# LPC4330 SPIFI boot chain with a USB bootloader

```
SPIFI flash                                         CPU address
0x000000  bootloader-jmp/bl-14000000.bin      68 B  0x14000000  <- boot ROM starts here
   ...    free
0x330000  bootloader-main/blmain.bin         338 B  0x14330000  (64 KB)
0x340000  bootloader-app/bootloader-app.bin 15.1 KiB 0x14340000  (64 KB)  always started
0x350000  app-1/app-1.bin                          0x14350000  (64 KB)  main firmware loader
0x360000  app-2/app-2.bin                   9.2 KiB 0x14360000  (64 KB)  USB demo
0x370000  app-3/app-3.bin                          0x14370000  (64 KB)  firmware update encoder
0x380000  app-4/app-4.bin                         0x14380000  (64 KB)  bootloader dump
0x390000  app-5/app-5.bin                         0x14390000  (64 KB)  firmware dump
0x3a0000  app-6/app-6.bin                         0x143a0000  (64 KB)  bootloader encoder
0x3b0000  app-7/app-7.bin                         0x143b0000  (64 KB)  firmware encoder
0x3c0000  app-8/app-8.bin                         0x143c0000  (64 KB)  settings decoder
0x3d0000  app-9/app-9.bin                         0x143d0000  (64 KB)  settings encoder
0x3e0000  app-10/app-10.bin                       0x143e0000  (64 KB)  JTAG control
      or  app-11/app-11.bin                       0x143e0000  (64 KB)  combined USB utility
0x3f0000  backed-up bootloader                    0x143f0000  (64 KB)
0x400000  end of a 4 MB part
```

Every app and bootloader built from source includes `Author: yrambler2001`
in its binary. USB builds also use `yrambler2001` as the manufacturer and
append `by yrambler2001` to the product name and `version` reply. USB IDs
and serial numbers are unchanged.

The addresses live in **`layout.mk`**, and nowhere else. The Makefiles pass
them to the C code, and `tools/` and `test/` read the file. Each image is
one 64 KB erase block. To move an image, change `layout.mk`, run `make`,
and flash `flash-4mb.bin`; stage 1 changes too, since it holds
bootloader-main's address.

```
boot ROM -> bootloader-jmp -> bootloader-main -> bootloader-app (USB bulk, cafe:4101)
                                                    | boot <addr> -> app-1 -> existing main firmware
                                                    | boot <addr> -> app-2 (USB serial, cafe:4002)
                                                    | boot <addr> -> app-3 (USB serial, cafe:4003)
                                                    | boot <addr> -> app-4 (USB serial, cafe:4004)
                                                    | boot <addr> -> app-5 (USB serial, cafe:4005)
                                                    | boot <addr> -> app-6 (USB serial, cafe:4006)
                                                    | boot <addr> -> app-7 (USB serial, cafe:4007)
                                                    | boot <addr> -> app-8 (USB serial, cafe:4008)
                                                    | boot <addr> -> app-9 (USB serial, cafe:4009)
                                                    | boot <addr> -> app-10 (USB serial, cafe:4010)
                                                    | boot <addr> -> app-11 (USB bulk, cafe:4111)
```

Every reset and power cycle lands in bootloader-app, so a bad image in the
app slot can't lock you out.

## Converting an attached device to this boot chain (`tools/bootchain_flash.mjs`)

Run `npm ci` first. The factory conversion tools use the legacy libusb API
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
`tools/dump-flash.sh` + `tools/flash.sh`). RPC writes run one commit per fresh
boot (power-cycled via board3), starting with a self-test at the sanctioned
0x142D0000 window.

```
node tools/bootchain_flash.mjs                     # identify + plan (dry run)
node tools/bootchain_flash.mjs --write             # convert (typed confirmation)
node tools/bootchain_flash.mjs --write --transport jlink
```

The conversion tool checks binary hashes in `tools/bootchain_refs/pins.json`.
It refuses unreviewed rebuilds. The pinned 46-byte stage 1 predates the
author credit; the rebuilt loaders do not match the factory conversion pins.
The two-slot upgrade below does not use the factory conversion tool.

Factory restore: `dd if=<unit dump> of=/tmp/bl0.bin bs=65536 count=1 &&
tools/usb-flash.sh --unlock /tmp/bl0.bin 0x14000000` (over the bl-jmp chain) or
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

### Upgrading from USB serial

The USB bootloader (`cafe:4101`) and combined app (`cafe:4111`) use **vendor
bulk only**. They expose no serial port. The browser, Node CLI and Python
tools won't detect older CDC builds, and older clients won't see these builds.
Standalone apps 2–10 still use CDC.

On a board already running this boot chain, back up flash first. Install just
these two images via J-Link (each command verifies and resets the board).
The app replaces anything in the shared app-10 slot. **Do not use the full
`flash-4mb.bin` for this upgrade**: it erases unrelated firmware and settings.

```sh
make -C bootloader-app
make -C app-11
tools/flash.sh bootloader-app/bootloader-app.bin 0x14340000
tools/flash.sh app-11/app-11.bin 0x143e0000
tools/usb.sh --list
tools/usb.sh flashinfo
tools/boot-11.sh
# Wait for the app to re-enumerate.
tools/usb.sh version
```

If the bootloader doesn't appear after J-Link reports a successful verify,
check `tools/status.sh`. On the tested board, J-Link's reset left the core in
HardFault/LOCKUP with VTOR zero, before the USB bootloader started. A full
watchdog reset restored enumeration. Power-cycle the board after programming
has finished rather than reflashing it.

### USB transport

Both images use configuration 1, vendor interface 0 (class `0xff`), bulk OUT
`0x01` and IN `0x81` (64-byte full-speed or 512-byte high-speed packets).
No baud rate or DTR is involved. The firmware advertises Microsoft OS 2.0
descriptors for automatic WinUSB binding; this hasn't been tested on Windows.
Python needs a system libusb 1.0 backend. On Linux, grant the user USB device
access for both IDs. Close other clients before claiming the interface.

After claiming interface 0, send eight random bytes in a vendor control OUT
request (`bmRequestType=0x41`, request 2, value and index 0). This cancels
partial input, pending uploads and unlock state, and clears the software
FIFOs. Wait for the token echoed on bulk IN, discarding any stale prefix.
Send one LF-terminated command at a time. Parse CRLF replies and read binary
payloads by length, not by USB packet boundaries. Clients use transfers of
up to 16 KiB, ignoring zero-length packets.

**Binary integrity.** Use bootloader-app 0.4 and app-11 0.5 with these
clients. Every binary reply is `data <length> <crc32>\r\n` followed by
exactly that many bytes. Lengths are decimal; CRC32 is eight hexadecimal
digits (zlib), covering only the transmitted bytes, not the header. For
uploads, the command includes the input CRC. The device checks it before
encoding or erasing flash. The browser, Node CLI and Python helpers handle
the CRCs automatically. Text-only commands have no payload CRC.

**Recovery.** The clients log retries and make at most **three attempts**
per read, CRC query or stateless encode. After a transport failure or a bad
payload CRC they discard partial bytes and repeat the token handshake on
the same device. A failed block does not restart a full flash read. Device
validation errors and incompatible length-only frames stop that operation.

After an interrupted upload or a lost or malformed write acknowledgement,
the client resynchronizes and checks the destination with `crc` instead of
writing again. It continues only if the full block matches, including
`0xff` padding for a short `write`. For a bootloader self-update, Python
waits for the bootloader on the same USB port before checking. If verification
fails or is unavailable, inspect the block and explicitly confirm a new write.
Only `error: upload CRC mismatch` permits an automatic flash upload retry,
and only on unprotected blocks, up to three attempts total. Boot blocks
require fresh authorization. Clients never replay `unlock`, boot or reset.

### Tools

Run `tools/boot-11.sh` from the bulk bootloader before using the image or
settings helpers. The examples under the standalone app descriptions use
their equivalents in the combined app, not the standalone CDC commands.

```
tools/flash.sh              # make, flash flash-4mb.bin over J-Link, verify, reset
tools/usb.sh flashinfo      # safe first test over USB, writes nothing
tools/upload-app.sh         # build, program and boot the app-2 USB demo
# After the standalone demo, reset the board to return to the bulk bootloader.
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
| `usb-read.sh OUT [ADDR LEN]` | USB: read the flash (default all 4 MB) into a file; ADDR/LEN in 64 KB blocks |
| `read-full-flash.sh [OUT]` | Read 4 MiB from `0x14000000`; default `flash_full.bin` |
| `read-original-bootloader.sh [OUT]` | Read 64 KiB from `0x143f0000`; default `bootloader_original.bin` |
| `read-original-firmware.sh [OUT]` | Read 64 KiB from `0x14030000`; default `firmware_original.bin` |
| `read-original-settings.sh [OUT]` | Read 64 KiB from `0x141c0000`; default timestamped file in `output/original-settings` |
| `receive-bootloader.sh [OUT]` | Receive the decrypted backed-up bootloader from app-11; default timestamped file in `output/app-4` |
| `receive-firmware.sh [OUT]` | Receive decrypted firmware from app-11; default timestamped file in `output/app-5` |
| `receive-settings.sh {1,2} [OUT]` | Receive decoded settings from app-11 into `output/app-8` |
| `encode-settings.sh {1,2} INPUT [OUT]` | Encrypt settings with app-11 and save a 64 KiB block in `output/app-9` |
| `jtag-control.sh` | Read app-10’s startup CREG5 operation and current value |
| `encode-bootloader.sh INPUT [OUT]` | Send plaintext to app-11 and save the ROM container in `output/app-6` |
| `encode-bootloader-full.sh INPUT [OUT]` | Create a ROM image and full 64 KiB bootloader block in one run |
| `encode-firmware-update.sh INPUT [OUT]` | Encode a firmware update using app-11 and hardware key 2 |
| `encode-firmware.sh INPUT [OUT]` | Encode a firmware image using app-11 |
| `encode-firmware-full.sh INPUT [OUT]` | Create an encrypted firmware image and full 64 KiB block in one run |
| `boot-1.sh` … `boot-11.sh` | Start the corresponding app at its address in `layout.mk` |
| `upload-app.sh [FILE]` | USB: build, program and start the app-2 demo and check its version. With FILE, upload and start it in the primary app slot instead |
| `usb.sh [ARGS ...]` | USB: `usbcmd.py` with PyUSB from `tools/.venv` (made on first run). No args gives an interactive prompt |
| `zig.sh ARGS ...` | the pinned Zig (0.17.1, clang 22.1.8) that builds bootloader-jmp, from `tools/.venv` (installed on first run) |
| `status.sh` | J-Link, no halt: running image, uptime, core/fault state, flash mode, USB state, leftover breakpoints |
| `reset.sh` | J-Link: reset and run (always lands in bootloader-app) |
| `clear-debug.sh` | J-Link: clear breakpoints/watchpoints/vector catch left by a debug session |
| `dump-flash.sh OUT [ADDR LEN]` | J-Link: read the flash (default all 4 MB) into a file |
| `jlink.sh CMD ...` | run any J-Link Commander commands, e.g. `tools/jlink.sh "mem32 0xE000ED08,1"` |

J-Link settings come from the environment: `JLINK_SERIAL` (choose a probe
when several are plugged in), `JLINK_DEVICE` (`LPC4330_M4`), `JLINK_SPEED`
(4000), `JLINKEXE`.

`tools/usb.sh --list` lists bulk devices. If multiple boards are connected,
use `tools/usb.sh --device BUS:ADDRESS version` with the current address.
The address can change after reset or boot. With no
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
a USB bulk interface with these commands
(`<addr>` is a hex CPU address of a 64 KB block, e.g. `14100000`):

| command                  | what it does |
|--------------------------|--------------|
| `flashinfo`              | runs the boot ROM flash driver's init, reports JEDEC ID and size. Writes nothing. |
| `write <len> <crc32>`    | app slot upload: replies `ready`, receives `<len>` raw bytes, checks CRC and that the image is linked for the app slot, pads it with 0xFF, erases + programs the slot, verifies, replies `ok …` |
| `read <addr>`            | replies `data 65536 <crc32>`, then the block's 65536 raw bytes |
| `crc <addr>`             | replies `crc <crc32>` of the block |
| `program <addr> <crc32>` | replies `ready`, receives exactly 65536 raw bytes, checks CRC, erases + programs the block, verifies, replies `ok …`. No check of the contents |
| `unlock`                 | lets the *next* command program a boot block within five seconds. Any other command in between locks again |
| `boot <addr>`            | checks and starts the image at the given 64 KiB-aligned flash address |
| `reset`                  | chip reset (watchdog), back to bootloader-app |
| `ping`, `version`, `uptime`, `echo <text>`, `help` | as named |

The **boot blocks** are `0x14000000` (bootloader-jmp), `BLMAIN_BASE` and
`BLAPP_BASE`. A bad write to any of them leaves the board unable to reach
USB, and only J-Link brings it back. Without `unlock`, `program` refuses
them. `usb-flash.sh` uses raw `program` and **does not validate vectors**.
Check both the binary and the target address before unlocking.

**`app-1/`** loads the existing main firmware from flash. It scans
the `CODE` window at `0x14030000` and falls back to the first 128 KB of flash.
It uses the ROM AES engine with OTP key 1 to verify the image MAC and decrypt
the payload in 512-byte chunks into SRAM at `0x10000000`. It sets VTOR and
MSP from the RAM image and passes the flash slot address in R0 to the reset
handler. The loader reads through the existing SPIFI memory window. If it
finds no valid image, it waits for reset.

**`app-3/`** is a firmware update encoder at `0x14370000`, enumerating as
`cafe:4003`. It accepts a plaintext firmware file through USB CDC and creates
an update image using hardware key slot 2. Use the combined app equivalent with:

```sh
tools/boot-11.sh
tools/encode-firmware-update.sh path/to/firmware.bin
```

The encoder accepts 1–65,024 bytes, pads the payload with `0xff` to a 512-byte
boundary, and saves the encrypted header and payload in a timestamped file under
`output/app-3`. An optional output filename, `--device BUS:ADDRESS`, and `--timeout` may be
specified. On the wire, send `encode <length>`, wait for `ready <length>`, then
send the input bytes. App-3 replies `data <length>` followed by the encoded bytes.

**`app-4/` and `app-5/`** authenticate and decrypt images, then send the
plaintext over USB CDC. App-4 reads the backed-up bootloader at `0x143f0000`;
app-5 searches for firmware in the CODE window. Each accepts the `dump`
command and replies with `data <length>\r\n` followed by that many binary
bytes. The receiver scripts save complete responses to timestamped files:

```sh
tools/boot-11.sh
tools/receive-bootloader.sh
tools/receive-firmware.sh
```

The address-based boot command requires the updated bootloader-app. The raw
read scripts above return encrypted flash blocks; the receiver scripts return
authenticated, decrypted payloads. An optional output filename can be passed
to each script. `receive-bootloader.sh` and `receive-firmware.sh` also accept
`--device BUS:ADDRESS` and `--timeout`.

**`app-6/`** creates an LPC43S30 ROM boot container using the device's
hardware key 1. It is linked at `0x143a0000` and enumerates as `cafe:4006`.
The host sends `encode <length>`, waits for `ready <length>`, then sends the
plaintext bytes. App-6 returns `data <length>` and the binary container.
Inputs from 1 to 65,024 bytes are padded with `0xff` to a 512-byte boundary.
The returned image contains the 16-byte header and padded ciphertext; unrelated
flash-block metadata is not included.

```sh
tools/boot-11.sh
tools/encode-bootloader.sh output/app-4/bootloader-20261206-154632-788602.bin
```

The encoder saves a timestamped file in `output/app-6` by default, and accepts
an optional output filename, `--device BUS:ADDRESS`, and `--timeout`.
`tools/encode-bootloader-full.sh INPUT` creates both the ROM container and a
64 KiB block in one transfer. It constructs a `BOOT` trailer with embedded
metadata from the reference bootloader, updates the image length, and places
the trailer at the end of the image's 16 KiB span. Unused bytes are `0xff`.
Both files are saved under `output/app-6` by default. The embedded timestamp,
version and model identify the reference bootloader and may not describe other
inputs or devices.

**`app-7/`** encodes a plaintext firmware image using hardware key 1. It is
linked at `0x143b0000` and enumerates as `cafe:4007`. Its serial `encode`
protocol matches app-6. To create both the encrypted image and a full block:

```sh
tools/boot-11.sh
tools/encode-firmware-full.sh path/to/firmware.bin
```

The full-block tool places a `CODE` trailer at the end of the image's 16 KiB
span and fills unused bytes with `0xff`. Its embedded metadata is from the
reference firmware and may not describe a different image or device. Outputs
are saved in `output/app-7` by default; `--device BUS:ADDRESS` and `--timeout` are supported.

**`app-8/`** reads encrypted settings at `0x141c0000` and decrypts them
using hardware key slot 2 and the IV from `0x14020004`. Choose the firmware
variant when receiving:

```sh
tools/boot-11.sh
tools/receive-settings.sh 1  # two 64-byte pages, fields +0x18/+0x1a set to 76/0
# or tools/receive-settings.sh 2  # one 64-byte page, both fields cleared
```

The receiver saves two timestamped files under `output/app-8`: `-decoded.bin`
contains the raw decrypted pages, and `-decoded-processed-by-fw.bin` includes
the field overrides. An optional output filename prefix, `--device BUS:ADDRESS`, and
`--timeout` may be specified. The serial commands `dump 1` and `dump 2` return
a `data <length>` line followed by the raw pages and then the processed pages.

**`app-9/`** encrypts a 128-byte variant 1 or 64-byte variant 2 settings
file with the device's hardware key and configuration IV. It is linked at
`0x143d0000` and enumerates as `cafe:4009`.

```sh
tools/boot-11.sh
tools/encode-settings.sh 1 path/to/settings.bin
```

The host saves a 64 KiB block in `output/app-9`, with encrypted settings at
the start and `0xff` padding. An optional output filename, `--device BUS:ADDRESS`, and
`--timeout` may be specified. The firmware-processed app-8 output overrides the fields at offsets `0x18`
and `0x1a` in each page, so re-encoding it may not reproduce the original
ciphertext. Use the raw `-decoded.bin` output for a lossless round trip. App-9 verifies its encryption by decrypting
and comparing the result to the supplied input before returning it.

**Shared slot:** app-10 and app-11 are alternative builds for offset
`0x3e0000`. Installing either replaces the other. Both boot scripts start
whichever image is installed there.

**`app-10/`** applies operation `a` to CREG5 (`0x40043118`) on startup. It
is linked at `0x143e0000` and enumerates as `cafe:4010`.

```sh
make -C app-10
tools/usb-flash.sh app-10/app-10.bin 0x143e0000
tools/boot-10.sh
tools/jtag-control.sh  # report the startup operation and current CREG5
```

At startup the app clears `0x80` and sets `0x260`. The status tool reports
the value before the write, the requested value, the value read back, and the
current value. The register operations do not program OTP. Hardware
can restrict register writes; the readback shows the value observed afterward.

**`app-11/`** combines apps 1 through 10 in one USB utility. It is linked
at `0x143e0000` and enumerates as `cafe:4111`. With the bulk bootloader
running, install or replace just the combined app as follows:

```sh
make -C app-11
tools/usb-flash.sh app-11/app-11.bin 0x143e0000
tools/boot-11.sh
tools/usb.sh help
```

General and image commands are `help`, `ping`, `version`, `uptime`, `echo <text>`,
`reset`, `boot-firmware`, `dump-bootloader`, `dump-main-bootloader`, `dump-firmware`,
`encode-update <length> <crc32>`, `encode-bootloader <length> <crc32>`,
`encode-firmware <length> <crc32>`, `dump-settings <1|2>`,
`encode-settings <1|2> <crc32>`, and `jtag-status` (`status` remains an alias).
For encoders, wait for `ready <length>` before sending the input bytes.
Use the input CRC before padding. The returned `data <length> <crc32>`
frame covers the encoded result. For `dump-settings`, one CRC covers the
decoded and processed pages together, in that order. Standalone CDC apps
retain their original framing. `boot-firmware` disconnects USB and transfers control
to the authenticated firmware; reset returns to the bootloader.

**Raw flash.** All 64 blocks are readable.
Use hex byte offsets `0x000000` through `0x3f0000` in steps of `0x10000`,
or CPU addresses `0x14000000` through `0x143f0000`. The end at `0x400000`
is exclusive. The running app-11 block (offset `0x3e0000` in this layout)
is **always read-only**, even after unlock. Other blocks can be replaced
without resetting app-11. Back up first and keep power connected during writes.

| USB command | Response or action |
|---|---|
| `flash-map` | Reports the active and three boot block CPU addresses. |
| `read <addr>` | `data 65536 <crc32>` followed by the raw block. |
| `crc <addr>` | `crc <crc32>` of the whole block. |
| `program <addr> <crc32>` | Wait for `ready`, send exactly 65,536 bytes, then wait for `ok: wrote …`. No image format check. |
| `unlock` | Allows only the next command, within five seconds, to program a boot block. |
| `write <len> <crc32>` | Bootloader-compatible **primary app** upload only: checks the vectors and pads with `0xff`. Use `program` for raw blocks. |

Send a single LF after upload commands. CRC32 is hexadecimal (zlib).
The device checks the payload CRC before erasing, programs from SRAM, then
verifies the flash CRC. A five-second gap during upload aborts it. The
existing `tools/usb-read.sh` and `tools/usb-flash.sh` also work with app-11;
unlike the JS clients, the shell flasher pads short files with `0xff`.

**Node.js CLI.** Install Node.js 22.18+ (22 LTS) or 24.2+ and run `npm ci`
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
npm run --silent app -- patch identify
npm run --silent app -- patch apply 1 --dry-run
npm run --silent app -- patch revert 1 --dry-run
```

Each invocation runs one command. `node tools/app/cli/main.ts ping` is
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

**Browser console (WebUSB only).** Run `npm ci` and `npm run build` from
the repository root. Open the standalone `dist/app.html` in desktop Chrome
or Edge, or serve `dist/web/` over HTTPS. On macOS, run
`open -a "Google Chrome" dist/app.html`. For development, run `npm run dev`
and open the localhost URL Vite prints. The React UI and Node CLI both use
[the same TypeScript library](tools/app/shared/) for USB operations.
Close any other USB client before connecting.
Choose **Connect device** and select the app (`cafe:4111`) or the USB
bootloader (`cafe:4101`). The page verifies the version before enabling commands.
If local file access is restricted, run
`python3 -m http.server 8111 --bind 127.0.0.1 --directory dist/web`
and open `http://127.0.0.1:8111/`.

**Bootloader(Dev)** opens automatically when you select the bootloader.
You can also use **Connect bootloader** there to show only bootloaders.
Choose **Start app** and confirm to run the image at `0x143e0000` without
writing flash. This starts whichever image occupies the shared slot; it does
not install the app. Once USB reconnects, choose **Connect device** again
and select the app (`cafe:4111`). Reset returns to the bootloader.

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
  ZIP containing the unchanged,
  CRC-checked 4 MiB `flash.bin`, decoded `firmware.bin` and `main-bootloader.bin`,
  and both decoded and firmware-processed settings for the variant
  identified from that flash copy. If identification or a device decoder
  fails, the ZIP is marked `partial` and includes `errors.txt` instead of
  substituting raw data. A transfer CRC mismatch or transport failure that
  persists after retries stops the download without producing a ZIP.
  Use `read <address>` as before for a single raw block.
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
- **Patch → Identify** checks Firmware 1 at `0x14030000` against the
  [embedded patch map](tools/app/shared/patch-map.json). The decoded length and
  SHA-256 must match exactly. The browser also re-encodes the image on
  the device and compares it with the raw slot, so a fallback image cannot
  enable a write. Stock firmware enables **Patch**; patched firmware
  enables **Unpatch**. Neither action is available for unknown firmware.
  Both actions re-read the firmware, check each edit and the resulting
  SHA-256, and encode the new plaintext on the device. Confirm the change
  and save the downloaded 64 KiB backup before proceeding. Only Firmware 1
  is written, preserving its trailer and padding. The browser verifies
  the raw block and decoded firmware after writing.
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
`tools/.venv/bin/python test/test_usb_bulk.py` (after `tools/usb.sh --list`)
to exercise the host tools without a board.

On a board already running the bulk bootloader, you can also update it
individually. Use `write` and `boot`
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
| `usb_command.c` | USB start/stop, line input, reply output, common commands |
| `usb_descriptors.c`, `tusb_config.h` | TinyUSB vendor bulk or standalone CDC setup; product ID/name from each app's `app_config.h` |
| `app.ld`, `app.mk` | shared linker script and build; each app's Makefile sets name, address, sources |
| `port/` | stand-ins for LPCOpen's `chip.h` and the C library functions TinyUSB needs |

TinyUSB 0.21.0 (MIT) is a git submodule in `third_party/tinyusb`, pinned
to the 0.21.0 commit. It's used unmodified; only `src/` is built.

## How flashing works

bootloader-app and app-11 share `bootloader-app/flash.c`. Both execute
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
(`tools/flash.sh`).

Guards: nothing is written unless the ROM driver table points into ROM, and
the driver reports the flash at `0x14000000` or its `0x80000000` alias
(the LPC4330 ROM reports the alias) with the 4 MB the layout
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
make            # all images + flash-4mb.bin (tools/mkflash.py)
make test       # boot chain in Unicorn (pip install unicorn)
npm ci
npm test                # shared USB protocol and CLI tests
npm run test:browser    # type-check, build both targets, exercise offline UI with mock USB
tools/.venv/bin/python test/test_usb_bulk.py  # requires PyUSB
```

`make` needs `arm-none-eabi-gcc` and `python3`. The first build also
downloads Zig for bootloader-jmp (`pip install ziglang==0.17.1` into
`tools/.venv`, about 50 MB).

The emulator does not model real clock or USB timing. It checks:

- the loader logic with probe images (`test/probe.c`);
- the hand-off into the app slot with the real `start_image()`
  (`test/handoff.c`);
- the real bootloader-app up to its first instruction;
- both flash drivers against simulated SPIFI registers and stubbed ROM and
  USB calls, including protection, failed operations and self-write retries;
- the bulk descriptors, partial writes, a five-second TX stall, and recovery
  with pending uploads and unlocks cleared on a new session;
- CRC framing for decoded images, settings and all four encoders using a
  simulated ROM cipher, including rejection of corrupt uploads;
- that both app binaries pass the vector checks for their slots;
- that `flash-4mb.bin` itself boots to bootloader-app with both app slots empty;
- bootloader-jmp's SRAM build started at `0x10000000` with flash block 0
  erased, and that both of its builds are the same code.

### Electron WebUSB tests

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
tools/dump-flash.sh output/reference.bin
# With bootloader-app running:
npm run test:electron -- output/reference.bin --bootloader
tools/boot-11.sh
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
  address. `__wrap_dcd_set_address` in `common/usb_command.c` (linked with
  `-Wl,--wrap`, see `common/app.mk`) writes the address first. TinyUSB
  itself is unmodified.
* **TinyUSB counts are 16 bits.** The buffered vendor stream narrows counts
  to 16 bits internally. A single 65,536-byte request would become zero.
  `usb_write()` and the raw flash upload loops pass at most one FIFO's worth at a time.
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
