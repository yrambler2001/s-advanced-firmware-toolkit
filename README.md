# S Advanced Firmware Toolkit

[![CI](https://github.com/yrambler2001/s-advanced-firmware-toolkit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/yrambler2001/s-advanced-firmware-toolkit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Launch Web Console](https://yrambler2001.github.io/s-advanced-firmware-toolkit/)**

Main Seek Thermal Firmware Toolkit: [Website](https://yrambler2001.github.io/seek-thermal-firmware-toolkit/) · [GitHub repository](https://github.com/yrambler2001/seek-thermal-firmware-toolkit)

Back up flash, inspect settings, update LPC4330 firmware over USB, and enable
JTAG/SWD using the WebUSB console or CLI.

The test step can fail on the first try because of firmware race conditions:
the device can reset during the handshake and boot back into the previous
firmware instead of entering the bootloader. Retries are automatic; if it
still fails, repeat the test step (reconnect or power-cycle the device if it
is no longer listed).

Browser walkthrough:

1. Click **USB test** and choose the device. If **Select device** appears, click it
   and choose the device again (once per reset or retry).
2. Click **Connect device** and pick the bootloader (`cafe:4101`), then open
   **Bootloader** and click **Start app** (confirm the prompt).
3. Wait for USB to return, click **Connect device**, and pick the app
   (`cafe:4111`). JTAG/SWD is enabled at this step.
4. Click **Read** to download the ZIP snapshot.
5. Open the **Patch** tab, click **Identify**, then click **Patch** on the
   matching firmware row (confirm the prompt). Click **Unpatch** to restore
   the stock firmware if needed.

### Mosaic 3.8.1.24 8 → 32 fps on Android

<details>
<summary>Video: Mosaic 3.8.1.24, Android, 8 → 32 fps</summary>

The video shows the connection, whole-flash backup and 32 fps patch.

https://github.com/user-attachments/assets/3f26a0ab-fa53-4253-b557-aaf3efe0fded

<details>
<summary>Timeline</summary>

**Connecting**

- 00:07 Click **USB Test** and pick the device
- 00:07 The bootloader is flashed at `0x14340000`
- 00:19 Click **Select device**
- 00:19 The bootloader launcher is flashed at `0x143d0000`
- 00:35 Click **Select device**
- 00:35 The app is flashed at `0x143e0000`
- 00:47 Click **Select device**
- 00:47 The bootloader launcher starts
- 01:01 Click **Connect device** and pick **LPC4330 bootloader by yrambler2001**
- 01:03 Click **Start app** on the **Bootloader** tab
- 01:10 Click **Connect device** and pick **LPC4330 app by yrambler2001**

**Dumping**

- 01:16 Click **Read** on the **Commands** tab

**Patching**

- 01:44 Click **Identify** on the **Patch** tab
- 01:46 If your firmware is supported, click the enabled **Patch** button
- 02:00 Unplug the camera and plug it back in
- 02:00 32 fps: patched

**Restoring**

- Click **Identify** on the **Patch** tab
- Click the enabled **Unpatch** button

</details>

</details>

### Mosaic 3.10.1.25 7 → 18 fps on Windows

<details>
<summary>Video: Mosaic 3.10.1.25, Windows, 7 → 18 fps</summary>

The video shows the connection, whole-flash backup and 18 fps patch.

https://github.com/user-attachments/assets/e1520c99-7d84-44d2-babe-a885713ad4a2

<details>
<summary>Timeline</summary>

**Drivers**

- 00:00 Open Zadig
- 00:03 Check **Options → List All Devices**
- 00:06 Uncheck **Options → Ignore Hubs or Composite Parents**
- 00:08 Select the camera
- 00:09 Click **Install Driver**

**Connecting**

- 01:02 Click **USB Test** and pick the device
- 01:06 The bootloader is flashed at `0x14340000`
- 01:10 Click **Select device**
- 01:10 The bootloader launcher is flashed at `0x143d0000`
- 01:19 Click **Select device**
- 01:19 The app is flashed at `0x143e0000`
- 01:27 Click **Select device**
- 01:27 The bootloader launcher starts
- 01:36 Click **Connect device** and pick **LPC4330 bootloader by yrambler2001**
- 01:40 Click **Start app** on the **Bootloader** tab
- 01:45 Click **Connect device** and pick **LPC4330 app by yrambler2001**

**Dumping**

- 01:50 Click **Read** on the **Commands** tab

**Patching**

- 02:15 Click **Identify** on the **Patch** tab
- 02:20 If your firmware is supported, click the enabled **Patch** button
- 02:29 Unplug the camera and plug it back in
- 02:29 18 fps: patched

**Restoring**

- Click **Identify** on the **Patch** tab
- Click the enabled **Unpatch** button

</details>

</details>

## Which devices

<table>
  <thead>
    <tr><th>Device and firmware</th><th>Read and back up the flash</th><th>Decrypt</th><th>Write a bank</th><th>Frame rate</th></tr>
  </thead>
  <tbody>
    <tr><th colspan="5" align="left">Mosaic</th></tr>
    <tr><td>Mosaic 3.8.1.24</td><td>yes</td><td>yes</td><td>yes</td><td>✅ 8 fps → 32 fps</td></tr>
    <tr><td>Scan 3.8.1.24</td><td>yes</td><td>yes</td><td>yes</td><td>✅ 8 fps → 32 fps. <br/>Full resolution (103x78 → 206x156) and SDK support by turning it into a Mosaic on <a href="https://yrambler2001.github.io/seek-thermal-firmware-toolkit">Main Website</a> <a href="https://github.com/yrambler2001/seek-thermal-firmware-toolkit">(GitHub repo)</a></td></tr>
    <tr><td>Mosaic 3.10.1.25</td><td>yes</td><td>yes</td><td>yes</td><td>✅ 7 fps → 18 fps; the temperature is measured on frames that are not displayed: every 0.5 s or every 1 s (see below)</td></tr>
    <tr><td>Other Mosaics not listed here (CPU PCB glued to the sensor PCB, or no gray epoxy bump on the sensor PCB)</td><td>yes</td><td>yes</td><td>yes</td><td>open a GitHub issue <a href="https://github.com/yrambler2001/seek-thermal-firmware-toolkit">here</a></td></tr>
    <tr><td>Mosaic (CPU PCB connected through a flex cable to a sensor PCB with a gray epoxy bump, see the photo below)</td><td>yes, Dump &amp; decrypt 4.x/Nano</td><td>yes</td><td>yes</td><td>❌ no patch: the sensor sets the frame rate (see below)</td></tr>
    <tr><th colspan="5" align="left">Other AES firmware (tested in an emulator only)</th></tr>
    <tr><td>Firmware 14.12.1.24</td><td>not tested</td><td>not tested</td><td>not tested</td><td>🧪 8 fps → 32 fps, tested in an emulator only, not yet on a camera (see below)</td></tr>
    <tr><td>Firmware 3.9.2.0</td><td>not tested</td><td>not tested</td><td>not tested</td><td>🧪 9 fps → 18 fps, tested in an emulator only, not yet on a camera (see below)</td></tr>
  </tbody>
</table>

The Seek Thermal app for Android draws the picture at a constant 15 fps, whatever the camera sends. This is a bug in the Android app: seeing more than 15 fps on an Android phone needs a patched app. Either build one yourself with [seek-thermal-apk-patches](https://github.com/yrambler2001/seek-thermal-apk-patches), or register on [4pda.to](https://4pda.to/) and download the patched APK from [this post](https://4pda.to/forum/index.php?showtopic=851614&view=findpost&p=145700330). The iOS app draws every frame the camera sends.

Cameras with the LPC43S30FET100 processor, a CPU with AES built in, have AES-encrypted 3.x firmware: the Seek Scan, and Mosaic and HTI cores whose sensor PCB is glued to the CPU PCB. This page is designed for them.

**The Mosaic 3.10.1.25 frame rate.** Its sensor delivers captures, and the firmware turns each capture into a picture (displayed), a temperature frame (sent to the app and used to measure the temperature, but not displayed) or nothing (not sent).

- **Stock: about 14 captures a second, one every 71.7 ms.** Each capture includes 76 empty rows that carry no picture data and only add time; the camera's own settings say 4 rows. In every 8 captures (0.57 s) the camera sends 4 pictures, on captures 1, 3, 5 and 7, and 1 temperature frame, on capture 8; captures 2, 4 and 6 are not sent. So pictures come every 143 ms (7 fps), and the temperature frame is an extra frame sent between two pictures: no picture is replaced and the gap between pictures does not change.
- **Patched: about 18 captures a second, one every 56.4 ms**, because the patch uses 4 empty rows, and the camera sends every capture. One capture in 9 (every 0.5 s) or one in 18 (every 1 s) is the temperature frame, sent instead of a picture: the gap between the two pictures around it doubles to 113 ms, which looks like a dropped frame. That leaves about 16 pictures a second (1 in 9) or 17 (1 in 18).

Two seconds of captures, one letter per capture: `P` a picture (sent and displayed), `T` a temperature frame (sent, not displayed), `x` a capture that is not sent. Within a row the letters are evenly spaced in time, as every capture takes the same time: one letter is 71.7 ms in the stock row and 56.4 ms in the patched rows, so each row covers about 2 seconds. Spaces only separate the repeating groups.

```text
Stock, 28 captures (2.0 s)             PxPxPxPT PxPxPxPT PxPxPxPT PxPx           14 P, 3 T, 11 x
Patched, 1 in 9, 36 captures (2.0 s)   PPPPPPPPT PPPPPPPPT PPPPPPPPT PPPPPPPPT   32 P, 4 T
Patched, 1 in 18, 36 captures (2.0 s)  PPPPPPPPPPPPPPPPPT PPPPPPPPPPPPPPPPPT     34 P, 2 T
```

The table's 7 → 18 fps describes the usual rate between pictures.

**Firmware 14.12.1.24 and 3.9.2.0.** Both are AES firmware like 3.8.1.24 and 3.10.1.25: 14.12.1.24 is a rebuild of 3.8.1.24, and 3.9.2.0 is the Compact PRO 4.9.2.0 application with the AES layer of 3.10.1.25. Their patches (4 and 5 in the [patch map](host/shared/patch-map.json)) were tested in an emulator only, with another camera's flash standing in for the board; neither has run on a camera yet.

- **14.12.1.24, 8 → 32 fps (patch 4, 26 bytes).** The stock steady loop takes 16 captures to send 4 pictures, each the mean of several captures, and 1 type-0x25 (temperature reference) frame. The patch sends every capture of the four picture pages as a picture instead, and fixes the same frame-skip branch as the 3.8.1.24 patch. The type-0x25 frame stays as in stock, 1 capture in 16, so 14 pictures and 1 type-0x25 frame come per 16 captures. Emulator: 8.065 → 32.258 fps between pictures (median).
- **3.9.2.0, 9 → 18 fps (patch 5, 6 bytes).** The edit is the Compact PRO 4.9.2.0 one, at its 3.9.2.0 offset: the steady row takes one capture per picture instead of two. Emulator: 8.840 → 17.680 fps.

**Connecting is not tested on either.** **USB test** uses no per-version table: it stages the same three blocks (`0x14340000`, `0x143d0000`, `0x143e0000`) through the stock firmware-upgrade commands, then sends the same AA02 message to start the launcher. Compared in decompiled source, the commands it uses and the AA02 handler are the same as in 3.8.1.24 (for 14.12.1.24) and 3.10.1.25 (for 3.9.2.0), apart from addresses and one store in 3.9.2.0's SetOperationMode. So the connection should work unchanged, but it has not been run, not even in the emulator. No flash dump of either camera exists, so it is not known whether those three blocks are free on them. Once connected, **Read** also builds plain-LPC4330 images for both versions (see Patches); they were checked in an emulator only.

A Mosaic core whose sensor PCB has a gray epoxy bump and connects to the CPU PCB through a flex cable does not use AES: its firmware decrypts, but it gets no frame-rate patch. Its frame rate is limited on the sensor side by a crystal oscillator under epoxy (the gray bump in the photo), and the sensor is calibrated for that lower frequency, so raising the frequency is not straightforward.

![A Mosaic sensor PCB with a flex cable; the arrow points to the gray epoxy bump over the crystal oscillator](.github/readme/sensor-crystal.avif)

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

Open the localhost URL printed by Vite in Chrome or Edge. Only one USB client can connect at a time.

For an offline page, run `npm run build` and open `dist/app.html`. Deploy
`dist/web/` over HTTPS for a hosted console.

The console is in English, Čeština, Deutsch, Eesti, Español, Français,
Italiano, Latviešu, Lietuvių, Magyar, Polski, Português (European), Română,
Slovenčina, Slovenščina, Srpski, Български, Русский, Українська and 简体中文.
It opens in your browser's language, or in English when that language is not
available. Use the language switch next to **Connection guide** to choose
another language; your browser remembers the selection. To link to one
language, add `?lang=` and the language's code (`en`, `cs`, `de`, `et`, `es`, `fr`, `it`, `lv`, `lt`, `hu`,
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
5. Identify the installed firmware and apply the matching patch:
   ```sh
   npm run --silent app -- patch list
   npm run --silent app -- patch identify
   npm run --silent app -- patch apply 1 --yes
   # or, to restore the stock firmware:
   npm run --silent app -- patch revert 1 --yes
   ```

## Patches

**Patch → Identify** in the console (`npm run --silent app -- patch identify`
in the CLI) checks the firmware against the
[patch map](host/shared/patch-map.json) by its decoded SHA-256. Stock
firmware can be patched and patched firmware reverted; any other build is
identified as unknown firmware and left alone.

Patches 4 (14.12.1.24) and 5 (3.9.2.0) are tested in an emulator only, not yet on a camera.

For 3.8.1.24, 3.10.1.25, 14.12.1.24 and 3.9.2.0, **Read** also builds 4 MB flash images for use on the same board after its
LPC43S30 is replaced by a plain LPC4330 (no AES). The ZIP's `plain-lpc4330/`
folder contains stock and patched images. A plain LPC4330 on these boards
boots only with its boot pins strapped for SPIFI or SPIFI burned into OTP:
see [Plain-LPC4330 images](docs/tools.md#plain-lpc4330-images). These images
were checked in an emulator only and have never run on a real plain LPC4330.
No dump of a 14.12.1.24 or 3.9.2.0 camera exists, so their images were checked
on another camera's flash, and they take the firmware's slot trailer from the
camera's own read.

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

## Browser and platform support

Reading a camera needs WebUSB: Chrome, Edge or another Chromium browser. On macOS it works out of the box, with no driver install and no admin rights. On Android it works in Chrome for Android with a USB-OTG cable, provided the phone can supply bus power to the camera. Safari, Firefox and every browser on iPhone and iPad have no WebUSB; they can still decrypt a file on the Decrypt File/Slot tab.

- **Windows:** Windows needs the WinUSB driver bound to the camera before any browser can reach it. Plug the camera in and open [Zadig](https://zadig.akeo.ie/). Tick _Options → List All Devices_ and untick _Options → Ignore Hubs or Composite Parents_. Pick your camera's own entry: the one ending in **(Composite Parent)** if there is one, for example `PIR206 Thermal Camera (Composite Parent)`, otherwise the one named after your camera, for example `CompactPRO FF`. Don't pick an entry ending in _(Interface N)_, such as `com.thermal.pir206.1 (Interface 1)`, or `iAP Interface`. Choose **WinUSB** and click **Replace Driver**, then unplug and replug the camera and reload the page. Tested with WinUSB 4.0.0 and 6.1.7600. To give the camera back to the vendor software, uninstall it in Device Manager with _Delete driver_, then replug.
- **Linux:** the camera needs a udev rule before the browser or the CLI can open it:

  ```
  # /etc/udev/rules.d/70-seek-thermal.rules
  SUBSYSTEM=="usb", ATTR{idVendor}=="289d", MODE="0666", TAG+="uaccess"
  ```

  ```sh
  sudo udevadm control --reload-rules && sudo udevadm trigger
  ```

  Then unplug and replug the camera. Snap and Flatpak Chromium builds are often sandboxed away from raw USB devices; the `.deb` or `.rpm` build is the reliable one.

- **One tab at a time.** The page runs one camera operation at a time across all its tabs and windows; a second one sends nothing and says so. That does not reach another browser or the CLI, so use one of them at a time.

## Repository guide

| Path                                            | Reference                                                                                                 |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| [firmware/](firmware/)                          | [Boot sequence and memory map](docs/architecture.md) · [MCU images and shared drivers](docs/firmware.md)  |
| [host/](host/)                                  | [CLI and browser guide](docs/tools.md) · [USB protocol](docs/usb-protocol.md)                             |
| [tools/](tools/)                                | [USB and J-Link scripts](docs/tools.md#shell-tools) · [Upgrades and factory conversion](docs/flashing.md) |
| [tests/](tests/) and [host/tests/](host/tests/) | [Build, test and troubleshooting](docs/development.md)                                                    |

Generated firmware goes in `build/`, browser releases in `dist/`, and
tool-generated backups and logs in `output/` or the selected output directory.
