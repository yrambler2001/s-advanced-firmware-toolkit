/*
 * Adapted from the reference bootloader's boot_main.c, update.c and crypto.c.
 * The preceding boot chain has left SPIFI in memory mode.
 */
#include <stdbool.h>
#include <stdint.h>
#include "boot_common.h"

#define CODE_WINDOW      (SPIFI_BASE + 0x30000u)
#define CODE_WINDOW_SIZE 0x60000u
#define FALLBACK_SIZE    0x20000u
#define CODE_MAGIC       0x45444F43u
#define SLOT_ALIGN       0x4000u
#define TRAILER_SIZE     64u
#define AES_BLOCK        16u
#define IMAGE_CHUNK      512u
#define IMAGE_LIMIT      0x1C000u  /* leaves 16 KB below the loader's stack top */
#define LOAD_BASE        0x10000000u

#define ROM_BASE         0x10400000u
#define ROM_END          0x10410000u
#define ROM_AES_PTR      0x10400108u

enum aes_mode { AES_ECB_ENCRYPT = 0, AES_CBC_DECRYPT = 3 };

/* LPCOpen AES table, indexed from the pointer at ROM_AES_PTR. */
struct rom_aes {
    uint32_t (*init)(void);
    uint32_t (*set_mode)(enum aes_mode);
    void (*load_key1)(void);
    void (*load_key2)(void);
    void (*load_key_rng)(void);
    void (*load_key_sw)(uint8_t *);
    void (*load_iv_sw)(uint8_t *);
    void (*load_iv_ic)(void);
    uint32_t (*operate)(uint8_t *out, uint8_t *in, uint32_t blocks);
};

typedef struct {
    _Alignas(4) uint8_t bytes[AES_BLOCK];
} aes_block;

static const struct rom_aes *get_aes(void)
{
    uintptr_t table = BC_REG(ROM_AES_PTR);
    if ((table & 3u) || table < ROM_BASE || table > ROM_END - sizeof(struct rom_aes))
        return 0;

    const struct rom_aes *aes = (const struct rom_aes *)table;
    const uintptr_t entries[] = {
        (uintptr_t)aes->init, (uintptr_t)aes->set_mode, (uintptr_t)aes->load_key1,
        (uintptr_t)aes->load_iv_sw, (uintptr_t)aes->load_iv_ic, (uintptr_t)aes->operate,
    };
    for (unsigned i = 0; i < sizeof(entries) / sizeof(entries[0]); ++i) {
        if (!(entries[i] & 1u) || entries[i] < ROM_BASE || entries[i] >= ROM_END)
            return 0;
    }
    return aes;
}

static bool aes_begin(const struct rom_aes *aes, enum aes_mode mode, bool zero_iv)
{
    aes_block iv = {0};

    if (aes->init() != 0)
        return false;
    aes->load_key1();
    if (zero_iv)
        aes->load_iv_sw(iv.bytes);
    else if (mode == AES_CBC_DECRYPT)
        aes->load_iv_ic();
    return aes->set_mode(mode) == 0;
}

static bool decrypt(const struct rom_aes *aes, uint8_t *data, unsigned length, bool zero_iv)
{
    if (!aes_begin(aes, AES_CBC_DECRYPT, zero_iv))
        return false;
    for (unsigned i = 0; i < length; i += AES_BLOCK) {
        if (aes->operate(data + i, data + i, 1) != 0)
            return false;
    }
    return true;
}

/* The source format MACs full ciphertext blocks, with a little-endian
 * doubling of E_K(0) for the final block. The header stores eight MAC bytes. */
static bool mac_matches(const struct rom_aes *aes, const uint8_t *data,
                        unsigned length, const uint8_t *expected)
{
    aes_block mac = {0}, subkey = {0};

    if (!aes_begin(aes, AES_ECB_ENCRYPT, false)
        || aes->operate(subkey.bytes, subkey.bytes, 1) != 0)
        return false;

    unsigned carry = 0;
    for (unsigned i = 0; i < AES_BLOCK; ++i) {
        unsigned doubled = (subkey.bytes[i] << 1) | carry;
        subkey.bytes[i] = doubled;
        carry = doubled >> 8;
    }
    if (carry)
        subkey.bytes[0] ^= 0x87u;

    for (unsigned offset = 0; offset < length; offset += AES_BLOCK) {
        for (unsigned i = 0; i < AES_BLOCK; ++i)
            mac.bytes[i] ^= data[offset + i];
        if (length - offset == AES_BLOCK) {
            for (unsigned i = 0; i < AES_BLOCK; ++i)
                mac.bytes[i] ^= subkey.bytes[i];
        }
        if (aes->operate(mac.bytes, mac.bytes, 1) != 0)
            return false;
    }
    for (unsigned i = 0; i < 8; ++i) {
        if (mac.bytes[i] != expected[i])
            return false;
    }
    return true;
}

/* Called with r0=slot, r1=MSP, r2=entry. No stack access after changing MSP. */
__attribute__((naked, noreturn, noinline))
static void enter_image(uint32_t slot, uint32_t sp, uint32_t entry)
{
    (void)slot; (void)sp; (void)entry;
    __asm volatile(
        "msr msp, r1    \n"
        "mvn lr, #0     \n"
        "cpsie i        \n"
        "bx r2          \n");
}

static bool odd_generation(unsigned generation)
{
    generation ^= generation >> 1;
    generation ^= generation >> 2;
    return (((generation & 0x1111u) * 0x1111u) >> 12) & 1u;
}

static void boot_window(const struct rom_aes *aes, uint32_t base, unsigned size)
{
    unsigned step;
    for (unsigned offset = 0; offset < size; offset += step) {
        const uint8_t *slot = (const uint8_t *)(base + offset);
        step = SLOT_ALIGN;
        const uint32_t *words = (const uint32_t *)slot;
        if ((words[0] & words[1] & words[2] & words[3]) == UINT32_MAX)
            continue;

        aes_block header;
        for (unsigned i = 0; i < AES_BLOCK; ++i)
            header.bytes[i] = slot[i];
        if (!decrypt(aes, header.bytes, AES_BLOCK, true))
            continue;

        unsigned chunks = header.bytes[2] | ((unsigned)header.bytes[3] << 8);
        unsigned length = chunks * IMAGE_CHUNK;
        unsigned total = AES_BLOCK + length;
        if (!chunks || total >= IMAGE_LIMIT)
            continue;

        unsigned span = (total | (SLOT_ALIGN - 1u)) + 1u;
        if (span > size - offset || total > span - TRAILER_SIZE)
            continue;
        const uint8_t *trailer = slot + span - TRAILER_SIZE;
        const uint32_t *trailer_words = (const uint32_t *)trailer;
        if (trailer_words[0] != CODE_MAGIC || trailer_words[1] != total)
            continue;

        step = span;
        unsigned generation = trailer[50] | ((unsigned)trailer[51] << 8);
        if (odd_generation(generation) || header.bytes[0] != 0x25u
            || !mac_matches(aes, slot + AES_BLOCK, length, header.bytes + 4))
            continue;

        uint8_t *image = (uint8_t *)LOAD_BASE;
        for (unsigned i = 0; i < length; ++i)
            image[i] = slot[AES_BLOCK + i];
        bool decrypted = true;
        for (unsigned i = 0; i < length; i += IMAGE_CHUNK) {
            if (!decrypt(aes, image + i, IMAGE_CHUNK, false)) {
                decrypted = false;
                break;
            }
        }
        if (!decrypted)
            continue;

        const uint32_t *vectors = (const uint32_t *)image;
        uint32_t sp = vectors[0], entry = vectors[1];
        if (!stack_ok(sp) || !(entry & 1u) || (entry & ~1u) - LOAD_BASE >= length)
            continue;

        BC_SCB_VTOR = LOAD_BASE;
        __asm volatile("dsb\n\tisb" ::: "memory");
        enter_image((uint32_t)slot, sp, entry);
    }
}

int app1_legacy_main(void)
{
    const struct rom_aes *aes = get_aes();
    if (aes) {
        __asm volatile("cpsid i" ::: "memory");
        boot_window(aes, CODE_WINDOW, CODE_WINDOW_SIZE);
        boot_window(aes, SPIFI_BASE, FALLBACK_SIZE);
    }
    for (;;)
        __asm volatile("wfi");
}
