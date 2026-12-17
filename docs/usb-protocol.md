# USB bulk protocol

The USB bootloader (`cafe:4101`) and the combined app (`cafe:4111`) use
vendor-specific bulk interfaces. Their version replies begin with
`bootloader-app` and `app-11`, respectively.

## USB transport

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

## USB bootloader

**`firmware/bootloader/usb/`** sets the CREG5 JTAG access bits at startup, then opens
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

## Combined app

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

## Raw flash

All 64 blocks are readable.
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
existing `tools/usb/usb-read.sh` and `tools/usb/usb-flash.sh` also work with app-11;
unlike the JS clients, the shell flasher pads short files with `0xff`.
