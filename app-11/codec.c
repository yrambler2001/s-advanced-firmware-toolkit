#include <string.h>
#include "tusb.h"
#include "clock.h"
#include "usb_command.h"
#include "../bootloader-app/flash.h"
#include "codec.h"
#include "slots.h"

_Alignas(4) uint8_t image[0x1c000];
static struct {
    enum { IDLE, UPDATE, BOOTLOADER, FIRMWARE, SETTINGS } kind;
    uint32_t length, received, crc, last_ms;
} encoder;

void codec_cancel(void)
{
    encoder.kind = IDLE;
}

int codec_command(const char *cmd)
{
    const char *args;
    if (strncmp(cmd, "encode-update ", 14) == 0) {
        encoder.kind = UPDATE;
        args = cmd + 14;
    } else if (strncmp(cmd, "encode-bootloader ", 18) == 0) {
        encoder.kind = BOOTLOADER;
        args = cmd + 18;
    } else if (strncmp(cmd, "encode-firmware ", 16) == 0) {
        encoder.kind = FIRMWARE;
        args = cmd + 16;
    } else if (strncmp(cmd, "encode-settings ", 16) == 0) {
        encoder.kind = SETTINGS;
        args = cmd + 16;
    } else {
        usb_unknown(cmd);
        return 0;
    }

    uint32_t value;
    if (!parse_number(&args, 10, &value) || !value ||
        value > (encoder.kind == SETTINGS ? 2u : 65024u) ||
        *args++ != ' ' || strlen(args) != 8 ||
        !parse_number(&args, 16, &encoder.crc) || *args) {
        codec_cancel();
        usb_put("error: expected length 1..65024 or settings variant 1|2 and 8-digit CRC32\r\n");
        usb_flush();
        return 0;
    }
    encoder.length = encoder.kind == SETTINGS ? (value == 1 ? 128u : 64u) : value;
    encoder.received = 0;
    encoder.last_ms = millis();
    usb_put("ready ");
    usb_put_u32(encoder.length);
    usb_put("\r\n");
    usb_flush();
    return 1;
}

static void finish_encode(void)
{
    uint8_t *payload = image + 16;
    uint32_t length = encoder.length;
    if (crc32(payload, length) != encoder.crc) {
        usb_put("error: upload CRC mismatch\r\n");
        return;
    }
    uint32_t padded = (length + 511u) & ~511u;
    uint32_t rc = 0;
    switch (encoder.kind) {
    case UPDATE:
        if (!encode_update(length, padded)) {
            usb_put("error: AES encoding failed\r\n");
            return;
        }
        break;
    case BOOTLOADER:
        rc = encode_bootloader(length, padded);
        break;
    case FIRMWARE:
        rc = encode_firmware(length, padded);
        break;
    case SETTINGS:
        rc = encode_settings(payload, length);
        break;
    default:
        return;
    }
    if (!usb_connected()) return;
    if (rc) {
        usb_put("error: encoding 0x");
        usb_put_hex32(rc);
        usb_put("\r\n");
    } else if (encoder.kind == SETTINGS) {
        usb_send_data(payload, length);
    } else {
        usb_send_data(image, padded + 16u);
    }
}

int codec_poll(void)
{
    if (encoder.kind == IDLE) return 0;
    if (!usb_connected() || millis() - encoder.last_ms >= 5000u) {
        codec_cancel();
        usb_put("error: payload timeout or disconnect\r\n");
        usb_flush();
        return 1;
    }
    uint32_t count = encoder.length - encoder.received;
    if (count > CFG_TUD_VENDOR_RX_BUFSIZE) count = CFG_TUD_VENDOR_RX_BUFSIZE;
    count = tud_vendor_read(image + 16 + encoder.received, count);
    if (count) {
        encoder.received += count;
        encoder.last_ms = millis();
        if (encoder.received == encoder.length) {
            finish_encode();
            codec_cancel();
            usb_flush();
        }
    }
    return 1;
}
