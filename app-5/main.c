#define FW_FLASH_BYTES 0x90000u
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

static void image_zero_words(volatile uint32_t *out, uint32_t count)
{
    for (uint32_t i = 0; i < count; ++i) out[i] = 0u;
}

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

enum boot_error {
    BOOT_ROM_MISMATCH = 0x200u,
    BOOT_KEY1_UNPROGRAMMED = 0x201u,
    BOOT_BAD_SIZE = 0x203u,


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

#define FW_NO_VALID_SLOT 0x220u
#define FW_BAD_CONFIG    0x221u

static uint32_t fw_iv_zero(struct boot_state *s)
{
    uint32_t zero[4];
    image_zero_words(zero, 4u);
    return ((uint32_t (*)(const uint8_t *))(uintptr_t)
            MMIO(s->api + 0x18u))((const uint8_t *)zero);
}

static uint32_t fw_inside(uint32_t address, uint32_t bytes)
{
    return address >= 0x14000000u && bytes != 0u &&
           address - 0x14000000u < FW_FLASH_BYTES &&
           bytes <= FW_FLASH_BYTES - (address - 0x14000000u);
}

static uint32_t fw_header(struct boot_state *s, uint32_t *hdr,
                           const uint32_t *raw)
{
    BOOT_TRY(watchdog_service());
    BOOT_TRY(fw_iv_zero(s));
    BOOT_TRY(boot_mode(s, 3u));
    return boot_operate(s, hdr, raw, 1u);
}

static uint32_t fw_candidate(struct boot_state *s, uint32_t base, uint32_t *step)
{
    uint32_t raw[4], hdr[4], record[16];
    uint32_t extent, record_address, have_header = 0u;
    *step = 0x4000u;
    if ((base & 3u) || !fw_inside(base, 16u)) return FW_NO_VALID_SLOT;
    boot_read_words(raw, base, 4u);
    if ((raw[0] & raw[1] & raw[2] & raw[3]) == UINT32_MAX) {
        if (!fw_inside(base, 0x4000u)) return FW_NO_VALID_SLOT;
        record_address = base + 0x3fc0u;
    } else {
        BOOT_TRY(fw_header(s, hdr, raw));
        have_header = 1u;
        uint32_t full_size = (hdr[0] >> 16) * 512u + 16u;
        if (full_size >= 0x1c000u) return FW_NO_VALID_SLOT;
        extent = ((full_size >> 14) + 1u) << 14;
        if (!fw_inside(base, extent)) return FW_NO_VALID_SLOT;
        record_address = base + extent - 64u;
    }
    boot_read_words(record, record_address, 16u);
    if (have_header && record[1] != (hdr[0] >> 16) * 512u + 16u)
        return FW_NO_VALID_SLOT;
    if (record[0] != 0x45444f43u || record[1] > 0x1bfffu)
        return FW_NO_VALID_SLOT;
    *step = ((record[1] >> 14) + 1u) << 14;
    uint32_t parity = record[12] >> 16;
    parity ^= parity >> 8; parity ^= parity >> 4;
    parity ^= parity >> 2; parity ^= parity >> 1;
    if (parity & 1u) return FW_NO_VALID_SLOT;
    if (!have_header) BOOT_TRY(fw_header(s, hdr, raw));
    uint32_t length = (hdr[0] >> 16) * 512u;
    if ((hdr[0] & 0xffu) != 0x25u || length < 17u || length > 0x1bfffu ||
        !fw_inside(base, length + 16u)) return FW_NO_VALID_SLOT;


    uint32_t block[4], chain[4], k1[4];
    image_zero_words(block, 4u);
    image_zero_words(chain, 4u);
    BOOT_TRY(boot_ecb(s, k1, block, 0u));
    uint32_t carry = k1[3] >> 31;
    for (uint32_t j = 3u; j != 0u; --j)
        k1[j] = (k1[j] << 1) | (k1[j - 1u] >> 31);
    k1[0] = (k1[0] << 1) ^ (carry ? 0x87u : 0u);
    for (uint32_t offset = 0; offset < length; offset += 16u) {
        boot_read_words(block, base + 16u + offset, 4u);
        for (uint32_t j = 0; j < 4u; ++j)
            block[j] ^= chain[j] ^ (offset + 16u == length ? k1[j] : 0u);
        BOOT_TRY(boot_ecb(s, chain, block, 0u));
    }

    if (((chain[0] ^ hdr[1]) | (chain[1] ^ hdr[2])) != 0u)
        return FW_NO_VALID_SLOT;
    s->source = base;
    s->length = length;
    return 0u;
}

static uint32_t fw_scan(struct boot_state *s, uint32_t base, uint32_t span)
{

    for (uint32_t offset = 0u; offset < span;) {
        uint32_t step;
        BOOT_TRY(watchdog_service());
        uint32_t rc = fw_candidate(s, base + offset, &step);
        if (rc != FW_NO_VALID_SLOT) return rc;
        offset += step;
    }
    return FW_NO_VALID_SLOT;
}

static uint32_t fw_validate(struct boot_state *s)
{
    if (FW_FLASH_BYTES < 0x60000u || FW_FLASH_BYTES > 0x04000000u)
        return FW_BAD_CONFIG;
    BOOT_TRY(boot_api_init(s));
    if ((MMIO(0x40045030u) & 0x40000000u) == 0u)
        return BOOT_KEY1_UNPROGRAMMED;
    BOOT_TRY(boot_key1(s));
    uint32_t rc = fw_scan(s, 0x14030000u, 0x18000u);
    if (rc != FW_NO_VALID_SLOT) return rc;
    return fw_scan(s, 0x14000000u, 0x20000u);
}

static uint32_t boot_decrypt_sector(struct boot_state *s, uint32_t offset)
{
    if ((offset & 511u) || offset >= s->length) return BOOT_BAD_SIZE;
    BOOT_TRY(watchdog_service());
    boot_read_words(s->sector, s->source + 16u + offset, 128u);

    BOOT_TRY(boot_iv_ic(s));
    BOOT_TRY(boot_mode(s, 3u));

    for (uint32_t i = 0; i < 128u; i += 4u)
        BOOT_TRY(boot_operate(s, s->sector + i, s->sector + i, 1u));
    return 0u;
}

#undef BOOT_TRY

static void send_image(void)
{
    struct boot_state boot;
    uint32_t error = fw_validate(&boot);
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
