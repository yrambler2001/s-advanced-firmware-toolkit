/* TinyUSB configuration: USB0, high speed. */
#ifndef TUSB_CONFIG_H_
#define TUSB_CONFIG_H_

#define CFG_TUSB_MCU            OPT_MCU_LPC43XX
#define CFG_TUSB_OS             OPT_OS_NONE     /* bare metal: poll tud_task() */
#define CFG_TUSB_DEBUG          0

#define CFG_TUD_ENABLED         1
#define CFG_TUD_MAX_SPEED       OPT_MODE_HIGH_SPEED

/* USB0 DMA reaches all SRAM banks; TinyUSB aligns its own buffers. */
#define CFG_TUSB_MEM_SECTION
#define CFG_TUSB_MEM_ALIGN      __attribute__((aligned(4)))

#define CFG_TUD_ENDPOINT0_SIZE  64

#define CFG_TUD_MSC             0
#define CFG_TUD_HID             0
#define CFG_TUD_MIDI            0
#ifdef USB_VENDOR_BULK
#define CFG_TUD_CDC             0
#define CFG_TUD_VENDOR          1
#define CFG_TUD_VENDOR_RX_BUFSIZE 512
#define CFG_TUD_VENDOR_TX_BUFSIZE 1024
#else
#define CFG_TUD_CDC             1
#define CFG_TUD_VENDOR          0

#define CFG_TUD_CDC_NOTIFY      1
#define CFG_TUD_CDC_RX_BUFSIZE  512
#define CFG_TUD_CDC_TX_BUFSIZE  512
#define CFG_TUD_CDC_RX_EPSIZE   (TUD_OPT_HIGH_SPEED ? 512 : 64)
#define CFG_TUD_CDC_TX_EPSIZE   (TUD_OPT_HIGH_SPEED ? 512 : 64)
#endif

#endif
