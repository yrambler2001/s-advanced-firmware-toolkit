# plain-loader: stage 1 for a camera board whose LPC43S30 was replaced by a
# plain LPC4330. The Read ZIP's plain-lpc4330/ images hold it in flash
# block 0 (docs/tools.md, "Plain-LPC4330 images").
#
# The build gives build/plain-loader.elf, .bin (vector checksum filled in),
# .lst and .ts (the .bin as a TS module, with its SHA256). The host imports
# the committed copy, host/shared/plain-loader.ts: `make` fails when it
# differs from the build, and `make host` copies the build over it.
#
# The compiler is the pinned Zig of bootloader-jmp, so the bytes come out the
# same on every machine.
BUILD    := ../../../build
HOST     := ../../../host/shared/plain-loader.ts
ZIG      ?= ../../../tools/build/zig.sh
OBJDUMP  ?= arm-none-eabi-objdump

CFLAGS  := -target thumb-freestanding-eabi -mcpu=cortex_m4 -mfloat-abi=soft \
           -Oz -std=c11 -ffreestanding -fno-common -ffunction-sections \
           -fno-unwind-tables -fno-asynchronous-unwind-tables -Wall -Wextra -g
LDFLAGS := -nostdlib -Wl,--entry=Reset_Handler -Wl,--gc-sections

all: $(BUILD)/plain-loader.bin $(BUILD)/plain-loader.lst check

$(BUILD)/plain-loader.elf: plain.c plain.ld ../../common/author.c ../../common/author.h Makefile | $(BUILD)
	$(ZIG) cc $(CFLAGS) $(LDFLAGS) -Wl,--script=plain.ld -o $@ plain.c ../../common/author.c

$(BUILD)/plain-loader.bin $(BUILD)/plain-loader.ts: $(BUILD)/plain-loader.elf tools/post.py
	$(ZIG) objcopy -O binary $< $(BUILD)/plain-loader.bin
	python3 tools/post.py $(BUILD)/plain-loader.bin $(BUILD)/plain-loader.ts

$(BUILD)/plain-loader.lst: $(BUILD)/plain-loader.elf
	$(OBJDUMP) -d $< > $@

check: $(BUILD)/plain-loader.ts
	@cmp -s $< $(HOST) || { echo "$(HOST) differs from this build: run make -C firmware/bootloader/plain host"; exit 1; }

host: $(BUILD)/plain-loader.ts
	cp $< $(HOST)

$(BUILD):
	mkdir -p $@

clean:
	rm -f $(BUILD)/plain-loader.elf $(BUILD)/plain-loader.bin $(BUILD)/plain-loader.ts $(BUILD)/plain-loader.lst

.PHONY: all check host clean
