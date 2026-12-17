BUILD := ../../../build
include ../../layout.mk

CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
FLAGS   := -mcpu=cortex-m4 -mthumb -Os -ffreestanding -ffunction-sections -fdata-sections \
           -Wall -Wextra $(LAYOUT_DEFS) -I../../common

all: $(BUILD)/app-10.bin $(BUILD)/app-10.lst

$(BUILD)/app-10.elf: main.c ../../common/boot_common.h ../../common/app.ld ../../layout.mk Makefile | $(BUILD)
	$(CC) $(FLAGS) -nostdlib -T ../../common/app.ld -Wl,--defsym=APP_ORIGIN=$(APP10_BASE) \
	    -Wl,--gc-sections -Wl,-Map=$(BUILD)/app-10.map -o $@ main.c -lgcc

$(BUILD)/app-10.bin: $(BUILD)/app-10.elf
	$(OBJCOPY) -O binary $< $@

$(BUILD)/app-10.lst: $(BUILD)/app-10.elf
	$(OBJDUMP) -d $< > $@

$(BUILD):
	mkdir -p $@

clean:
	rm -f $(BUILD)/app-10.elf $(BUILD)/app-10.bin $(BUILD)/app-10.lst $(BUILD)/app-10.map

.PHONY: all clean
