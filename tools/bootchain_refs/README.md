# bootchain_refs - known-first-64 references (generated 2026-12-06)

Two files per unit:

- `<unit>.factory_first64.bin` - the first 64 bytes currently at flash
  0x14000000 on that unit, copied from its committed 4 MB factory dump.
  Used to IDENTIFY the attached unit before any write.
- `<unit>.flashed_first64.bin` - the first 64 bytes the block must read AFTER
  the conversion write (image bytes + 0xFF pad). Used to VERIFY the write.

| unit | factory dump (sha256) | factory first64 | stage-1 image written | image sha256 |
|---|---|---|---|---|
| device_c1 | `893ce282191658c77a23a0e26210c6832c9bf0e9e3d15472106c8d15ff14ba50` | `f0a964ccbce9b37b6ce4111ae93b7a2763bdb701fc049120b74614f143bee481a7adf1b70f73bbc9bcd5d0fec3154dd8c7659423d90c450c1dac629a164a5e9c` | device_c1_stage1.bin | `bc6e3b75e7831d1baad3d3f14096970e75f289926c109b7ae290baa95d8f9c16` |
| device_b1 | `5eceb781109254d57b84163fa0be90d7ce9a577f54528ee8dbcae9aa38dbadaa` | `6f971fede67531f79df584b854e261d799d284d81a8eacf57c0f4117367df0295178428805bdba0339a5713db535fdab5efc2a200acbd7c105b3da7bbe1bb7ec` | device_b1_stage1.bin | `16a98ff282f4e359a7a16d628eeece7f048c3cd78da7d80e7f9292db17d6e80d` |
| device_a | `8aa32da0ee79f7e3da103adaf51007371331be276817cf74b82a1ffb844faccc` | *(none — structural identification)* | bootloader-jmp/bl-14000000.bin (46 B, built by make; pinned sha256) | `8cb658bd657650df53db10e1418a978d3227bafaa7806547f951395d7b30b179` |

device-a identification is purely STRUCTURAL (owner directive 2026-12-06 — no
device_a reference bytes are vendored, never a compare against known flash): word0 =
stack pointer in 0x10000000..0x10020000, word1 = Thumb reset vector pointing
into the SPIFI XIP window (measured: SP=0x10020000, reset=0x14000371;
`bl-14000000.bin` itself: SP=0x10020000, reset=0x14000021). The same structural
check verifies the composed device a stage-1 target, in place of
`<unit>.flashed_first64.bin`.

The two 528-byte encrypted stage-1 images are vendored under
`tools/bootchain_images/` (created by the kit 2026-12-05; key-dependent
per unit - never cross-flash them).

