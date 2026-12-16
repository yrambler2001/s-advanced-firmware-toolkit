# Boot chain (addresses in layout.mk):
#   bootloader-jmp/bl-14000000.bin       -> 0x14000000
#   (bootloader-jmp/bl-10000000.bin is the same loader for local SRAM; not
#   in the flash image)
#   bootloader-main/blmain.bin           -> BLMAIN_BASE
#   bootloader-app/bootloader-app.bin    -> BLAPP_BASE
#   app-1/app-1.bin                      -> APP_SLOT_BASE, uploaded over USB
#   app-2/app-2.bin                      -> APP2_BASE, programmed separately
#
# flash-4mb.bin: the whole 4 MB flash with the three bootloaders in place and
# everything else erased (0xFF), including the app slot.
include layout.mk

STAGES      := bootloader-jmp bootloader-main bootloader-app app-1 app-2 app-3 app-4 app-5 app-6 app-7 app-8 app-9 app-10 app-11
FLASH_IMAGE := flash-4mb.bin

all: stages $(FLASH_IMAGE)

stages:
	@for d in $(STAGES); do $(MAKE) -C $$d || exit 1; done

$(FLASH_IMAGE): stages tools/mkflash.py layout.mk
	python3 tools/mkflash.py $@ 0x14000000 $(SPIFI_SIZE) \
	    0x14000000:bootloader-jmp/bl-14000000.bin:0x10000 \
	    $(BLMAIN_BASE):bootloader-main/blmain.bin:0x10000 \
	    $(BLAPP_BASE):bootloader-app/bootloader-app.bin:0x10000

test: all
	$(MAKE) -C test

clean:
	@for d in $(STAGES) test; do $(MAKE) -C $$d clean; done
	rm -f $(FLASH_IMAGE)

.PHONY: all stages test clean
