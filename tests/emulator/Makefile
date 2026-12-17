FIRMWARE := ../../firmware
BUILD := ../../build/tests
include $(FIRMWARE)/layout.mk

CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy

PROBE_CFLAGS := -mcpu=cortex-m4 -mthumb -mfloat-abi=soft -Os -ffreestanding \
                -nostdlib -nostartfiles -T probe.ld -I$(FIRMWARE)/common $(LAYOUT_DEFS)
BINS := probe_blapp.bin probe_shadow.bin probe_wrong.bin probe_slot.bin handoff.bin

run: stages $(addprefix $(BUILD)/,$(BINS))
	python3 emu.py

stages:
	$(MAKE) -C $(FIRMWARE) all

$(BUILD):
	mkdir -p $@

$(addprefix $(BUILD)/,$(BINS:.bin=.elf)): Makefile $(FIRMWARE)/layout.mk | $(BUILD)

# The probe linked where bootloader-app goes, for the 0x0 shadow, for
# 0x14000000 (wrong), and for the app slot.
$(BUILD)/probe_blapp.elf: probe.c probe.ld
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=$(BLAPP_BASE) -o $@ $<
$(BUILD)/probe_shadow.elf: probe.c probe.ld
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=0x00000000 -o $@ $<
$(BUILD)/probe_wrong.elf: probe.c probe.ld
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=0x14000000 -o $@ $<
$(BUILD)/probe_slot.elf: probe.c probe.ld
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=$(APP_SLOT_BASE) -o $@ $<

# Stand-in for bootloader-app's "boot": start_image(APP_SLOT_BASE).
$(BUILD)/handoff.elf: handoff.c probe.ld $(FIRMWARE)/common/boot_common.h
	$(CC) $(PROBE_CFLAGS) -Wl,--defsym=APP_ORIGIN=$(BLAPP_BASE) \
	    -Wl,--defsym=PROBE_STACK=0x10020000 -o $@ $<

$(BUILD)/%.bin: $(BUILD)/%.elf
	$(OBJCOPY) -O binary $< $@

clean:
	rm -f $(addprefix $(BUILD)/,$(BINS) $(BINS:.bin=.elf))

.PHONY: run stages clean
