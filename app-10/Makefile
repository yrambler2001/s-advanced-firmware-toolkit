include ../layout.mk

CROSS ?= arm-none-eabi-
CC := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
FLAGS := -mcpu=cortex-m4 -mthumb -Os -ffreestanding -ffunction-sections -fdata-sections \
         -Wall -Wextra $(LAYOUT_DEFS) -I../common

all: app-10.bin app-10.lst

app-10.elf: main.c ../common/boot_common.h ../common/app.ld Makefile ../layout.mk
	$(CC) $(FLAGS) -nostdlib -T ../common/app.ld -Wl,--defsym=APP_ORIGIN=$(APP10_BASE) \
	    -Wl,--gc-sections -Wl,-Map=app-10.map -o $@ main.c -lgcc

app-10.bin: app-10.elf
	$(OBJCOPY) -O binary $< $@

app-10.lst: app-10.elf
	$(OBJDUMP) -d $< > $@

clean:
	rm -f app-10.elf app-10.bin app-10.lst app-10.map

.PHONY: all clean
