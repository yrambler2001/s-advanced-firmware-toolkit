CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
SIZE    := $(CROSS)size

include ../layout.mk

CFLAGS  := -mcpu=cortex-m4 -mthumb -mfloat-abi=soft -Os -std=c11 \
           -ffreestanding -fno-common -ffunction-sections -Wall -Wextra \
           $(LAYOUT_DEFS) -I../common
LDFLAGS := -nostdlib -nostartfiles -T blmain.ld -Wl,--gc-sections -Wl,-Map=blmain.map \
           -Wl,--defsym=SELF_ORIGIN=$(BLMAIN_BASE)

all: blmain.bin blmain.lst

blmain.elf: blmain.c blmain.ld ../common/boot_common.h ../common/author.c ../common/author.h Makefile ../layout.mk
	$(CC) $(CFLAGS) $(LDFLAGS) -o $@ blmain.c ../common/author.c

blmain.bin: blmain.elf
	$(OBJCOPY) -O binary $< $@
	$(SIZE) $<

blmain.lst: blmain.elf
	$(OBJDUMP) -d $< > $@

clean:
	rm -f blmain.elf blmain.bin blmain.lst blmain.map

.PHONY: all clean
