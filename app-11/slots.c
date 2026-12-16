#include <stdbool.h>
#include <string.h>
#include "tusb.h"
#include "boot_common.h"
#include "clock.h"
#include "usbcdc.h"
#include "../bootloader-app/flash.h"
#include "slots.h"

static bool unlocked;
static uint32_t unlock_ms;
static uint8_t block[FLASH_BLOCK] __attribute__((section(".ram2"), aligned(4)));
static struct {
    uint32_t addr, length, crc, received, last_ms;
    bool raw;
} upload;

static int error(const char *message)
{
    usbcdc_put("error: ");
    usbcdc_put(message);
    usbcdc_put("\r\n");
    usbcdc_flush();
    return 0;
}

static bool number(const char **args, unsigned base, uint32_t *out)
{
    const char *token = *args;
    if (base == 16 && token[0] == '0' && (token[1] == 'x' || token[1] == 'X'))
        token += 2;
    uint32_t value = 0;
    unsigned digits = 0;
    while (*token && *token != ' ') {
        char ch = *token++;
        unsigned digit;
        if (ch >= '0' && ch <= '9') digit = ch - '0';
        else if (base == 16 && ch >= 'a' && ch <= 'f') digit = ch - 'a' + 10;
        else if (base == 16 && ch >= 'A' && ch <= 'F') digit = ch - 'A' + 10;
        else return false;
        if (++digits > 8) return false;
        value = value * base + digit;
    }
    if (!digits) return false;
    *args = token;
    *out = value;
    return true;
}

static uint32_t slot_address(const char **args)
{
    uint32_t value;
    if (!number(args, 16, &value)) return 0;
    if (value < SPIFI_SIZE) value += SPIFI_BASE;
    return flash_block_valid(value) ? value : 0;
}

int slot_command(const char *cmd)
{
    bool allow_boot = unlocked && millis() - unlock_ms < 5000u;
    unlocked = false;
    if (strcmp(cmd, "flash-map") == 0) {
        usbcdc_put("active ");
        usbcdc_put_hex32(APP11_BASE);
        usbcdc_put(" boot ");
        usbcdc_put_hex32(SPIFI_BASE);
        usbcdc_put(" ");
        usbcdc_put_hex32(BLMAIN_BASE);
        usbcdc_put(" ");
        usbcdc_put_hex32(BLAPP_BASE);
        usbcdc_put("\r\n");
        usbcdc_flush();
        return 0;
    }
    if (strcmp(cmd, "unlock") == 0) {
        unlocked = true;
        unlock_ms = millis();
        usbcdc_put("ok: unlocked: the next command may program a boot block\r\n");
        usbcdc_flush();
        return 0;
    }
    const char *args;
    bool primary = strncmp(cmd, "write ", 6) == 0;
    bool raw = strncmp(cmd, "program ", 8) == 0;
    bool read = strncmp(cmd, "read ", 5) == 0;
    bool checksum = strncmp(cmd, "crc ", 4) == 0;
    if (primary) args = cmd + 6;
    else if (raw) args = cmd + 8;
    else if (read) args = cmd + 5;
    else if (checksum) args = cmd + 4;
    else return -1;
    uint32_t addr = primary ? APP_SLOT_BASE : slot_address(&args);
    if (!addr) return error("expected a 64 KiB-aligned flash offset or address");
    if (read || checksum) {
        if (*args) return error("expected one slot");
        const void *data = (const void *)addr;
        usbcdc_put(read ? "data 65536 " : "crc ");
        usbcdc_put_hex32(crc32(data, FLASH_BLOCK));
        usbcdc_put("\r\n");
        if (read) usbcdc_write(data, FLASH_BLOCK);
        usbcdc_flush();
        return 0;
    }
    if (addr == APP11_BASE) return error("app-11 is read-only");
    if (!allow_boot && (addr == SPIFI_BASE || addr == BLMAIN_BASE || addr == BLAPP_BASE))
        return error("boot block: send unlock right before program");
    uint32_t length = FLASH_BLOCK, crc;
    if (!primary && *args++ != ' ') return error("missing upload arguments");
    if (!raw && (!number(&args, 10, &length) || length < 8 || length > FLASH_BLOCK ||
                 *args++ != ' '))
        return error("expected image length 8..65536 and CRC32");
    if (!number(&args, 16, &crc) || *args) return error("expected CRC32 in hex");
    upload.addr = addr;
    upload.length = length;
    upload.crc = crc;
    upload.received = 0;
    upload.last_ms = millis();
    upload.raw = raw;
    usbcdc_put("ready\r\n");
    usbcdc_flush();
    return 1;
}

static void finish_upload(void)
{
    if (crc32(block, upload.length) != upload.crc) {
        error("CRC mismatch");
        return;
    }
    if (!upload.raw) {
        uint32_t vectors[2];
        memcpy(vectors, block, sizeof vectors);
        if (!vectors_bootable(vectors[0], vectors[1], upload.addr, upload.length)) {
            error("not an image linked for this slot");
            return;
        }
        memset(block + upload.length, 0xff, FLASH_BLOCK - upload.length);
    }
    int32_t rc;
    const char *failure = flash_write_block(upload.addr, block, &rc);
    if (failure) {
        error(failure);
        return;
    }
    usbcdc_put("ok: wrote ");
    usbcdc_put_u32(upload.length);
    usbcdc_put(" bytes at 0x");
    usbcdc_put_hex32(upload.addr);
    usbcdc_put(", crc ");
    usbcdc_put_hex32(upload.crc);
    usbcdc_put("\r\n");
    usbcdc_flush();
}

int slot_poll(void)
{
    if (unlocked && (!tud_cdc_connected() || millis() - unlock_ms >= 5000u))
        unlocked = false;
    if (!upload.addr) return 0;
    if (!tud_cdc_connected() || millis() - upload.last_ms >= 5000u) {
        upload.addr = 0;
        if (tud_cdc_connected()) error("slot upload timeout");
        return 1;
    }
    uint32_t count = upload.length - upload.received;
    if (count > CFG_TUD_CDC_RX_BUFSIZE) count = CFG_TUD_CDC_RX_BUFSIZE;
    count = tud_cdc_read(block + upload.received, count);
    if (count) {
        upload.received += count;
        upload.last_ms = millis();
        if (upload.received == upload.length) {
            finish_upload();
            upload.addr = 0;
        }
    }
    return 1;
}
