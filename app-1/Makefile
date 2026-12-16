include ../layout.mk

CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
SIZE    := $(CROSS)size

CFLAGS  := -mcpu=cortex-m4 -mthumb -mfloat-abi=soft -Os -std=c11 \
           -ffreestanding -ffunction-sections -fdata-sections -Wall -Wextra \
           $(LAYOUT_DEFS) -I../common
LDFLAGS := -nostdlib -T ../common/app.ld -Wl,--gc-sections -Wl,-Map=app-1.map \
           -Wl,--defsym=APP_ORIGIN=$(APP_SLOT_BASE)
SRCS    := main.c ../common/startup.c ../common/author.c

all: app-1.bin app-1.lst

app-1.elf: $(SRCS) ../common/app.ld ../common/boot_common.h ../common/author.h ../layout.mk Makefile
	$(CC) $(CFLAGS) $(LDFLAGS) -o $@ $(SRCS)

app-1.bin: app-1.elf
	$(OBJCOPY) -O binary $< $@
	$(SIZE) $<

app-1.lst: app-1.elf
	$(OBJDUMP) -d $< > $@

clean:
	rm -f app-1.elf app-1.bin app-1.lst app-1.map

.PHONY: all clean
