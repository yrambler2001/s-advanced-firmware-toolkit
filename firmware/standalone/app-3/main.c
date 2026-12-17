/* Encode firmware updates using the device's second hardware AES key. */
#include <stdbool.h>
#include <stdint.h>
#include <string.h>
#include "tusb.h"
#include "clock.h"
#include "usbcdc.h"

#define MAX_INPUT 65024u
#define BLOCK_SIZE 16u
#define CHUNK_SIZE 512u
#define ROM_AES_PTR (*(volatile uint32_t *)0x10400108u)
#define ROM_BASE 0x10400000u
#define ROM_END  0x10410000u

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

static _Alignas(4) uint8_t image[BLOCK_SIZE + MAX_INPUT];
#define payload (image + BLOCK_SIZE)
static uint32_t expected;

static const struct rom_aes *get_aes(void)
{
    uintptr_t addr = ROM_AES_PTR;
    if ((addr & 3u) || addr < ROM_BASE || addr > ROM_END - sizeof(struct rom_aes))
        return 0;
    const struct rom_aes *aes = (const struct rom_aes *)addr;
    const uintptr_t entries[] = { (uintptr_t)aes->init, (uintptr_t)aes->set_mode,
        (uintptr_t)aes->load_key2, (uintptr_t)aes->load_iv_sw,
        (uintptr_t)aes->load_iv_ic, (uintptr_t)aes->operate };
    for (unsigned i = 0; i < sizeof(entries) / sizeof(entries[0]); ++i)
        if (!(entries[i] & 1u) || entries[i] < ROM_BASE || entries[i] >= ROM_END)
            return 0;
    return aes;
}

static bool begin_aes(const struct rom_aes *aes, unsigned mode, bool zero_iv)
{
    _Alignas(4) uint8_t zero[BLOCK_SIZE] = {0};
    if (aes->init())
        return false;
    aes->load_key2();
    if (zero_iv)
        aes->load_iv_sw(zero);
    else if (mode == 2)
        aes->load_iv_ic();
    return aes->set_mode(mode) == 0;
}

/* Match fw_image_encrypt_and_mac: each chunk restarts with the IC IV. */
static bool encode_image(uint32_t input_length, uint32_t body_size)
{
    const struct rom_aes *aes = get_aes();
    _Alignas(4) uint8_t mac[BLOCK_SIZE] = {0};
    _Alignas(4) uint8_t subkey[BLOCK_SIZE] = {0};
    _Alignas(4) uint8_t header[BLOCK_SIZE] = {0};
    if (!aes)
        return false;
    memset(payload + input_length, 0xff, body_size - input_length);
    for (unsigned off = 0; off < body_size; off += CHUNK_SIZE) {
        if (!begin_aes(aes, 2, false))
            return false;
        for (unsigned i = 0; i < CHUNK_SIZE; i += BLOCK_SIZE)
            if (aes->operate(payload + off + i, payload + off + i, 1))
                return false;
    }
    if (!begin_aes(aes, 0, false) || aes->operate(subkey, subkey, 1))
        return false;
    unsigned carry = 0;
    for (unsigned i = 0; i < BLOCK_SIZE; ++i) {
        unsigned v = ((unsigned)subkey[i] << 1) | carry;
        subkey[i] = (uint8_t)v;
        carry = v >> 8;
    }
    if (carry)
        subkey[0] ^= 0x87u;
    for (unsigned off = 0; off < body_size; off += BLOCK_SIZE) {
        for (unsigned i = 0; i < BLOCK_SIZE; ++i)
            mac[i] ^= payload[off + i] ^ (off + BLOCK_SIZE == body_size ? subkey[i] : 0);
        if (aes->operate(mac, mac, 1))
            return false;
    }
    header[0] = 0x25;
    header[2] = (uint8_t)(body_size / CHUNK_SIZE);
    header[3] = (uint8_t)((body_size / CHUNK_SIZE) >> 8);
    memcpy(header + 4, mac, 8);
    if (!begin_aes(aes, 2, true) || aes->operate(image, header, 1))
        return false;
    return true;
}
static uint32_t received;
static uint32_t last_rx;
static int receiving;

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
        receiving = 1;
        usbcdc_put("ready ");
        usbcdc_put_u32(len);
        usbcdc_put("\r\n");
        usbcdc_flush();
        return 1;
    }
    if (!usbcdc_common_command(cmd))
        usbcdc_unknown(cmd);
    return 0;
bad_length:
    usbcdc_put("error: length must be 1..65024\r\n");
    usbcdc_flush();
    return 0;
}

static void poll_payload(void)
{
    uint32_t n = tud_cdc_read(payload + received, expected - received);
    received += n;
    if (n)
        last_rx = millis();

    if (received == expected) {
        receiving = 0;
        uint32_t padded = (expected + CHUNK_SIZE - 1u) & ~(CHUNK_SIZE - 1u);
        if (!encode_image(expected, padded)) {
            usbcdc_put("error: AES encoding failed\r\n");
            usbcdc_flush();
            return;
        }
        usbcdc_put("data ");
        usbcdc_put_u32(padded + BLOCK_SIZE);
        usbcdc_put("\r\n");
        usbcdc_write(image, padded + BLOCK_SIZE);
        usbcdc_flush();
    } else if (millis() - last_rx >= 5000 || !tud_cdc_connected()) {
        receiving = 0;
        usbcdc_put("error: payload timeout\r\n");
        usbcdc_flush();
    }
}

int main(void)
{
    usbcdc_start();
    for (;;) {
        tud_task();
        if (receiving)
            poll_payload();
        else
            usbcdc_poll_lines(handle);
        usbcdc_idle();
    }
}
