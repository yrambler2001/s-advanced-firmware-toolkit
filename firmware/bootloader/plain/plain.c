/*
 * plain-loader: stage 1 for a camera board whose LPC43S30 was replaced by a
 * plain LPC4330 (no AES engine, no OTP keys). It is what the Read ZIP's
 * plain-lpc4330/ images hold in flash block 0 (host/shared/plain4330.ts).
 *
 * The boot ROM finds no image header in block 0 (word 0 is a stack pointer,
 * not 0x1A or 0x25) and runs this vector table in place from 0x14000000. The
 * loader is firmware/app/boot_firmware.c without the AES: it scans the
 * firmware window 0x14030000..0x1408FFFF in 16 KB steps for a plaintext slot
 *
 *   +0x00     header, 16 bytes:
 *               0x25 0x00, chunks (u16 LE), "PLN1",
 *               CRC-32 of the payload (u32 LE, zlib's), 0xFFFFFFFF
 *   +0x10     payload: the decrypted firmware, chunks * 512 bytes
 *   span-64   the 64-byte "CODE" trailer: "CODE", total = 16 + payload
 *             (u32 LE), the version metadata; the u16 at +50 has even parity
 *
 * where span is 16 + payload rounded up to 16 KB. It checks the header, the
 * trailer and the CRC, copies the payload to 0x10000000, sets VTOR and MSP
 * from it and enters its reset vector with r0 = the slot's address: the
 * hand-off the Seek bootloader gives. With no slot it waits in wfi.
 *
 * Clocks and SPIFI stay as the boot ROM leaves them (PLL1 288 MHz, M4 96 MHz,
 * SPIFI memory mode), which is all the Seek bootloader leaves too. Flash
 * 0x20..0x3FF stays erased: the firmware reads 0x14000218 as a key cell.
 */
#include <stdint.h>

#define WINDOW_BASE  0x14030000u
#define WINDOW_SIZE  0x60000u
#define SLOT_ALIGN   0x4000u
#define TRAILER_SIZE 64u
#define HEADER_SIZE  16u
#define CHUNK        512u
#define IMAGE_LIMIT  0x1C000u
#define LOAD_BASE    0x10000000u
#define CODE_MAGIC   0x45444F43u          /* "CODE" */
#define PLAIN_MARK   0x314E4C50u          /* "PLN1" */
#define SCB_VTOR     (*(volatile uint32_t *)0xE000ED08u)

static uint32_t crc32(const uint8_t *p, uint32_t n)
{
    uint32_t c = 0xFFFFFFFFu;
    while (n--) {
        c ^= *p++;
        for (int k = 0; k < 8; ++k)
            c = (c >> 1) ^ (0xEDB88320u & -(c & 1u));
    }
    return ~c;
}

static int odd_parity(uint32_t g)
{
    g ^= g >> 8;
    g ^= g >> 4;
    g ^= g >> 2;
    g ^= g >> 1;
    return g & 1u;
}

static int stack_ok(uint32_t sp)
{
    return !(sp & 3u) && ((sp > 0x10000000u && sp <= 0x10020000u) ||
                          (sp > 0x10080000u && sp <= 0x10092000u) ||
                          (sp > 0x20000000u && sp <= 0x20010000u));
}

/* r0 = slot (kept for the image), MSP = sp, LR = 0xFFFFFFFF, branch to entry. */
__attribute__((naked, noreturn, noinline))
static void enter_image(__attribute__((unused)) uint32_t slot, __attribute__((unused)) uint32_t sp,
                        __attribute__((unused)) uint32_t entry)
{
    __asm volatile("msr msp, r1\n mvn lr, #0\n bx r2\n");
}

__attribute__((noreturn)) void Reset_Handler(void)
{
    __asm volatile("cpsid i" ::: "memory");
    for (uint32_t off = 0; off < WINDOW_SIZE; off += SLOT_ALIGN) {
        const uint8_t *slot = (const uint8_t *)(WINDOW_BASE + off);
        const uint32_t *h = (const uint32_t *)slot;
        if (slot[0] != 0x25u || slot[1] != 0 || h[1] != PLAIN_MARK)
            continue;
        uint32_t chunks = slot[2] | ((uint32_t)slot[3] << 8);
        uint32_t length = chunks * CHUNK, total = HEADER_SIZE + length;
        if (!chunks || total >= IMAGE_LIMIT)
            continue;
        uint32_t span = (total | (SLOT_ALIGN - 1u)) + 1u;
        if (span > WINDOW_SIZE - off || total > span - TRAILER_SIZE)
            continue;
        const uint32_t *t = (const uint32_t *)(slot + span - TRAILER_SIZE);
        const uint8_t *tb = (const uint8_t *)t;
        if (t[0] != CODE_MAGIC || t[1] != total || odd_parity(tb[50] | (tb[51] << 8)))
            continue;
        if (crc32(slot + HEADER_SIZE, length) != h[2])
            continue;
        uint32_t *dst = (uint32_t *)LOAD_BASE;
        const uint32_t *src = (const uint32_t *)(slot + HEADER_SIZE);
        for (uint32_t i = 0; i < length / 4u; ++i)
            dst[i] = src[i];
        uint32_t sp = dst[0], entry = dst[1];
        if (!stack_ok(sp) || !(entry & 1u) || (entry & ~1u) - LOAD_BASE >= length)
            continue;
        SCB_VTOR = LOAD_BASE;
        __asm volatile("dsb\n isb" ::: "memory");
        enter_image((uint32_t)slot, sp, entry);
    }
    for (;;)
        __asm volatile("wfi");
}

static void Fault_Handler(void)
{
    for (;;)
        ;
}

typedef void (*vec_t)(void);

/* The stack is the top of the 72 KB SRAM at 0x10080000, clear of the copy to 0x10000000. */
__attribute__((section(".vectors"), used))
static const vec_t vectors[8] = {
    (vec_t)0x10092000u,
    (vec_t)Reset_Handler,
    Fault_Handler,      /* NMI        */
    Fault_Handler,      /* HardFault  */
    Fault_Handler,      /* MemManage  */
    Fault_Handler,      /* BusFault   */
    Fault_Handler,      /* UsageFault */
    0,                  /* checksum, filled in by tools/post.py */
};
