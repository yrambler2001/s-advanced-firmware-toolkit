BUILD := ../../../build
CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
SIZE    := $(CROSS)size

include ../../layout.mk

CFLAGS  := -mcpu=cortex-m4 -mthumb -mfloat-abi=soft -Os -std=c11 \
           -ffreestanding -fno-common -ffunction-sections -Wall -Wextra \
           $(LAYOUT_DEFS) -I../../common
LDFLAGS := -nostdlib -nostartfiles -T blmain.ld -Wl,--gc-sections -Wl,-Map=$(BUILD)/blmain.map \
           -Wl,--defsym=SELF_ORIGIN=$(BLMAIN_BASE)

all: $(BUILD)/blmain.bin $(BUILD)/blmain.lst

$(BUILD)/blmain.elf: blmain.c blmain.ld ../../common/boot_common.h ../../common/author.c ../../common/author.h Makefile ../../layout.mk | $(BUILD)
	$(CC) $(CFLAGS) $(LDFLAGS) -o $@ blmain.c ../../common/author.c

$(BUILD)/blmain.bin: $(BUILD)/blmain.elf
	$(OBJCOPY) -O binary $< $@
	$(SIZE) $<

$(BUILD)/blmain.lst: $(BUILD)/blmain.elf
	$(OBJDUMP) -d $< > $@

$(BUILD):
	mkdir -p $@

clean:
	rm -f $(BUILD)/blmain.elf $(BUILD)/blmain.bin $(BUILD)/blmain.lst $(BUILD)/blmain.map

.PHONY: all clean
