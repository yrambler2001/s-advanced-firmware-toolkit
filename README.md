# LPC4330 SPIFI boot chain with a USB bootloader

```
SPIFI flash                                         CPU address
0x000000  bootloader-jmp/bl.bin               46 B  0x14000000  <- boot ROM starts here
   ...    free
0x2E0000  bootloader-main/blmain.bin         316 B  0x142E0000  (64 KB)
0x2F0000  bootloader-app/bootloader-app.bin 11.7 KB 0x142F0000  (64 KB)  always started
0x300000  app-1/app-1.bin                    9.1 KB 0x14300000  (64 KB)  the app slot
0x400000  end of a 4 MB part
```

```
boot ROM -> bootloader-jmp -> bootloader-main -> bootloader-app  (USB serial, cafe:4001)
                                                    |  write: flash the app slot
                                                    |  boot:  start the app slot
                                                    v
                                                  app-1          (USB serial, cafe:4002)
```

Every reset and power cycle lands in bootloader-app, so a bad image in the
app slot can't lock you out.

## Flash image

`make` also builds **`flash-4mb.bin`**: the whole 4 MB flash with
bootloader-jmp, bootloader-main and bootloader-app in place. Everything else
is 0xFF (erased), including the app slot: app-1 isn't in it. Program it at
`0x14000000` with `tools/flash.sh` (below), or in J-Link Commander:

```
loadbin flash-4mb.bin 0x14000000
```

J-Link only erases and programs the 64 KB blocks that differ. This
rewrites the whole chip, so it also erases whatever was in the app
slot. Upload app-1 afterwards over USB.

## Using it

```
tools/flash.sh              # make, flash flash-4mb.bin over J-Link, verify, reset
tools/usb.sh flashinfo      # safe first test over USB, writes nothing
tools/upload-app.sh         # make app-1, write it to 0x14300000 over USB, boot it
tools/usb.sh version        # now answered by app-1
tools/usb.sh reset          # back to bootloader-app
tools/status.sh             # what is the board doing? (J-Link, no halt)
```

Scripts in `tools/` (bash; J-Link ones need SEGGER's `JLinkExe`):

| script | what it does |
|---|---|
| `flash.sh [FILE [ADDR]]` | J-Link: program, verify, reset and run. No args: `make` + `flash-4mb.bin` at `0x14000000`. One image: e.g. `tools/flash.sh bootloader-app/bootloader-app.bin 0x142F0000` |
| `upload-app.sh [FILE]` | USB: write an image into the app slot, `boot` it, wait for its `version` reply. Default: builds and sends app-1 |
| `usb.sh [CMD ...]` | USB: `usbcmd.py` with pyserial from `tools/.venv` (made on first run). No args gives an interactive prompt |
| `status.sh` | J-Link, no halt: running image, uptime, core/fault state, flash mode, USB state, leftover breakpoints |
| `reset.sh` | J-Link: reset and run (always lands in bootloader-app) |
| `clear-debug.sh` | J-Link: clear breakpoints/watchpoints/vector catch left by a debug session |
| `dump-flash.sh OUT [ADDR LEN]` | J-Link: read the flash (default all 4 MB) into a file |
| `jlink.sh CMD ...` | run any J-Link Commander commands, e.g. `tools/jlink.sh "mem32 0xE000ED08,1"` |

J-Link settings come from the environment: `JLINK_SERIAL` (choose a probe
when several are plugged in), `JLINK_DEVICE` (`LPC4330_M4`), `JLINK_SPEED`
(4000), `JLINKEXE`.

`usbcmd.py` finds whichever of the two devices is plugged in. With no
arguments it gives an interactive prompt (`write <file>` works there too).

## The images

**`bootloader-jmp/`**, stage 1. It branches to the address stored at
`0x142E0004` (bootloader-main's reset handler). It has no checks and changes
no registers. Write it once and don't touch it again.

**`bootloader-main/`**, stage 2. It sets its own SP and VTOR, checks
bootloader-app's vector table and starts it as if from reset: `MSP` = word 0,
`VTOR`, `CONTROL` = 0, `LR` = `0xFFFFFFFF`, interrupts off and un-pended
(`start_image()` in `common/boot_common.h`). It never starts the app slot.

**`bootloader-app/`**: a USB CDC serial port with these commands:

| command               | what it does |
|-----------------------|--------------|
| `flashinfo`           | runs the boot ROM flash driver's init, reports JEDEC ID and size. Writes nothing. |
| `write <len> <crc32>` | replies `ready`, receives `<len>` raw bytes into RAM, checks CRC and vector table, erases + programs `0x14300000`, verifies, replies `ok …` |
| `boot`                | checks the app slot, stops USB, puts clocks back on the IRC, then `start_image(0x14300000)` |
| `reset`               | chip reset (watchdog), back to bootloader-app |
| `ping`, `version`, `uptime`, `echo <text>`, `help` | as named |

**`app-1/`**: the app for the slot. It brings up its own USB CDC port
(`cafe:4002`) with `ping`, `version`, `uptime`, `echo`, `reset` and `help`.
Add your own commands in `handle()` in `app-1/main.c`.

**`common/`**: shared by bootloader-app and app-1:

| file | what |
|---|---|
| `boot_common.h` | flash layout, image check, `start_image()`, `chip_reset()` (also used by bootloader-main) |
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
- it's called from small functions in RAM (`.ramfunc`, copied at start-up).
  Each one runs `spifi_init()`, the erase or program, `spifi_init()` again,
  then `set_mem_mode()`, and only then returns to flash;
- interrupts are off during each call, because the vector table and ISRs
  are in flash. The 64 KB block is erased once, then programmed in 4 KB
  pieces;
- the ROM's own read-back (`S_VERIFY_ERASE` / `S_VERIFY_PROG`) is not used.
  bootloader-app checks the CRC of the whole slot itself, once memory mode
  is back.

Why the extra `spifi_init()`: on the bench board (W25Q32, SPIFI at 12 MHz),
going straight from an erase/program back to memory mode left the flash
reading as all ones. The ROM's verify then failed, and the return into
flash code executed `0xFFFF…` (NOCP fault). `spifi_init()` +
`set_mem_mode()` is the sequence that worked every time.

Guards: nothing is written unless the ROM driver table points into ROM and
the driver reports the flash at `0x14000000` or its `0x80000000` alias (the
LPC4330 ROM reports the alias) with room for the app slot. Only
`0x14300000–0x1430FFFF` is ever erased.

## What a slot image must do

- be linked for `0x14300000` (or `0x0`) and be at most 64 KB. `write`
  refuses images whose vector table doesn't fit;
- set up its own clocks: it starts on the 12 MHz IRC, PLLs off, USB off,
  like after a reset (the crystal is left running).

## Build and test

```
git clone --recursive <repo>    # or, in an existing clone:
git submodule update --init     # fetches TinyUSB 0.21.0
make            # all four images + flash-4mb.bin (tools/mkflash.py)
make test       # boot chain in Unicorn (pip install unicorn)
```

The emulator has no clocks, USB or flash writing. It checks:

- the loader logic with probe images (`test/probe.c`);
- the hand-off into the app slot with the real `start_image()`
  (`test/handoff.c`);
- the real bootloader-app up to its first instruction;
- that `app-1.bin` passes the vector check;
- that `flash-4mb.bin` itself boots to bootloader-app with the app slot empty.

## Gotchas

* **Tested on one board.** On an LPC4330 with a 24 MHz crystal and a
  W25Q32 (JEDEC `EF 40 16`) on SPIFI, this all works: `flash-4mb.bin`
  over J-Link, bootloader-app enumerating at high speed, `flashinfo`, `write`
  of app-1, `boot`, app-1's own USB port, and `reset` back. Other flash
  chips are untested.
* **USB SET_ADDRESS.** TinyUSB's ChipIdea driver writes DEVICEADDR after
  queuing the status ZLP. Running from SPIFI that's too late, and macOS failed
  enumeration with "transaction error" on the first request to the new
  address. `__wrap_dcd_set_address` in `common/usbcdc.c` (linked with
  `-Wl,--wrap`, see `common/app.mk`) writes the address first. TinyUSB
  itself is unmodified.
* **ROM driver interface.** `bootloader-app/spifi_rom.h` was written from
  memory of NXP's `spifi_rom_api.h`. The function table (at `0x104075DC` on
  this chip) and the base/size/ID fields check out on hardware. If
  `flashinfo` reports an odd base or size on another chip, `write` refuses.
* **Debugger leftovers.** A J-Link breakpoint or vector catch left armed
  after a session survives a reset and turns into a HardFault (HFSR
  DEBUGEVT) once no debugger is attached. Clear FP_COMP0..5 and DEMCR if
  you've used breakpoints.
* **A hang during write.** If the app hangs during a write, power-cycle it:
  the boot ROM re-initialises the flash and bootloader-app comes back.
* **USB doesn't show up.** Check the clocks first (`clock.c` assumes a
  24 MHz crystal); a PLL that doesn't lock hangs in `clock_init()`.
  USB0_VBUS must see 5 V.
* **SPIFI speed.** `clock.c` runs the SPIFI from the 12 MHz IRC, so
  execute-in-place is slow. Raise it once you know your flash's limits.
* **USB IDs.** `0xCafe` is TinyUSB's test vendor ID: fine for development,
  but a product needs its own.
* **Flash size.** The flash must reach `0x14310000` (4 MB part). On a
  smaller chip, addresses wrap silently.
* **Checksum.** `bootloader-jmp/tools/cksum.py` writes the LPC vector
  checksum at `0x1C` of stage 1. I'm not sure the SPIFI boot path checks it,
  but it does no harm.
