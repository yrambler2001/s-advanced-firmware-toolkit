/* Create an LPC43S30 ROM boot image from a USB serial payload. */
#include <stdint.h>
#include <stdbool.h>
#include <string.h>
#include "tusb.h"
#include "clock.h"
#include "usbcdc.h"

#define MAX_INPUT 65024u
#define SECTOR 512u
#define MMIO(a) (*(volatile uint32_t *)(uintptr_t)(a))
#define TRY(x) do { uint32_t rc_ = (x); if (rc_) return rc_; } while (0)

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

static _Alignas(4) uint8_t image[16u + MAX_INPUT];
static uint32_t expected, received, last_rx;
static bool receiving;

static uint32_t ecb(const struct rom_aes *aes, uint32_t *out,
                    const uint32_t *in, unsigned mode)
{
    TRY(aes->set_mode(mode));
    return aes->operate((uint8_t *)out, (uint8_t *)(uintptr_t)in, 1);
}

static uint32_t encode(uint32_t length, uint32_t padded)
{
    uintptr_t addr = MMIO(0x10400108u);
    if (MMIO(0x10400100u) != 0x12345678u || MMIO(0x10400120u) != 0x87654321u ||
        (addr & 3u) || addr < 0x10400000u || addr > 0x1040ffdcu)
        return 0x200u;
    const struct rom_aes *aes = (const struct rom_aes *)addr;
    if ((uintptr_t)aes->init != 0x10400531u ||
        (uintptr_t)aes->set_mode != 0x1040054fu ||
        (uintptr_t)aes->load_key1 != 0x104005a1u ||
        (uintptr_t)aes->operate != 0x10400693u)
        return 0x200u;
    if (!(MMIO(0x40045030u) & 0x40000000u))
        return 0x201u;
    TRY(aes->init());
    aes->load_key1();
    memset(image + 16u + length, 0xff, padded - length);

    uint32_t seed[4] = {1, 0, 0, 0}, iv[4];
    TRY(ecb(aes, iv, seed, 1));
    for (uint32_t off = 0; off < padded; off += SECTOR) {
        uint32_t chain[4];
        memcpy(chain, iv, sizeof(chain));
        for (uint32_t i = 0; i < SECTOR; i += 16) {
            uint32_t *block = (uint32_t *)(void *)(image + 16u + off + i);
            for (unsigned j = 0; j < 4; ++j) block[j] ^= chain[j];
            TRY(ecb(aes, chain, block, 0));
            memcpy(block, chain, sizeof(chain));
        }
        tud_task();
    }

    uint32_t zero[4] = {0}, k1[4];
    TRY(ecb(aes, k1, zero, 0));
    uint32_t carry = k1[3] >> 31;
    for (unsigned i = 3; i; --i) k1[i] = (k1[i] << 1) | (k1[i-1] >> 31);
    k1[0] = (k1[0] << 1) ^ (carry ? 0x87u : 0u);

    for (uint32_t nonce = 0; nonce < 256; ++nonce) {
        uint32_t header[4] = {(padded / SECTOR) << 16 | 0x25u, 0x3456789au, 0, nonce};
        uint32_t chain[4], block[4];
        TRY(ecb(aes, chain, header, 0));
        TRY(ecb(aes, chain, chain, 0));
        for (uint32_t off = 0; off < padded; off += 16) {
            const uint32_t *cipher = (const uint32_t *)(const void *)(image + 16u + off);
            for (unsigned i = 0; i < 4; ++i)
                block[i] = cipher[i] ^ chain[i] ^ (off + 16u == padded ? k1[i] : 0u);
            TRY(ecb(aes, chain, block, 0));
        }
        header[1] = chain[2];
        header[2] = chain[3];
        TRY(ecb(aes, header, header, 0));
        if ((header[0] & 0x3fu) != 0x1au) {
            memcpy(image, header, 16);
            return 0;
        }
        tud_task();
    }
    return 0x241u;
}

static int handle(char *cmd)
{
    if (strncmp(cmd, "encode ", 7) == 0) {
        const char *p = cmd + 7;
        uint32_t len = 0;
        if (!*p) goto bad_length;
        for (; *p; ++p) {
            if (*p < '0' || *p > '9' || len > MAX_INPUT / 10u)
                goto bad_length;
            len = len * 10u + (uint32_t)(*p - '0');
            if (len > MAX_INPUT) goto bad_length;
        }
        if (!len) goto bad_length;
        expected = len;
        received = 0;
        last_rx = millis();
        receiving = true;
        usbcdc_put("ready ");
        usbcdc_put_u32(len);
        usbcdc_put("\r\n");
        usbcdc_flush();
        return 1;
    }
    if (!usbcdc_common_command(cmd)) usbcdc_unknown(cmd);
    return 0;
bad_length:
    usbcdc_put("error: length must be 1..65024\r\n");
    usbcdc_flush();
    return 0;
}

static void poll_payload(void)
{
    uint32_t n = tud_cdc_read(image + 16u + received, expected - received);
    received += n;
    if (n) last_rx = millis();
    if (received == expected) {
        receiving = false;
        uint32_t padded = (expected + 511u) & ~511u;
        uint32_t rc = encode(expected, padded);
        if (rc) {
            usbcdc_put("error: encoding 0x");
            usbcdc_put_hex32(rc);
            usbcdc_put("\r\n");
        } else {
            usbcdc_put("data ");
            usbcdc_put_u32(padded + 16u);
            usbcdc_put("\r\n");
            usbcdc_write(image, padded + 16u);
        }
        usbcdc_flush();
    } else if (millis() - last_rx >= 5000u || !tud_cdc_connected()) {
        receiving = false;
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
