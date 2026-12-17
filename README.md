# S Advanced Firmware Toolkit

[![CI](https://github.com/yrambler2001/s-advanced-firmware-toolkit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/yrambler2001/s-advanced-firmware-toolkit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Launch Web Console](https://yrambler2001.github.io/s-advanced-firmware-toolkit/)** · [CLI and browser guide](docs/tools.md) · [Flashing instructions](docs/flashing.md)

Back up flash, inspect settings and update LPC4330 firmware over USB using
the WebUSB console or CLI. The toolkit includes the SPIFI boot chain, a USB
app and the TypeScript library shared by both interfaces.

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
app is already installed, choose **Bootloader(Dev) → Start app**, then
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
and standalone app-10 share `0x143e0000`. See [flashing](docs/flashing.md)
before programming anything.

## Repository guide

| Path | Reference |
| --- | --- |
| [firmware/](firmware/) | [Boot sequence and memory map](docs/architecture.md) · [MCU images and shared drivers](docs/firmware.md) |
| [host/](host/) | [CLI and browser guide](docs/tools.md) · [USB protocol](docs/usb-protocol.md) |
| [tools/](tools/) | [USB and J-Link scripts](docs/tools.md#shell-tools) · [Upgrades and factory conversion](docs/flashing.md) |
| [tests/](tests/) and [host/tests/](host/tests/) | [Build, test and troubleshooting](docs/development.md) |

Generated firmware goes in `build/`, browser releases in `dist/`, and
tool-generated backups and logs in `output/` or the selected output directory.
