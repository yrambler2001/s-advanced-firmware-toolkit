include ../layout.mk

NAME       := app-11
USB_CLASS  := vendor
APP_ORIGIN := $(APP11_BASE)
APP_SRCS   := main.c slots.c codec.c ../bootloader-app/flash.c $(addprefix app,$(addsuffix .c,1 3 4 5 6 7 8 9))

include ../common/app.mk

CFLAGS += -DFLASH_EXEC_BASE=$(APP_ORIGIN)u
$(NAME).elf: ../bootloader-app/flash.h ../bootloader-app/spifi_rom.h
