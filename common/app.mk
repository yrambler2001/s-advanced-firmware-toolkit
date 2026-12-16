# Shared build for bootloader-app and app-2. The including Makefile
# includes ../layout.mk, then sets:
#   NAME        output name (NAME.elf / NAME.bin)
#   APP_ORIGIN  flash address the image runs at (from layout.mk)
#   APP_SRCS    its own sources
# and provides app_config.h (USB product ID/name, firmware name/version).

CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
SIZE    := $(CROSS)size

COMMON  := ../common
TUSB    := ../third_party/tinyusb/src

USB_CLASS ?= cdc
COMMON_SRCS := $(COMMON)/startup.c $(COMMON)/author.c $(COMMON)/clock.c $(COMMON)/usb_command.c \
               $(COMMON)/usb_descriptors.c $(COMMON)/port/libc_min.c
TUSB_SRCS   := $(TUSB)/tusb.c $(TUSB)/common/tusb_fifo.c $(TUSB)/device/usbd.c \
               $(TUSB)/class/$(USB_CLASS)/$(USB_CLASS)_device.c $(TUSB)/portable/chipidea/ci_hs/dcd_ci_hs.c
SRCS        := $(APP_SRCS) $(COMMON_SRCS) $(TUSB_SRCS)
HDRS        := $(wildcard *.h $(COMMON)/*.h $(COMMON)/port/*.h $(COMMON)/port/libc/*.h)

CFLAGS  := -mcpu=cortex-m4 -mthumb -mfpu=fpv4-sp-d16 -mfloat-abi=hard -Os -std=gnu11 \
           -ffreestanding -ffunction-sections -fdata-sections \
           -fno-tree-loop-distribute-patterns -Wall -Wextra $(LAYOUT_DEFS) \
           -I. -I$(COMMON) -I$(COMMON)/port -I$(COMMON)/port/libc -I$(TUSB)
ifeq ($(USB_CLASS),vendor)
CFLAGS += -DUSB_VENDOR_BULK
endif
LDFLAGS := -nostdlib -nostartfiles -T $(COMMON)/app.ld -Wl,--defsym=APP_ORIGIN=$(APP_ORIGIN) \
           -Wl,--gc-sections -Wl,--no-warn-rwx-segments -Wl,-Map=$(NAME).map \
           -Wl,--wrap=dcd_set_address   # see __wrap_dcd_set_address in usb_command.c

all: $(NAME).bin $(NAME).lst

$(NAME).elf: $(SRCS) $(HDRS) $(COMMON)/app.ld $(COMMON)/app.mk Makefile ../layout.mk
	$(CC) $(CFLAGS) $(LDFLAGS) -o $@ $(SRCS) -lgcc

$(NAME).bin: $(NAME).elf
	$(OBJCOPY) -O binary $< $@
	$(SIZE) $<

$(NAME).lst: $(NAME).elf
	$(OBJDUMP) -d $< > $@

clean:
	rm -f $(NAME).elf $(NAME).bin $(NAME).lst $(NAME).map

.PHONY: all clean
