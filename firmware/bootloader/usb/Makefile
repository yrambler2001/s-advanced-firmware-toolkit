FIRMWARE := ../..
include $(FIRMWARE)/layout.mk

NAME       := bootloader-app
USB_CLASS  := vendor
APP_ORIGIN := $(BLAPP_BASE)
APP_SRCS   := main.c $(FIRMWARE)/common/flash/flash.c

include $(FIRMWARE)/common/app.mk
