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
5. Open the **Patch** tab, click **Identify**, pick the options, then click
   **Apply** (confirm the prompt). Click **Restore stock** to restore the
   stock firmware if needed.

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
- Click **Restore stock**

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
- Click **Restore stock**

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
    <tr><td>Mosaic 3.9.2.0</td><td>yes</td><td>yes</td><td>yes</td><td>✅ 9 fps → 18 fps</td></tr>
    <tr><td>Mosaic 3.10.1.25</td><td>yes</td><td>yes</td><td>yes</td><td>✅ 7 fps → 14 or 18 fps; the temperature is measured on frames that are not displayed: every 0.5 s or every 1 s (see below)</td></tr>
    <tr><td>Mosaic 14.12.1.24</td><td>yes</td><td>yes</td><td>yes</td><td>✅ 6 fps → 25 or 32 fps; the temperature is measured on frames that are not displayed: every 0.5–0.6 s or every 1–1.3 s (see below)</td></tr>
    <tr><td>Other Mosaics not listed here (CPU PCB glued to the sensor PCB, or no gray epoxy bump on the sensor PCB)</td><td>yes</td><td>yes</td><td>yes</td><td>open a GitHub issue <a href="https://github.com/yrambler2001/seek-thermal-firmware-toolkit">here</a></td></tr>
    <tr><td>Mosaic (CPU PCB connected through a flex cable to a sensor PCB with a gray epoxy bump, see the photo below)</td><td>yes, Dump &amp; decrypt 4.x/Nano</td><td>yes</td><td>yes</td><td>❌ no patch: the sensor sets the frame rate (see below)</td></tr>
  </tbody>
</table>

The Seek Thermal app for Android draws the picture at a constant 15 fps, whatever the camera sends. This is a bug in the Android app: seeing more than 15 fps on an Android phone needs a patched app. Either build one yourself with [seek-thermal-apk-patches](https://github.com/yrambler2001/seek-thermal-apk-patches), or register on [4pda.to](https://4pda.to/) and download the patched APK from [this post](https://4pda.to/forum/index.php?showtopic=851614&view=findpost&p=145700330). The iOS app draws every frame the camera sends.

Cameras with the LPC43S30FET100 processor, a CPU with AES built in, have AES-encrypted 3.x firmware: the Seek Scan, and Mosaic and HTI cores whose sensor PCB is glued to the CPU PCB. This page is designed for them.

**The Mosaic 3.10.1.25 frame rate.** Its sensor delivers captures, and the firmware turns each capture into a picture (displayed), a temperature frame (sent to the app and used to measure the temperature, but not displayed) or nothing (not sent).

- **Stock: about 14 captures a second, one every 71.7 ms.** Each capture includes 76 empty rows that carry no picture data and only add time; the camera's own settings say 4 rows. In every 8 captures (0.57 s) the camera sends 4 pictures, on captures 1, 3, 5 and 7, and 1 temperature frame, on capture 8; captures 2, 4 and 6 are not sent. So pictures come every 143 ms (7 fps), and the temperature frame is an extra frame sent between two pictures: no picture is replaced and the gap between pictures does not change.
- **14 fps: still one capture every 71.7 ms** (stock's 76 empty rows), but the camera sends every capture. One capture in 7 (every 0.5 s) or one in 14 (every 1 s) is the temperature frame, sent instead of a picture, which leaves about 12 or 13 pictures a second.
- **18 fps: about 18 captures a second, one every 56.4 ms**, because the firmware then uses 4 empty rows, and the camera sends every capture. One capture in 9 (every 0.5 s) or one in 18 (every 1 s) is the temperature frame, sent instead of a picture: the gap between the two pictures around it doubles to 113 ms, which looks like a dropped frame. That leaves about 16 pictures a second (1 in 9) or 17 (1 in 18).

Two seconds of captures, one letter per capture: `P` a picture (sent and displayed), `T` a temperature frame (sent, not displayed), `x` a capture that is not sent. Within a row the letters are evenly spaced in time, as every capture takes the same time: one letter is 71.7 ms in the stock and 14 fps rows and 56.4 ms in the 18 fps rows, so each row covers about 2 seconds. Spaces only separate the repeating groups.

```text
Stock, 28 captures (2.0 s)             PxPxPxPT PxPxPxPT PxPxPxPT PxPx           14 P, 3 T, 11 x
14 fps, 1 in 7, 28 captures (2.0 s)    PPPPPPT PPPPPPT PPPPPPT PPPPPPT           24 P, 4 T
14 fps, 1 in 14, 28 captures (2.0 s)   PPPPPPPPPPPPPT PPPPPPPPPPPPPT             26 P, 2 T
18 fps, 1 in 9, 36 captures (2.0 s)    PPPPPPPPT PPPPPPPPT PPPPPPPPT PPPPPPPPT   32 P, 4 T
18 fps, 1 in 18, 36 captures (2.0 s)   PPPPPPPPPPPPPPPPPT PPPPPPPPPPPPPPPPPT     34 P, 2 T
```

The table's 7 → 14 or 18 fps describes the usual rate between pictures. On the Patch tab, **Compare all variants** shows each variant's row on a time scale.

**The 14.12.1.24 frame rate (HTI HT-18).** Its sensor delivers captures, and the firmware turns each capture into a picture (displayed), a temperature frame (sent to the app and used to measure the temperature, but not displayed), a shutter frame (sent while the shutter is closed and used to calibrate the picture, but not displayed), part of the next such frame (not sent itself) or nothing (not sent). The temperature frame is made from 2 captures, so it uses 2: it is the second capture, averaged with the first only in the pixels that changed by more than 9 raw counts between the two. From time to time the camera spends 15 captures closing its shutter, calibrating and opening it again, and sends 4 shutter frames. This shutter cycle starts again every 33 captures in about the first 5 seconds of a stream, then every 97 captures until about 2 minutes, every 161 until about 15 minutes, and every 257 after that: it counts captures, not frames.

- **Stock: about 25 captures a second, one every 39.4 ms.** Each capture includes 43 empty rows that carry no picture data and only add time; the Seek Scan's 3.8.1.24, which this firmware is a rebuild of, uses none. In every 16 captures (0.63 s) the camera sends 4 pictures, on captures 4, 8, 12 and 16, and 1 temperature frame, on capture 2; the other 11 captures are not sent but go into the next picture or temperature frame. The pictures on captures 8, 12 and 16 each average up to 4 captures (a pixel keeps only its latest captures that agree within a few raw counts), and the picture on capture 4 is made from 2, as the temperature frame is. So pictures come every 158 ms (6.3 fps; the Seek Scan's 3.8.1.24, with no empty rows, gives 8), and the temperature frame is an extra frame sent between two pictures: no picture is replaced and the gap between pictures does not change. With the shutter cycles, that is 5.2 pictures a second in the first 2 minutes, 5.7 until 15 minutes and 5.9 after; the shutter cycle comes every 3.8 s, then every 6.3 s, then every 10.1 s.
- **25 fps: still one capture every 39.4 ms**, because this keeps the 43 empty rows, but the camera now sends every capture, each as a picture of its own: more pictures, each noisier, as none is averaged. In every 16 captures it sends 14 pictures and the temperature frame, which uses 2 captures, so the gap between the two pictures around it triples to 118 ms. Pictures come every 39.4 ms (25 fps, not 32). With the shutter cycles, that is 18.3 pictures a second in the first 2 minutes, 19.9 until 15 minutes and 20.7 after; the shutter cycle comes exactly as often as in stock.
- **32 fps: about 32 captures a second, one every 31.1 ms.** This also sets the empty rows to 0, as the Seek Scan's 3.8.1.24 does. It has run on one bench board only (a Mosaic core whose processor has no AES, running this firmware), never on an HT-18. The pattern is the 25 fps one, faster: pictures every 31.1 ms (32 fps), 93 ms around the temperature frame, and 23.2 pictures a second in the first 1.6 minutes, 25.2 until about 12 minutes and 26.3 after; the shutter cycle comes every 3.0 s, then every 5.0 s, then every 8.0 s. The app also has less time to ask for the next frame once one arrives: about 7 ms instead of about 15 ms; a later request loses that capture, so a busy phone or computer loses more of them (on the bench, about 1 capture in 180 to 450 instead of 1 in 1,000 to 1,400). A real HT-18 runs its 43 empty rows from the factory, and whether its temperatures stay right without them has not been checked. Taking the temperature frame from 1 capture instead of 2 gives about 2 more pictures a second (25.5 instead of 23.2 at first, measured on the same board), for a slightly noisier temperature frame.
- **Every 1 s:** each of these can send its temperature frame half as often: one in 32 captures instead of 16 (31 instead of 15 with the 1-capture temperature frame), that is every 1.3 s instead of 0.6 s at 25 fps and every 1 s instead of 0.5 s at 32 fps, for about 1 to 2 more pictures a second. The shutter cycle then starts after 49, 113, 177 and 273 captures instead of 33, 97, 161 and 257.

Two seconds of captures, starting just before a shutter cycle, one letter per capture. An uppercase letter is a capture that completes a frame, which is sent: `P` a picture (displayed), `T` a temperature frame (not displayed), `S` a shutter frame (not displayed). A lowercase letter is a capture that is not sent but goes into the next frame of its kind: `p` into the next `P`, `t` into the next `T`, `s` into the next `S`. `c` is a capture, with the shutter closed, that is not sent and only adjusts the sensor (it nudges each pixel's trim, which the camera sends to the sensor), and `x` a capture that is used for nothing (2 as the shutter closes, 2 as it opens). After the letters, each row counts its frames and the captures they are made from. Which captures go into which frame is read from the firmware's own code and checked in an emulator, pixel by pixel; it cannot be seen on the camera, which never sends those captures. The last row is the 32 fps one with the temperature frame taken from 1 capture. Within a row the letters are evenly spaced in time, as every capture takes the same time: one letter is 39.4 ms in the stock and 25 fps rows and 31.1 ms in the last two rows, so each row covers about 2 seconds. The rows hold from about 5 seconds into a stream on; before that, a shutter cycle follows every group of 16 (in the last row, every second group of 15). Spaces only separate the shutter cycle's 15 captures and the repeating groups of 16 (15 in the last row).

```text
Stock, 51 captures (2.0 s)              tT xxsssScsssSSSxx tTpPpppPpppPpppP tTpPpppPpppPpppP tT                 8 P from 28, 4 T from 8, 4 S from 10, 1 c, 4 x
25 fps, 51 captures (2.0 s)             tT xxsssScsssSSSxx tTPPPPPPPPPPPPPP tTPPPPPPPPPPPPPP tT                 28 P from 28, 4 T from 8, 4 S from 10, 1 c, 4 x
32 fps, 64 captures (2.0 s)             tT xxsssScsssSSSxx tTPPPPPPPPPPPPPP tTPPPPPPPPPPPPPP tTPPPPPPPPPPPPP    41 P from 41, 4 T from 8, 4 S from 10, 1 c, 4 x
32 fps, T from 1, 64 captures (2.0 s)   T xxsssScsssSSSxx TPPPPPPPPPPPPPP TPPPPPPPPPPPPPP TPPPPPPPPPPPPPP TPP   44 P from 44, 5 T from 5, 4 S from 10, 1 c, 4 x
```

All the figures were measured on that bench board, for 100 seconds to 17 minutes with each firmware, except stock's 5.9 after 15 minutes, which follows from the same count of captures. Every frame the board sent is the one the firmware's own frame programme gives for that capture, and an emulator of the board gives the same figures. The table's 6 → 25 or 32 fps describes the usual rate between pictures.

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
5. Identify the installed firmware and apply a variant:
   ```sh
   npm run --silent app -- patch list
   npm run --silent app -- patch identify
   npm run --silent app -- patch apply --rate 18 --temp-every 1s --yes
   # or, to restore the stock firmware:
   npm run --silent app -- patch restore --yes
   ```

## Patches

**Patch → Identify** in the console (`npm run --silent app -- patch identify`
in the CLI) checks the firmware against the
[firmware options](docs/tools.md#firmware-options) by its decoded SHA-256.
Each supported version has a few options with two choices each; any
combination that is built can be applied, and stock restored, in one write.
Any other build is identified as unknown firmware and left alone.

For the supported firmware versions, **Read** also builds 4 MB flash images for use on the same board after its
LPC43S30 is replaced by a plain LPC4330 (no AES). The ZIP's `plain-lpc4330/`
folder contains the stock image and the camera's own variant; `app patch plain`
builds any other variant from the saved ZIP. A plain LPC4330 on these boards
boots only with its boot pins strapped for SPIFI or SPIFI burned into OTP:
see [Plain-LPC4330 images](docs/tools.md#plain-lpc4330-images).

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
