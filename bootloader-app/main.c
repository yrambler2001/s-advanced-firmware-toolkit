/*
 * bootloader-app (BLAPP_BASE): always started by bootloader-main. A vendor USB
 * bulk device (USB ID cafe:4101) that can write the flash and start the app
 * slot (APP_SLOT_BASE). Addresses: layout.mk.
 *
 *   flashinfo              probe the flash with the boot ROM driver (no writes)
 *   write <len> <crc32>    receive <len> raw bytes, then erase + program the app
 *                          slot. Replies "ready" before the data, then "ok ..."
 *                          or "error: ..." (<len> decimal, <crc32> hex, zlib CRC)
 *   read <addr>            one 64 KB block: replies "data 65536 <crc32>", then
 *                          the 65536 raw bytes
 *   crc <addr>             CRC-32 of one 64 KB block
 *   program <addr> <crc32> receive exactly 65536 raw bytes and write them to
 *                          the block at <addr> ("ready" / "ok ..." as write)
 *   unlock                 let the next command program a boot block
 *   boot <addr>            stop USB and start the image at a flash block address
 *   ping, version, uptime, echo <text>, reset, help
 *
 * <addr> is a hex CPU address (0x14000000 window), 64 KB aligned. The boot
 * blocks are 0x14000000 (bootloader-jmp), BLMAIN_BASE and BLAPP_BASE; a bad
 * write there means only J-Link can bring the board back. Programming
 * BLAPP_BASE (this image) ends in a chip reset.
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
#include "usb_command.h"

#define RX_TIMEOUT_MS   3000u
#define CREG5_ADDRESS   0x40043118u
#define JTAG_CLEAR_BIT (1u << 7)
#define JTAG_ACCESS_BITS ((1u << 9) | (1u << 6) | (1u << 5))

/* Receive buffer in the 72 KB SRAM bank (not zeroed at start-up). */
static uint8_t image[FLASH_BLOCK] __attribute__((section(".ram2"), aligned(4)));
_Static_assert(APP_SLOT_SIZE == FLASH_BLOCK, "the app slot is one block");

static struct {
    int      active;
    int      raw;           /* 0: "write" (app slot image), 1: "program" */
    uint32_t addr, len, crc, got, last_ms;
} rx;

static int unlocked;        /* "unlock" was the previous command */

static uint32_t unlock_ms;

void usb_cancel_command(void)
{
    unlocked = 0;
    rx.active = 0;
}

static int boot_block(uint32_t addr)
{
    return addr == SPIFI_BASE || addr == BLMAIN_BASE || addr == BLAPP_BASE;
}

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
    usb_put("error: ");
    usb_put(msg);
    if (rc) {
        usb_put(" (rom rc 0x");
        usb_put_hex32((uint32_t)rc);
        usb_put(")");
    }
    usb_put("\r\n");
    usb_flush();
}

/* "<what> 0x<addr>\r\n" */
static void put_addr_line(const char *what, uint32_t addr)
{
    usb_put(what);
    usb_put(" 0x");
    usb_put_hex32(addr);
    usb_put("\r\n");
    usb_flush();
}

/* The <addr> argument of read/crc/program: a 64 KB block of the flash. */
static int parse_block(const char **args, uint32_t *addr)
{
    if (!parse_u32(args, 16, addr)) {
        reply_err("missing <addr> (hex)", 0);
        return 0;
    }
    if (!flash_block_valid(*addr)) {
        reply_err("<addr> must be the start of a 64 KB block of the flash", 0);
        return 0;
    }
    return 1;
}

static void cmd_flashinfo(void)
{
    flash_info_t fi;
    int32_t rc;
    const char *err = flash_probe(&fi, &rc);
    usb_put("flash: jedec ");
    usb_put_hex32(((uint32_t)fi.mfger << 16) | ((uint32_t)fi.dev_type << 8) | fi.dev_id);
    usb_put(", base 0x");
    usb_put_hex32(fi.base);
    usb_put(", size ");
    usb_put_u32(fi.dev_size);
    usb_put(" bytes");
    usb_put(err ? " -- " : ", ok\r\n");
    if (err)
        reply_err(err, rc);
    usb_flush();
}

/* "read <addr>": header line, then the block's 65536 bytes. */
static void cmd_read(const char *args)
{
    uint32_t addr;
    if (!parse_block(&args, &addr))
        return;
    if (*args) {
        reply_err("usage: read <addr>", 0);
        return;
    }
    usb_put("data 65536 ");
    usb_put_hex32(crc32((const void *)addr, FLASH_BLOCK));
    usb_put("\r\n");
    usb_write((const void *)addr, FLASH_BLOCK);
    usb_flush();
}

static void cmd_crc(const char *args)
{
    uint32_t addr;
    if (!parse_block(&args, &addr))
        return;
    if (*args) {
        reply_err("usage: crc <addr>", 0);
        return;
    }
    usb_put("crc ");
    usb_put_hex32(crc32((const void *)addr, FLASH_BLOCK));
    usb_put("\r\n");
    usb_flush();
}

static int start_rx(int raw, uint32_t addr, uint32_t len, uint32_t crc)
{
    rx.active  = 1;
    rx.raw     = raw;
    rx.addr    = addr;
    rx.len     = len;
    rx.crc     = crc;
    rx.got     = 0;
    rx.last_ms = millis();
    usb_put("ready\r\n");
    usb_flush();
    return 1;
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
    return start_rx(0, APP_SLOT_BASE, len, crc);
}

/* "program <addr> <crc>": returns 1 when switching to binary receive. */
static int cmd_program(const char *args, int unlocked_now)
{
    uint32_t addr, crc;
    if (!parse_block(&args, &addr))
        return 0;
    if (!parse_u32(&args, 16, &crc) || *args) {
        reply_err("usage: program <addr> <crc32-hex>", 0);
        return 0;
    }
    if (boot_block(addr) && !unlocked_now) {
        reply_err("boot block: send \"unlock\" right before \"program\"", 0);
        return 0;
    }
    return start_rx(1, addr, FLASH_BLOCK, crc);
}

/* Data for "program BLAPP_BASE" is in: write it and reset. Returns only on
 * an error before anything was erased. */
static void rewrite_self(void)
{
    int32_t rc;
    const char *err = flash_check_self_write(&rc);
    if (err) {
        reply_err(err, rc);
        return;
    }
    put_addr_line("ok: writing bootloader-app, then reset:", BLAPP_BASE);
    usb_service_for(50);         /* let the reply reach the host */
    usb_stop();                  /* the host sees a detach now   */
    flash_write_self_and_reset(image, &rc);
    chip_reset();                   /* driver set-up failed, nothing erased */
}

static void finish_rx(void)
{
    uint32_t crc = crc32(image, rx.len);
    if (crc != rx.crc) {
        usb_put("error: crc mismatch, got ");
        usb_put_hex32(crc);
        usb_put("\r\n");
        usb_flush();
        return;
    }
    if (!rx.raw) {                  /* "write": an image for the app slot */
        const uint32_t *v = (const uint32_t *)image;
        if (!vectors_bootable(v[0], v[1], APP_SLOT_BASE, APP_SLOT_SIZE)) {
            put_addr_line("error: not an image linked for the app slot (check SP/reset "
                          "vector):", APP_SLOT_BASE);
            return;
        }
        memset(image + rx.len, 0xFF, APP_SLOT_SIZE - rx.len);   /* clean tail */
    }
    if (rx.addr == BLAPP_BASE) {
        rewrite_self();
        return;
    }

    int32_t rc;
    const char *err = flash_write_block(rx.addr, image, &rc);
    if (err) {
        reply_err(err, rc);
        return;
    }
    usb_put("ok: wrote ");
    usb_put_u32(rx.len);
    usb_put(" bytes at 0x");
    usb_put_hex32(rx.addr);
    usb_put(", crc ");
    usb_put_hex32(crc);
    usb_put("\r\n");
    usb_flush();
}

/* Binary phase of "write"/"program": fill the buffer until done/timeout. */
static void poll_rx(void)
{
    if (!usb_connected()) {
        rx.active = 0;
        return;
    }
    while (rx.got < rx.len && tud_vendor_available()) {
        /* TinyUSB truncates the count to 16 bits (65536 -> 0): ask for at
         * most its FIFO's worth. */
        uint32_t want = rx.len - rx.got;
        if (want > CFG_TUD_VENDOR_RX_BUFSIZE)
            want = CFG_TUD_VENDOR_RX_BUFSIZE;
        uint32_t n = tud_vendor_read(image + rx.got, want);
        if (!n)
            break;
        rx.got += n;
        rx.last_ms = millis();
    }
    if (rx.got == rx.len) {
        rx.active = 0;
        finish_rx();
    } else if (millis() - rx.last_ms > RX_TIMEOUT_MS) {
        rx.active = 0;
        usb_put("error: timeout after ");
        usb_put_u32(rx.got);
        usb_put(" of ");
        usb_put_u32(rx.len);
        usb_put(" bytes\r\n");
        usb_flush();
    }
}

static void cmd_boot(uint32_t addr)
{
    if (!image_bootable(addr, FLASH_BLOCK)) {
        put_addr_line("error: no bootable image at", addr);
        return;
    }
    put_addr_line("ok: starting", addr);
    usb_service_for(50);         /* let the reply reach the host */

    usb_stop();                  /* detach, USB controller reset      */
    clock_deinit();                 /* CPU on IRC, PLLs off, USB PHY off */
    start_image(addr, FLASH_BLOCK);

    for (;;)                        /* not reached: image checked above */
        ;
}

static int handle(char *cmd)
{
    int unlocked_now = unlocked && millis() - unlock_ms < 5000u;
    unlocked = 0;                   /* "unlock" covers the next command only */

    if (strcmp(cmd, "help") == 0) {
        usb_put("bootloader-app commands: flashinfo, write <len> <crc32>, "
                   "read <addr>, crc <addr>, program <addr> <crc32>, unlock, boot <addr>, "
                   "ping, version, uptime, echo <text>, reset, help\r\n");
        usb_flush();
    } else if (strcmp(cmd, "flashinfo") == 0) {
        cmd_flashinfo();
    } else if (strncmp(cmd, "write ", 6) == 0) {
        return cmd_write(cmd + 6);
    } else if (strncmp(cmd, "read ", 5) == 0) {
        cmd_read(cmd + 5);
    } else if (strncmp(cmd, "crc ", 4) == 0) {
        cmd_crc(cmd + 4);
    } else if (strncmp(cmd, "program ", 8) == 0) {
        return cmd_program(cmd + 8, unlocked_now);
    } else if (strcmp(cmd, "unlock") == 0) {
        unlocked = 1;
        unlock_ms = millis();
        usb_put("ok: unlocked: the next command may program a boot block\r\n");
        usb_flush();
    } else if (strcmp(cmd, "boot") == 0 || strncmp(cmd, "boot ", 5) == 0) {
        const char *args = cmd + 4;
        uint32_t addr;
        if (parse_block(&args, &addr)) {
            if (*args)
                reply_err("usage: boot <addr>", 0);
            else
                cmd_boot(addr);
        }
    } else if (!usb_common_command(cmd)) {
        usb_unknown(cmd);
    }
    return 0;
}

int main(void)
{
    volatile uint32_t *creg5 = (volatile uint32_t *)CREG5_ADDRESS;
    /* Enable JTAG access before starting USB. */
    *creg5 = (*creg5 & ~JTAG_CLEAR_BIT) | JTAG_ACCESS_BITS;
    __asm volatile("dsb\n\tisb" ::: "memory");
    usb_start();
    for (;;) {
        tud_task();
        if (rx.active)
            poll_rx();
        else
            usb_poll_lines(handle);
        usb_idle();              /* SysTick wakes it every 1 ms */
    }
}
