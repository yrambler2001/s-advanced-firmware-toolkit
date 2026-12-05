CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
SIZE    := $(CROSS)size

TARGET_OFFSET ?= 0x002E0000

CFLAGS  := -mcpu=cortex-m4 -mthumb -mfloat-abi=soft -Os -std=c11 \
           -ffreestanding -fno-common -ffunction-sections -Wall -Wextra \
           -DTARGET_OFFSET=$(TARGET_OFFSET)u
LDFLAGS := -nostdlib -nostartfiles -T bl.ld -Wl,--gc-sections -Wl,-Map=bl.map

all: bl.bin bl.lst

bl.elf: bl.c bl.ld Makefile
	$(CC) $(CFLAGS) $(LDFLAGS) -o $@ bl.c

bl.bin: bl.elf tools/cksum.py
	$(OBJCOPY) -O binary $< $@
	python3 tools/cksum.py $@
	$(SIZE) $<

bl.lst: bl.elf
	$(OBJDUMP) -d $< > $@

clean:
	rm -f bl.elf bl.bin bl.lst bl.map

.PHONY: all clean
