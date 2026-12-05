/*
 * USB CDC command port plumbing shared by bootloader-app and app-1:
 * one text command per line in, reply lines (ending \r\n) out.
 */
#ifndef USBCDC_H_
#define USBCDC_H_

#include <stdint.h>

/* Clocks (clock_init), 1 ms SysTick, TinyUSB device stack. */
void usbcdc_start(void);

/* Sleep until the next interrupt (USB or SysTick) if TinyUSB has nothing
 * pending. Call once per main-loop pass. */
void usbcdc_idle(void);

/* Disconnect from the host and shut the USB controller down, e.g. before
 * starting another image. */
void usbcdc_stop(void);

/* Output. put() and write() block while the TX FIFO is full but give up if
 * the host closes the port. flush() pushes buffered output to the host. */
void usbcdc_put(const char *s);
void usbcdc_write(const void *data, uint32_t len);     /* raw bytes */
void usbcdc_put_u32(uint32_t v);        /* decimal              */
void usbcdc_put_hex32(uint32_t v);      /* 8 hex digits, no 0x  */
void usbcdc_flush(void);

/* Keep servicing USB for `ms` milliseconds (e.g. to let a reply go out). */
void usbcdc_service_for(uint32_t ms);

/* Read complete lines and pass each to handle(). If handle() returns
 * nonzero, stop for this pass and leave further input unread (e.g. because
 * the caller switches to receiving binary data). */
void usbcdc_poll_lines(int (*handle)(char *line));

/* Commands both apps support: ping, version, uptime, echo, reset.
 * Returns 1 if `cmd` was one of them (and has been answered). */
int usbcdc_common_command(const char *cmd);

/* Reply for anything nobody handled. */
void usbcdc_unknown(const char *cmd);

#endif
