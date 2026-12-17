/* Encrypt settings pages with the device hardware key and configuration IV. */
#include <stdint.h>
#include <string.h>
#include "tusb.h"
#include "clock.h"
#include "usbcdc.h"

#define MMIO(a) (*(volatile uint32_t *)(uintptr_t)(a))
#define IV_ADDRESS 0x14020004u

struct rom_aes {
    uint32_t (*init)(void);
    uint32_t (*set_mode)(unsigned);
    void (*load_key1)(void);
    void (*load_key2)(void);
    void (*load_key_rng)(void);
    void (*load_key_sw)(uint8_t *);
    void (*load_iv_sw)(uint8_t *);
    void (*load_iv_ic)(void);
    uint32_t (*operate)(uint8_t *, uint8_t *, uint32_t);
};

static _Alignas(4) uint8_t page[128];
static unsigned expected, received;
static uint32_t last_rx;
static int receiving;

static uint32_t encode(unsigned length)
{
    uintptr_t addr = MMIO(0x10400108u);
    if (MMIO(0x10400100u) != 0x12345678u || MMIO(0x10400120u) != 0x87654321u ||
        (addr & 3u) || addr < 0x10400000u || addr > 0x1040ffdcu)
        return 0x200u;
    const struct rom_aes *aes = (const struct rom_aes *)addr;
    if ((uintptr_t)aes->init != 0x10400531u ||
        (uintptr_t)aes->set_mode != 0x1040054fu ||
        (uintptr_t)aes->load_iv_sw != 0x1040066fu ||
        (uintptr_t)aes->operate != 0x10400693u ||
        !((uintptr_t)aes->load_key2 & 1u) ||
        (uintptr_t)aes->load_key2 < 0x10400000u || (uintptr_t)aes->load_key2 >= 0x10410000u)
        return 0x200u;
    _Alignas(4) uint8_t iv[16] = {0};
    _Alignas(4) uint8_t original[128], check[128];
    memcpy(original, page, length);
    memcpy(iv, (const void *)(uintptr_t)IV_ADDRESS, 12);
    uint32_t rc = aes->init();
    if (rc) return rc;
    aes->load_key2();
    aes->load_iv_sw(iv);
    rc = aes->set_mode(2);
    if (rc) return rc;
    for (unsigned off = 0; off < length; off += 16) {
        rc = aes->operate(page + off, page + off, 1);
        if (rc) return rc;
    }
    memcpy(check, page, length);
    rc = aes->init();
    if (rc) return rc;
    aes->load_key2();
    aes->load_iv_sw(iv);
    rc = aes->set_mode(3);
    if (rc) return rc;
    for (unsigned off = 0; off < length; off += 16) {
        rc = aes->operate(check + off, check + off, 1);
        if (rc) return rc;
    }
    if (memcmp(check, original, length) != 0) return 0x202u;
    return 0;
}

static int handle(char *cmd)
{
    if (strcmp(cmd, "encode 1") == 0) expected = 128;
    else if (strcmp(cmd, "encode 2") == 0) expected = 64;
    else {
        if (!usbcdc_common_command(cmd)) usbcdc_unknown(cmd);
        return 0;
    }
    received = 0;
    last_rx = millis();
    receiving = 1;
    usbcdc_put("ready ");
    usbcdc_put_u32(expected);
    usbcdc_put("\r\n");
    usbcdc_flush();
    return 1;
}

static void poll_payload(void)
{
    unsigned n = tud_cdc_read(page + received, expected - received);
    received += n;
    if (n) last_rx = millis();
    if (received == expected) {
        receiving = 0;
        uint32_t rc = encode(expected);
        if (rc) {
            usbcdc_put("error: AES 0x");
            usbcdc_put_hex32(rc);
            usbcdc_put("\r\n");
        } else {
            usbcdc_put("data ");
            usbcdc_put_u32(expected);
            usbcdc_put("\r\n");
            usbcdc_write(page, expected);
        }
        usbcdc_flush();
    } else if (millis() - last_rx >= 5000u || !tud_cdc_connected()) {
        receiving = 0;
        usbcdc_put("error: payload timeout or disconnect\r\n");
        usbcdc_flush();
    }
}

int main(void)
{
    usbcdc_start();
    for (;;) {
        tud_task();
        if (receiving) poll_payload();
        else usbcdc_poll_lines(handle);
        usbcdc_idle();
    }
}
