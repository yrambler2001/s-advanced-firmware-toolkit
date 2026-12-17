# Boot sequence and flash layout

```
SPIFI flash                                  CPU address
0x000000  build/bl-14000000.bin              0x14000000  <- boot ROM starts here
   ...    free
0x330000  build/blmain.bin                   0x14330000  (64 KB)
0x340000  build/bootloader-app.bin           0x14340000  (64 KB)  always started
0x350000  build/app-1.bin                    0x14350000  (64 KB)  main firmware loader
0x360000  build/app-2.bin                    0x14360000  (64 KB)  USB demo
0x370000  build/app-3.bin                    0x14370000  (64 KB)  firmware update encoder
0x380000  build/app-4.bin                    0x14380000  (64 KB)  bootloader dump
0x390000  build/app-5.bin                    0x14390000  (64 KB)  firmware dump
0x3a0000  build/app-6.bin                    0x143a0000  (64 KB)  bootloader encoder
0x3b0000  build/app-7.bin                    0x143b0000  (64 KB)  firmware encoder
0x3c0000  build/app-8.bin                    0x143c0000  (64 KB)  settings decoder
0x3d0000  build/app-9.bin                    0x143d0000  (64 KB)  settings encoder
0x3e0000  build/app-10.bin                   0x143e0000  (64 KB)  JTAG control
      or  build/app.bin                      0x143e0000  (64 KB)  combined USB utility
0x3f0000  backed-up bootloader               0x143f0000  (64 KB)
0x400000  end of a 4 MB part
```

Every app and bootloader built from source includes `Author: yrambler2001`
in its binary. USB builds also use `yrambler2001` as the manufacturer and
append `by yrambler2001` to the product name and `version` reply. USB IDs
and serial numbers are unchanged.

[firmware/layout.mk](../firmware/layout.mk) defines the MCU image addresses.
Each slot is one 64 KiB erase block. The Makefiles, emulator and USB tools
read that layout. When moving a slot, also check the host constants and
factory tools. Moving bootloader-main requires rebuilding stage 1.
The combined app keeps its `app-11` USB version string for compatibility.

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

See [firmware](firmware.md) for image details and [flashing](flashing.md)
for installation and upgrade instructions.
