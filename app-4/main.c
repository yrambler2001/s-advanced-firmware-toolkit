#define BOOT_FLASH_BASE 0x143f0000u
#define BOOT_FLASH_AVAILABLE 0x10000u
#include <string.h>
#include "tusb.h"
#include "usbcdc.h"

#include <stdint.h>


#define MMIO(a) (*(volatile uint32_t *)(uintptr_t)(a))

#define WD_MOD MMIO(0x40080000u)
#define WD_TC  MMIO(0x40080004u)
#define WD_FEED MMIO(0x40080008u)
#define WD_TV  MMIO(0x4008000cu)
#define WD_WINDOW MMIO(0x40080018u)

enum dump_error { DUMP_OK = 0, DUMP_WATCHDOG_UNUSABLE = 4 };

static uint32_t watchdog_service(void)
{
    if ((WD_MOD & 1u) != 0u) {
        uint32_t window = WD_WINDOW & 0xffffffu;
        uint32_t tc = WD_TC & 0xffffffu;
        uint32_t tv = WD_TV & 0xffffffu;
        if (window == 0u || tv == 0u || tc < 0x100u)
            return DUMP_WATCHDOG_UNUSABLE;

        if (tv <= window && tv <= tc / 2u) {
            WD_FEED = 0xaau;
            WD_FEED = 0x55u;
        }
    }
    return DUMP_OK;
}

#define BOOT_MAX_IMAGE 0x20000u

enum boot_error {
    BOOT_ROM_MISMATCH = 0x200u,
    BOOT_KEY1_UNPROGRAMMED = 0x201u,
    BOOT_NOT_ENCRYPTED = 0x202u,
    BOOT_BAD_SIZE = 0x203u,
    BOOT_CMAC_FAILED = 0x204u

};

struct boot_state {
    uint32_t api;
    uint32_t length;
    uint32_t source;
    uint32_t sector[128];
};

#define BOOT_FLASH_WORD(address) MMIO(address)

static void boot_read_words(uint32_t *out, uint32_t address, uint32_t count)
{
    for (uint32_t i = 0; i < count; ++i)
        out[i] = BOOT_FLASH_WORD(address + 4u * i);
}

static uint32_t boot_api_init(struct boot_state *s)
{
    if (MMIO(0x10400100u) != 0x12345678u ||
        MMIO(0x10400120u) != 0x87654321u) return BOOT_ROM_MISMATCH;
    s->api = MMIO(0x10400108u);
    if ((s->api & 3u) || s->api < 0x10400000u || s->api > 0x1040ffdcu)
        return BOOT_ROM_MISMATCH;

    if (MMIO(s->api + 0x00u) != 0x10400531u ||
        MMIO(s->api + 0x04u) != 0x1040054fu ||
        MMIO(s->api + 0x08u) != 0x104005a1u ||
        MMIO(s->api + 0x18u) != 0x1040066fu ||
        MMIO(s->api + 0x1cu) != 0x10400637u ||
        MMIO(s->api + 0x20u) != 0x10400693u) return BOOT_ROM_MISMATCH;
    return ((uint32_t (*)(void))(uintptr_t)MMIO(s->api))();
}
static uint32_t boot_key1(struct boot_state *s)
{
    return ((uint32_t (*)(void))(uintptr_t)MMIO(s->api + 8u))();
}
static uint32_t boot_mode(struct boot_state *s, uint32_t mode)
{
    return ((uint32_t (*)(uint32_t))(uintptr_t)MMIO(s->api + 4u))(mode);
}

static uint32_t boot_iv_ic(struct boot_state *s)
{

    return ((uint32_t (*)(void))(uintptr_t)MMIO(s->api + 0x1cu))();
}
static uint32_t boot_operate(struct boot_state *s, uint32_t *out,
                             const uint32_t *in, uint32_t blocks)
{
    return ((uint32_t (*)(uint8_t *, const uint8_t *, uint32_t))
            (uintptr_t)MMIO(s->api + 0x20u))(
            (uint8_t *)out, (const uint8_t *)in, blocks);
}

#define BOOT_TRY(call) do { uint32_t boot_rc_ = (call); \
    if (boot_rc_ != 0u) return boot_rc_; } while (0)

static uint32_t boot_ecb(struct boot_state *s, uint32_t *out,
                         const uint32_t *in, uint32_t mode)
{
    BOOT_TRY(watchdog_service());
    BOOT_TRY(boot_mode(s, mode));
    return boot_operate(s, out, in, 1u);
}

static uint32_t boot_validate(struct boot_state *s)
{
    uint32_t raw[4], hdr[4], dummy[4], k1[4], chain[4], block[4];
    if ((BOOT_FLASH_BASE & 3u) || BOOT_FLASH_AVAILABLE < 16u ||
        BOOT_FLASH_AVAILABLE - 1u > UINT32_MAX - BOOT_FLASH_BASE)
        return BOOT_BAD_SIZE;
    BOOT_TRY(boot_api_init(s));

    if ((MMIO(0x40045030u) & 0x40000000u) == 0u)
        return BOOT_KEY1_UNPROGRAMMED;
    BOOT_TRY(boot_key1(s));
    s->source = BOOT_FLASH_BASE;
    boot_read_words(raw, BOOT_FLASH_BASE, 4u);
    if ((raw[0] & 0x3fu) == 0x1au) return BOOT_NOT_ENCRYPTED;
    BOOT_TRY(boot_ecb(s, hdr, raw, 1u));
    if ((hdr[0] & 0x3fu) != 0x25u) return BOOT_NOT_ENCRYPTED;
    s->length = (hdr[0] >> 16) * 512u;
    if (s->length == 0u || s->length > BOOT_MAX_IMAGE ||
        s->length > 0x20000u || s->length > BOOT_FLASH_AVAILABLE - 16u)
        return BOOT_BAD_SIZE;


    dummy[0] = hdr[0] & 0xffff3fffu;
    dummy[1] = 0x3456789au; dummy[2] = 0u; dummy[3] = hdr[3];
    BOOT_TRY(boot_ecb(s, dummy, dummy, 0u));
    for (uint32_t j = 0; j < 4u; ++j) block[j] = 0u;
    BOOT_TRY(boot_ecb(s, k1, block, 0u));
    uint32_t msb = k1[3] >> 31;
    for (uint32_t j = 3u; j != 0u; --j)
        k1[j] = (k1[j] << 1) | (k1[j - 1u] >> 31);
    k1[0] = (k1[0] << 1) ^ (msb ? 0x87u : 0u);
    for (uint32_t j = 0; j < 4u; ++j) chain[j] = 0u;
    uint32_t blocks = 1u + s->length / 16u;
    for (uint32_t i = 0; i < blocks; ++i) {
        if (i == 0u) {
            for (uint32_t j = 0; j < 4u; ++j) block[j] = dummy[j];
        } else boot_read_words(block, BOOT_FLASH_BASE + 16u * i, 4u);
        for (uint32_t j = 0; j < 4u; ++j)
            block[j] ^= chain[j] ^ (i + 1u == blocks ? k1[j] : 0u);
        BOOT_TRY(boot_ecb(s, chain, block, 0u));
    }

    if (((chain[2] ^ hdr[1]) | (chain[3] ^ hdr[2])) != 0u)
        return BOOT_CMAC_FAILED;
    return 0u;
}

static uint32_t boot_decrypt_sector(struct boot_state *s, uint32_t offset)
{
    if ((offset & 511u) || offset >= s->length) return BOOT_BAD_SIZE;
    BOOT_TRY(watchdog_service());
    boot_read_words(s->sector, s->source + 16u + offset, 128u);

    BOOT_TRY(boot_iv_ic(s));
    BOOT_TRY(boot_mode(s, 3u));
    return boot_operate(s, s->sector, s->sector, 32u);
}

#undef BOOT_TRY

static void send_image(void)
{
    struct boot_state boot;
    uint32_t error = boot_validate(&boot);
    if (!error)
        error = boot_decrypt_sector(&boot, 0);
    if (error) {
        usbcdc_put("error: image validation 0x");
        usbcdc_put_hex32(error);
        usbcdc_put("\r\n");
        usbcdc_flush();
        return;
    }

    usbcdc_put("data ");
    usbcdc_put_u32(boot.length);
    usbcdc_put("\r\n");
    for (uint32_t offset = 0; offset < boot.length; offset += 512u) {
        if (offset) {
            error = boot_decrypt_sector(&boot, offset);
            if (error || !tud_cdc_connected())
                break;
        }
        usbcdc_write(boot.sector, 512u);
    }
    usbcdc_flush();

}

static int handle(char *cmd)
{
    if (strcmp(cmd, "dump") == 0) {
        send_image();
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
        usbcdc_poll_lines(handle);
        usbcdc_idle();
    }
}
