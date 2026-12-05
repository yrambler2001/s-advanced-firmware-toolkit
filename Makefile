# Boot chain:
#   bootloader-jmp/bl.bin                -> flash 0x000000 (0x14000000)
#   bootloader-main/blmain.bin           -> flash 0x2E0000 (0x142E0000)
#   bootloader-app/bootloader-app.bin    -> flash 0x2F0000 (0x142F0000)
#   app-1/app-1.bin                      -> flash 0x300000 (0x14300000), uploaded over USB
#
# flash-4mb.bin: the whole 4 MB flash with the three bootloaders in place and
# everything else erased (0xFF), including the app slot.
STAGES      := bootloader-jmp bootloader-main bootloader-app app-1
FLASH_IMAGE := flash-4mb.bin

all: stages $(FLASH_IMAGE)

stages:
	@for d in $(STAGES); do $(MAKE) -C $$d || exit 1; done

$(FLASH_IMAGE): stages tools/mkflash.py
	python3 tools/mkflash.py $@ 0x400000 \
	    0x000000:bootloader-jmp/bl.bin:0x2E0000 \
	    0x2E0000:bootloader-main/blmain.bin:0x10000 \
	    0x2F0000:bootloader-app/bootloader-app.bin:0x10000

test: all
	$(MAKE) -C test

clean:
	@for d in $(STAGES) test; do $(MAKE) -C $$d clean; done
	rm -f $(FLASH_IMAGE)

.PHONY: all stages test clean
