/*
 * USB command plumbing:
 * one text command per line in, reply lines (ending \r\n) out.
 */
#ifndef USB_COMMAND_H_
#define USB_COMMAND_H_

#include <stdint.h>
#include <stdbool.h>

#ifdef USB_VENDOR_BULK
bool usb_connected(void);
void usb_reset_session(void);
void usb_cancel_command(void);
void usb_send_data(const void *data, uint32_t length);
#endif

/* Clocks (clock_init), 1 ms SysTick, TinyUSB device stack. */
void usb_start(void);

/* Sleep until the next interrupt (USB or SysTick) if TinyUSB has nothing
 * pending. Call once per main-loop pass. */
void usb_idle(void);

/* Disconnect from the host and shut the USB controller down, e.g. before
 * starting another image. */
void usb_stop(void);

/* Output. put() and write() block while the TX FIFO is full but give up if
 * the connection is lost. flush() pushes buffered output to the host. */
void usb_put(const char *s);
void usb_write(const void *data, uint32_t len);     /* raw bytes */
void usb_put_u32(uint32_t v);        /* decimal              */
void usb_put_hex32(uint32_t v);      /* 8 hex digits, no 0x  */
void usb_flush(void);

/* Keep servicing USB for `ms` milliseconds (e.g. to let a reply go out). */
void usb_service_for(uint32_t ms);

/* Read complete lines and pass each to handle(). If handle() returns
 * nonzero, stop for this pass and leave further input unread (e.g. because
 * the caller switches to receiving binary data). */
void usb_poll_lines(int (*handle)(char *line));

/* Commands both apps support: ping, version, uptime, echo, reset.
 * Returns 1 if `cmd` was one of them (and has been answered). */
int usb_common_command(const char *cmd);

/* Reply for anything nobody handled. */
void usb_unknown(const char *cmd);

#endif
