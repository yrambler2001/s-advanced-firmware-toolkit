# Flash layout: the CPU address of each image (flash offset = address -
# 0x14000000). Each image is one 64 KB erase block. This is the only place
# to change it: the Makefiles pass it to the C code (LAYOUT_DEFS), and
# tools/mkflash.py, tools/*.sh, tools/usbcmd.py and test/emu.py read it.
# app-9 and app-10 share the 0x143d0000 block.
#
# bootloader-jmp is always at 0x14000000 (the boot ROM starts there).
SPIFI_SIZE    := 0x400000
BLMAIN_BASE   := 0x14330000
BLAPP_BASE    := 0x14340000
APP_SLOT_BASE := 0x14350000
APP2_BASE     := 0x14360000
APP3_BASE     := 0x14370000
APP4_BASE     := 0x14380000
APP5_BASE     := 0x14390000
APP6_BASE     := 0x143a0000
APP7_BASE     := 0x143b0000
APP8_BASE     := 0x143c0000
APP9_BASE     := 0x143d0000
APP10_BASE    := 0x143d0000
APP11_BASE    := 0x143e0000

LAYOUT_DEFS := -DSPIFI_SIZE=$(SPIFI_SIZE)u -DBLMAIN_BASE=$(BLMAIN_BASE)u \
               -DBLAPP_BASE=$(BLAPP_BASE)u -DAPP_SLOT_BASE=$(APP_SLOT_BASE)u \
               -DAPP2_BASE=$(APP2_BASE)u -DAPP3_BASE=$(APP3_BASE)u -DAPP4_BASE=$(APP4_BASE)u -DAPP5_BASE=$(APP5_BASE)u -DAPP6_BASE=$(APP6_BASE)u -DAPP7_BASE=$(APP7_BASE)u -DAPP8_BASE=$(APP8_BASE)u -DAPP9_BASE=$(APP9_BASE)u -DAPP10_BASE=$(APP10_BASE)u -DAPP11_BASE=$(APP11_BASE)u
