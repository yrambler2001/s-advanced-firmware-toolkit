COMMON := $(FIRMWARE)/common
TUSB   := $(FIRMWARE)/../third_party/tinyusb/src
BUILD  := $(FIRMWARE)/../build
TARGET := $(BUILD)/$(NAME)

CROSS   ?= arm-none-eabi-
CC      := $(CROSS)gcc
OBJCOPY := $(CROSS)objcopy
OBJDUMP := $(CROSS)objdump
SIZE    := $(CROSS)size

USB_CLASS ?= cdc
COMMON_SRCS := $(COMMON)/startup.c $(COMMON)/author.c $(COMMON)/clock.c $(COMMON)/usb/usb_command.c \
               $(COMMON)/usb/usb_descriptors.c $(COMMON)/port/libc_min.c
TUSB_SRCS   := $(TUSB)/tusb.c $(TUSB)/common/tusb_fifo.c $(TUSB)/device/usbd.c \
               $(TUSB)/class/$(USB_CLASS)/$(USB_CLASS)_device.c $(TUSB)/portable/chipidea/ci_hs/dcd_ci_hs.c
SRCS        := $(APP_SRCS) $(COMMON_SRCS) $(TUSB_SRCS)
HDRS        := $(wildcard *.h $(COMMON)/*.h $(COMMON)/usb/*.h $(COMMON)/flash/*.h $(COMMON)/port/*.h $(COMMON)/port/libc/*.h)

CFLAGS  := -mcpu=cortex-m4 -mthumb -mfpu=fpv4-sp-d16 -mfloat-abi=hard -Os -std=gnu11 \
           -ffreestanding -ffunction-sections -fdata-sections \
           -fno-tree-loop-distribute-patterns -Wall -Wextra $(LAYOUT_DEFS) \
           -I. -I$(COMMON) -I$(COMMON)/usb -I$(COMMON)/port -I$(COMMON)/port/libc -I$(TUSB)
ifeq ($(USB_CLASS),vendor)
CFLAGS += -DUSB_VENDOR_BULK
endif
LDFLAGS := -nostdlib -nostartfiles -T $(COMMON)/app.ld -Wl,--defsym=APP_ORIGIN=$(APP_ORIGIN) \
           -Wl,--gc-sections -Wl,--no-warn-rwx-segments -Wl,-Map=$(TARGET).map \
           -Wl,--wrap=dcd_set_address   # see __wrap_dcd_set_address in usb_command.c

all: $(TARGET).bin $(TARGET).lst

$(BUILD):
	mkdir -p $@

$(TARGET).elf: $(SRCS) $(HDRS) $(COMMON)/app.ld $(COMMON)/app.mk Makefile $(FIRMWARE)/layout.mk | $(BUILD)
	$(CC) $(CFLAGS) $(LDFLAGS) -o $@ $(SRCS) -lgcc

$(TARGET).bin: $(TARGET).elf
	$(OBJCOPY) -O binary $< $@
	$(SIZE) $<

$(TARGET).lst: $(TARGET).elf
	$(OBJDUMP) -d $< > $@

clean:
	rm -f $(TARGET).elf $(TARGET).bin $(TARGET).lst $(TARGET).map

.PHONY: all clean
