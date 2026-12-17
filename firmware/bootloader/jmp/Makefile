# bootloader-jmp, stage 1: one bl.c / bl.ld, built once per bl-<ADDR>.ld:
#
#   bl-14000000  SPIFI flash block 0, started by the boot ROM (flash-4mb.bin)
#   bl-10000000  local SRAM, for something else to copy there and start
#
# Each build gives bl-<ADDR>.elf, .bin (vector checksum filled in), .lst and
# .h (the .bin as a C array, with its SHA256). The code is the same in all
# of them; only the vector table differs.
#
# The compiler is pinned, Zig 0.17.1 (clang 22.1.8), so the bytes come out
# the same on every machine. tools/build/zig.sh installs it into tools/.venv on
# first use; `make ZIG=zig` uses one from PATH instead.
include ../../layout.mk

BUILD    := ../../../build
ZIG      ?= ../../../tools/build/zig.sh
OBJDUMP  ?= arm-none-eabi-objdump
VARIANTS := $(patsubst bl-%.ld,%,$(wildcard bl-*.ld))

CFLAGS  := -target thumb-freestanding-eabi -mcpu=cortex_m4 -mfloat-abi=soft \
           -Oz -std=c11 -ffreestanding -fno-common -ffunction-sections \
           -fno-unwind-tables -fno-asynchronous-unwind-tables -Wall -Wextra \
           -DBLMAIN_BASE=$(BLMAIN_BASE)u
# Zig strips the symbols at -Oz; -g keeps them (for the .lst and debugging)
# and leaves the code bytes as they are.
CFLAGS  += -g
LDFLAGS := -nostdlib -Wl,--entry=Reset_Handler -Wl,--gc-sections

all: $(foreach v,$(VARIANTS),$(BUILD)/bl-$(v).bin $(BUILD)/bl-$(v).h $(BUILD)/bl-$(v).lst)

$(BUILD)/bl-%.elf: bl.c bl.ld bl-%.ld ../../common/author.c ../../common/author.h Makefile ../../layout.mk | $(BUILD)
	$(ZIG) cc $(CFLAGS) $(LDFLAGS) -Tbl-$*.ld -o $@ bl.c ../../common/author.c

# post.py writes the checksum into the .bin and the .h from the result.
$(BUILD)/bl-%.bin $(BUILD)/bl-%.h: $(BUILD)/bl-%.elf tools/post.py
	$(ZIG) objcopy -O binary $< $(BUILD)/bl-$*.bin
	python3 tools/post.py $(BUILD)/bl-$*.bin 0x$* $(BLMAIN_BASE) $(BUILD)/bl-$*.h

# The 0xd4d4 ("bmi") after Reset_Handler is lld's padding, never executed.
$(BUILD)/bl-%.lst: $(BUILD)/bl-%.elf
	$(OBJDUMP) -d $< > $@

$(BUILD):
	mkdir -p $@

clean:
	rm -f $(BUILD)/bl-*.elf $(BUILD)/bl-*.bin $(BUILD)/bl-*.h $(BUILD)/bl-*.lst

# One build at a time: the first one may be installing Zig.
.NOTPARALLEL:
.PHONY: all clean
.PRECIOUS: $(BUILD)/bl-%.elf
