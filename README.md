# S Advanced Firmware Toolkit

[![CI](https://github.com/yrambler2001/s-advanced-firmware-toolkit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/yrambler2001/s-advanced-firmware-toolkit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Launch Web Console](https://yrambler2001.github.io/s-advanced-firmware-toolkit/)** · [CLI and browser guide](docs/tools.md) · [Flashing instructions](docs/flashing.md)

Back up flash, inspect settings and update LPC4330 firmware over USB using
the WebUSB console or CLI. The toolkit includes the SPIFI boot chain, a USB
app and the TypeScript library shared by both interfaces.

Supported patches: `3.8.1.24` (8 → 32) and `3.10.1.25` (9 → 18).

The test step can fail on the first try because of firmware race conditions:
the device can reset during the handshake and boot back into the previous
firmware instead of entering the bootloader. Retries are automatic; if it
still fails, repeat the test step (reconnect or power-cycle the device if it
is no longer listed).

Browser walkthrough:

1. Click **test** and choose the device. If **Select device** appears, click it
   and choose the device again (once per reset or retry).
2. Click **Connect device** and pick the bootloader (`cafe:4101`), then open
   **Bootloader** and click **Start app** (confirm the prompt).
3. Wait for USB to return, click **Connect device**, and pick the app
   (`cafe:4111`).
4. Click **Read** to download the ZIP snapshot.
5. Open the **Patch** tab, click **Identify**, then click **Patch** on the
   matching firmware row (confirm the prompt). Click **Unpatch** to restore
   the stock firmware if needed.

## Run the console

**Website:** <https://yrambler2001.github.io/s-advanced-firmware-toolkit/>

Open the website in Chrome or Edge without installing Node.js. Building or
opening the console does not program a board.

To run it locally, use Node.js 22.18+ (22 LTS) or 24.2+ and run these commands
from the repository root:

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite in Chrome or Edge. Choose **Connect
device**. If the USB bootloader (`cafe:4101`) is running and the combined
app is already installed, choose **Bootloader → Start app**, then
reconnect to the app (`cafe:4111`). Only one USB client can connect at a time.

For an offline page, run `npm run build` and open `dist/app.html`. Deploy
`dist/web/` over HTTPS for a hosted console.

The console is in English, Čeština, Deutsch, Eesti, Español, Français,
Italiano, Latviešu, Lietuvių, Magyar, Polski, Português (European), Română,
Slovenčina, Slovenščina, Srpski, Български, Русский, Українська and 简体中文.
It opens in your browser's language, or in English when the console does not
have it. The language switch next to **Connection guide** picks another one,
and this browser remembers it. To link to one language, add `?lang=` and the
language's code (`en`, `cs`, `de`, `et`, `es`, `fr`, `it`, `lv`, `lt`, `hu`,
`pl`, `pt`, `ro`, `sk`, `sl`, `sr`, `bg`, `ru`, `uk` or `zh-Hans`):
`https://yrambler2001.github.io/s-advanced-firmware-toolkit/?lang=de` opens
the console in German. The CLI, the USB console log and the board's replies
stay in English. [host/browser/i18n/README.md](host/browser/i18n/README.md)
explains how the translations work and how to add a language.

## Use the CLI

```sh
npm run --silent app -- --help
npm run --silent app -- list
npm run --silent app -- version
```

### CLI walkthrough

Run from the repository root. Add `--yes` to confirm resets, booting and
writes without prompting.

1. Check that the device is visible:
   ```sh
   npm run --silent app -- list --all
   ```
2. Check and stage the boot blocks, then run the transfer exchange:
   ```sh
   npm run --silent app -- test --verbose
   ```
3. The device re-enumerates as the bootloader (`cafe:4101`); start the app:
   ```sh
   npm run --silent app -- bootloader start-app --yes
   ```
4. Wait for the app (`cafe:4111`) to enumerate and download a snapshot:
   ```sh
   npm run --silent app -- --output-dir output read
   ```
5. Identify the installed firmware and apply the matching patch
   (`1` = `3.8.1.24 8->32`, `2` = `3.10.1.25 9->18`):
   ```sh
   npm run --silent app -- patch list
   npm run --silent app -- patch identify
   npm run --silent app -- patch apply 1 --yes
   # or, to restore the stock firmware:
   npm run --silent app -- patch revert 1 --yes
   ```

## Build firmware

Install `arm-none-eabi-gcc`, GNU Make and Python 3. The first stage uses
a pinned Zig compiler installed automatically into `tools/.venv/`.

```sh
git submodule update --init
make             # app, bootloaders and boot-chain flash image
make app         # build/app.bin
make bootloader  # three bootloader stages
make standalone  # original apps 1–10
make all         # default build plus standalone apps
make test        # emulator tests (requires Python unicorn)
make clean       # remove MCU and emulator build products
```

**Do not use `build/flash-4mb.bin` to upgrade the app.** It contains only
the boot chain, with firmware, settings and app slots erased. The combined app
is at `0x143e0000`; standalone app-9 and app-10 share `0x143d0000`. See
[flashing](docs/flashing.md) before programming anything.

## Repository guide

| Path | Reference |
| --- | --- |
| [firmware/](firmware/) | [Boot sequence and memory map](docs/architecture.md) · [MCU images and shared drivers](docs/firmware.md) |
| [host/](host/) | [CLI and browser guide](docs/tools.md) · [USB protocol](docs/usb-protocol.md) |
| [tools/](tools/) | [USB and J-Link scripts](docs/tools.md#shell-tools) · [Upgrades and factory conversion](docs/flashing.md) |
| [tests/](tests/) and [host/tests/](host/tests/) | [Build, test and troubleshooting](docs/development.md) |

Generated firmware goes in `build/`, browser releases in `dist/`, and
tool-generated backups and logs in `output/` or the selected output directory.
