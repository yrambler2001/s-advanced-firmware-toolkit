CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy

PROBE_CFLAGS := -mcpu=cortex-m4 -mthumb -mfloat-abi=soft -Os -ffreestanding \
                -nostdlib -nostartfiles -T probe.ld -I../common
BINS := probe_blapp.bin probe_shadow.bin probe_wrong.bin probe_slot.bin handoff.bin

run: stages $(BINS)
	python3 emu.py

stages:
	@for d in bootloader-jmp bootloader-main bootloader-app app-1; do $(MAKE) -C ../$$d || exit 1; done

# The probe linked where bootloader-app goes, for the 0x0 shadow, for
# 0x14000000 (wrong), and for the app slot.
probe_blapp.elf: probe.c probe.ld
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=0x142F0000 -o $@ $<
probe_shadow.elf: probe.c probe.ld
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=0x00000000 -o $@ $<
probe_wrong.elf: probe.c probe.ld
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=0x14000000 -o $@ $<
probe_slot.elf: probe.c probe.ld
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=0x14300000 -o $@ $<

# Stand-in for bootloader-app's "boot": start_image(0x14300000).
handoff.elf: handoff.c probe.ld ../common/boot_common.h
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=0x142F0000 \
	    -Wl,--defsym=PROBE_STACK=0x10020000 -o $@ $<

%.bin: %.elf
	$(OBJCOPY) -O binary $< $@

clean:
	rm -f *.elf *.bin

.PHONY: run stages clean
