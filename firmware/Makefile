include layout.mk

BOOTLOADERS := bootloader/jmp bootloader/main bootloader/usb bootloader/plain
STANDALONE := $(wildcard standalone/app-*)
FLASH_IMAGE := ../build/flash-4mb.bin

default: app $(FLASH_IMAGE)
all: default standalone
bootloader: $(BOOTLOADERS)
standalone: $(STANDALONE)

app $(BOOTLOADERS) $(STANDALONE):
	$(MAKE) -C $@

$(FLASH_IMAGE): bootloader ../tools/build/mkflash.py layout.mk
	python3 ../tools/build/mkflash.py $@ 0x14000000 $(SPIFI_SIZE) \
	    0x14000000:../build/bl-14000000.bin:0x10000 \
	    $(BLMAIN_BASE):../build/blmain.bin:0x10000 \
	    $(BLAPP_BASE):../build/bootloader-app.bin:0x10000

clean:
	@for dir in app $(BOOTLOADERS) $(STANDALONE) ../tests/emulator; do $(MAKE) -C $$dir clean || exit 1; done
	rm -f $(FLASH_IMAGE)

.PHONY: default all app bootloader standalone clean $(BOOTLOADERS) $(STANDALONE)
