/*
 * bootloader-app (0x142F0000): always started by bootloader-main. A USB CDC
 * serial port (USB ID cafe:4001) that can write the app slot (0x14300000)
 * and start whatever is in it.
 *
 *   flashinfo              probe the flash with the boot ROM driver (no writes)
 *   write <len> <crc32>    receive <len> raw bytes, then erase + program the app
 *                          slot. Replies "ready" before the data, then "ok ..."
 *                          or "error: ..." (<len> decimal, <crc32> hex, zlib CRC)
 *   boot                   stop USB, clocks back to the IRC, start the app slot
 *   ping, version, uptime, echo <text>, reset, help
 *
 * Every reset or power cycle comes back here, so a bad image in the app slot
 * can't lock you out.
 */
#include <stdint.h>
#include <string.h>
#include "tusb.h"
#include "boot_common.h"
#include "clock.h"
#include "flash.h"
#include "usbcdc.h"

#define RX_TIMEOUT_MS   3000u

/* Image buffer in the 72 KB SRAM bank (not zeroed at start-up). */
static uint8_t image[APP_SLOT_SIZE] __attribute__((section(".ram2"), aligned(4)));

static struct {
    int      active;
    uint32_t len, crc, got, last_ms;
} rx;

/* Parse an unsigned number in `base` after optional spaces. */
static int parse_u32(const char **s, unsigned base, uint32_t *out)
{
    const char *p = *s;
    uint32_t v = 0;
    int digits = 0;
    while (*p == ' ')
        p++;
    if (base == 16 && p[0] == '0' && (p[1] == 'x' || p[1] == 'X'))
        p += 2;
    for (;; p++, digits++) {
        unsigned d;
        if (*p >= '0' && *p <= '9')                     d = (unsigned)(*p - '0');
        else if (base == 16 && *p >= 'a' && *p <= 'f')  d = (unsigned)(*p - 'a' + 10);
        else if (base == 16 && *p >= 'A' && *p <= 'F')  d = (unsigned)(*p - 'A' + 10);
        else break;
        if (digits == (base == 16 ? 8 : 9))             /* no overflow */
            return 0;
        v = v * base + d;
    }
    if (!digits)
        return 0;
    *s = p;
    *out = v;
    return 1;
}

static void reply_err(const char *msg, int32_t rc)
{
    usbcdc_put("error: ");
    usbcdc_put(msg);
    if (rc) {
        usbcdc_put(" (rom rc 0x");
        usbcdc_put_hex32((uint32_t)rc);
        usbcdc_put(")");
    }
    usbcdc_put("\r\n");
    usbcdc_flush();
}

static void cmd_flashinfo(void)
{
    flash_info_t fi;
    int32_t rc;
    const char *err = flash_probe(&fi, &rc);
    usbcdc_put("flash: jedec ");
    usbcdc_put_hex32(((uint32_t)fi.mfger << 16) | ((uint32_t)fi.dev_type << 8) | fi.dev_id);
    usbcdc_put(", base 0x");
    usbcdc_put_hex32(fi.base);
    usbcdc_put(", size ");
    usbcdc_put_u32(fi.dev_size);
    usbcdc_put(" bytes");
    usbcdc_put(err ? " -- " : ", ok\r\n");
    if (err)
        reply_err(err, rc);
    usbcdc_flush();
}

/* "write <len> <crc>": returns 1 when switching to binary receive. */
static int cmd_write(const char *args)
{
    uint32_t len, crc;
    if (!parse_u32(&args, 10, &len) || !parse_u32(&args, 16, &crc) || *args) {
        reply_err("usage: write <len> <crc32-hex>", 0);
        return 0;
    }
    if (len < 8 || len > APP_SLOT_SIZE) {
        reply_err("length must be 8..65536", 0);
        return 0;
    }
    rx.active  = 1;
    rx.len     = len;
    rx.crc     = crc;
    rx.got     = 0;
    rx.last_ms = millis();
    usbcdc_put("ready\r\n");
    usbcdc_flush();
    return 1;
}

static void finish_write(void)
{
    uint32_t crc = crc32(image, rx.len);
    if (crc != rx.crc) {
        usbcdc_put("error: crc mismatch, got ");
        usbcdc_put_hex32(crc);
        usbcdc_put("\r\n");
        usbcdc_flush();
        return;
    }
    const uint32_t *v = (const uint32_t *)image;
    if (!vectors_bootable(v[0], v[1], APP_SLOT_BASE, APP_SLOT_SIZE)) {
        reply_err("not an image linked for 0x14300000 (check SP/reset vector)", 0);
        return;
    }
    memset(image + rx.len, 0xFF, APP_SLOT_SIZE - rx.len);   /* clean tail */

    int32_t rc;
    const char *err = flash_write_app_slot(image, &rc);
    if (err) {
        reply_err(err, rc);
        return;
    }
    usbcdc_put("ok: wrote ");
    usbcdc_put_u32(rx.len);
    usbcdc_put(" bytes at 0x");
    usbcdc_put_hex32(APP_SLOT_BASE);
    usbcdc_put(", crc ");
    usbcdc_put_hex32(crc);
    usbcdc_put("\r\n");
    usbcdc_flush();
}

/* Binary phase of "write": copy bytes into the buffer until done/timeout. */
static void poll_rx(void)
{
    while (rx.got < rx.len && tud_cdc_available()) {
        rx.got += tud_cdc_read(image + rx.got, rx.len - rx.got);
        rx.last_ms = millis();
    }
    if (rx.got == rx.len) {
        rx.active = 0;
        finish_write();
    } else if (millis() - rx.last_ms > RX_TIMEOUT_MS) {
        rx.active = 0;
        usbcdc_put("error: timeout after ");
        usbcdc_put_u32(rx.got);
        usbcdc_put(" of ");
        usbcdc_put_u32(rx.len);
        usbcdc_put(" bytes\r\n");
        usbcdc_flush();
    }
}

static void cmd_boot(void)
{
    if (!image_bootable(APP_SLOT_BASE, APP_SLOT_SIZE)) {
        reply_err("no bootable image at 0x14300000", 0);
        return;
    }
    usbcdc_put("ok: starting 0x14300000\r\n");
    usbcdc_flush();
    usbcdc_service_for(50);         /* let the reply reach the host */

    usbcdc_stop();                  /* detach, USB controller reset      */
    clock_deinit();                 /* CPU on IRC, PLLs off, USB PHY off */
    start_image(APP_SLOT_BASE, APP_SLOT_SIZE);

    for (;;)                        /* not reached: image checked above */
        ;
}

static int handle(char *cmd)
{
    if (strcmp(cmd, "help") == 0) {
        usbcdc_put("bootloader-app commands: flashinfo, write <len> <crc32>, boot, "
                   "ping, version, uptime, echo <text>, reset, help\r\n");
        usbcdc_flush();
    } else if (strcmp(cmd, "flashinfo") == 0) {
        cmd_flashinfo();
    } else if (strncmp(cmd, "write ", 6) == 0) {
        return cmd_write(cmd + 6);
    } else if (strcmp(cmd, "boot") == 0) {
        cmd_boot();
    } else if (!usbcdc_common_command(cmd)) {
        usbcdc_unknown(cmd);
    }
    return 0;
}

int main(void)
{
    usbcdc_start();
    for (;;) {
        tud_task();
        if (rx.active)
            poll_rx();
        else
            usbcdc_poll_lines(handle);
        usbcdc_idle();              /* SysTick wakes it every 1 ms */
    }
}
