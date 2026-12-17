FIRMWARE := ..
include $(FIRMWARE)/layout.mk

NAME       := app
USB_CLASS  := vendor
APP_ORIGIN := $(APP11_BASE)
APP_SRCS   := main.c slots.c codec.c $(FIRMWARE)/common/flash/flash.c \
              boot_firmware.c encode_update.c dump_bootloader.c dump_firmware.c \
              encode_bootloader.c encode_firmware.c decode_settings.c encode_settings.c

include $(FIRMWARE)/common/app.mk

CFLAGS += -DFLASH_EXEC_BASE=$(APP_ORIGIN)u
