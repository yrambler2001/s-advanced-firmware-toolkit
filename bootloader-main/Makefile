CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
SIZE    := $(CROSS)size

SELF_OFFSET ?= 0x002E0000

CFLAGS  := -mcpu=cortex-m4 -mthumb -mfloat-abi=soft -Os -std=c11 \
           -ffreestanding -fno-common -ffunction-sections -Wall -Wextra \
           -DSELF_OFFSET=$(SELF_OFFSET)u -I../common
LDFLAGS := -nostdlib -nostartfiles -T blmain.ld -Wl,--gc-sections -Wl,-Map=blmain.map \
           -Wl,--defsym=SELF_ORIGIN=0x14000000+$(SELF_OFFSET)

all: blmain.bin blmain.lst

blmain.elf: blmain.c blmain.ld ../common/boot_common.h Makefile
	$(CC) $(CFLAGS) $(LDFLAGS) -o $@ blmain.c

blmain.bin: blmain.elf
	$(OBJCOPY) -O binary $< $@
	$(SIZE) $<

blmain.lst: blmain.elf
	$(OBJDUMP) -d $< > $@

clean:
	rm -f blmain.elf blmain.bin blmain.lst blmain.map

.PHONY: all clean
