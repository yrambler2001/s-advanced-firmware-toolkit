/* Decode saved settings with the hardware AES key used by the firmware. */
#include <stdint.h>
#include <string.h>
#include "tusb.h"
#include "usbcdc.h"

#define MMIO(a) (*(volatile uint32_t *)(uintptr_t)(a))
#define SETTINGS_ADDRESS 0x141c0000u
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

static uint32_t decode(unsigned variant, uint8_t *page)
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
    unsigned length = variant == 1 ? 128u : 64u;
    _Alignas(4) uint8_t iv[16] = {0};
    memcpy(page, (const void *)(uintptr_t)SETTINGS_ADDRESS, length);
    memcpy(iv, (const void *)(uintptr_t)IV_ADDRESS, 12);
    uint32_t rc = aes->init();
    if (rc) return rc;
    aes->load_key2();
    aes->load_iv_sw(iv);
    rc = aes->set_mode(3);
    if (rc) return rc;
    for (unsigned off = 0; off < length; off += 16) {
        rc = aes->operate(page + off, page + off, 1);
        if (rc) return rc;
    }
    return 0;
}

static int handle(char *cmd)
{
    unsigned variant;
    if (strcmp(cmd, "dump 1") == 0) variant = 1;
    else if (strcmp(cmd, "dump 2") == 0) variant = 2;
    else {
        if (!usbcdc_common_command(cmd)) usbcdc_unknown(cmd);
        return 0;
    }
    _Alignas(4) uint8_t page[128];
    uint32_t rc = decode(variant, page);
    if (rc) {
        usbcdc_put("error: AES 0x");
        usbcdc_put_hex32(rc);
        usbcdc_put("\r\n");
    } else {
        unsigned length = variant == 1 ? 128u : 64u;
        usbcdc_put("data ");
        usbcdc_put_u32(length * 2u);
        usbcdc_put("\r\n");
        usbcdc_write(page, length);
        for (unsigned off = 0; off < length; off += 64) {
            page[off + 0x18] = variant == 1 ? 76 : 0;
            page[off + 0x19] = 0;
            page[off + 0x1a] = 0;
            page[off + 0x1b] = 0;
        }
        usbcdc_write(page, length);
    }
    usbcdc_flush();
    return 0;
}

int main(void)
{
    usbcdc_start();
    for (;;) {
        tud_task();
        usbcdc_poll_lines(handle);
        usbcdc_idle();
    }
}
