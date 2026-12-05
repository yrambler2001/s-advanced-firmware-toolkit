/*
 * Writing 64 KB flash blocks while executing from the same flash.
 *
 * While the SPIFI controller erases or programs, it can't serve
 * memory-mapped reads, and that includes instruction fetches. So:
 *   - the work is done by the boot ROM's SPIFI driver (its code is in ROM);
 *   - it's called from functions placed in RAM (.ramfunc, copied with .data
 *     at start-up), which also put the flash back into memory mode before
 *     returning. They must not call anything in flash;
 *   - interrupts are off meanwhile (vector table and ISRs are in flash).
 *
 * bootloader-app's own block is the exception: after its erase there is
 * nothing in flash to return to, so that write ends in a reset from RAM.
 *
 * Which blocks may be written is main.c's decision ("unlock").
 */
#include <stddef.h>
#include "boot_common.h"
#include "flash.h"
#include "spifi_rom.h"

#define REG(a)              (*(volatile uint32_t *)(a))
#define SPIFI_CTRL          REG(0x40003000u)
#define SPIFI_IDATA         REG(0x4000300Cu)
#define SPIFI_MCMD          REG(0x40003018u)
#define SPIFI_STAT          REG(0x4000301Cu)
#define SPIFI_STAT_RESET    (1u << 4)
#define WWDT_MOD            REG(0x40080000u)
#define WWDT_TC             REG(0x40080004u)
#define WWDT_FEED           REG(0x40080008u)

#define SPIFI_MHZ   12u         /* clock.c runs SPIFI from the 12 MHz IRC */
#define BLOCK       FLASH_BLOCK
#define CHUNK       4096u       /* program in 4 KB pieces, as tested */

#define RAMFUNC     __attribute__((section(".ramfunc"), noinline, long_call))

static spifi_obj_t   obj;
static spifi_opers_t opers;

/* ---- RAM-resident part: no flash access until memory mode is back ------ */

RAMFUNC int32_t ram_spifi_init(const spifi_rom_t *rom, uint32_t ctrl,
                               uint32_t idata, uint32_t mcmd)
{
    int32_t rc = rom->spifi_init(&obj, 3, S_RCVCLK | S_FULLCLK, SPIFI_MHZ);
    if (rc == 0) {
        rom->set_mem_mode(&obj);
    } else {
        /* Init failed: restore the boot ROM's memory-mode set-up by hand. */
        SPIFI_STAT = SPIFI_STAT_RESET;
        while (SPIFI_STAT & SPIFI_STAT_RESET)
            ;
        SPIFI_CTRL  = ctrl;
        SPIFI_IDATA = idata;
        SPIFI_MCMD  = mcmd;
    }
    return rc;
}

/* source == NULL: erase, else program. Uses `opers`.
 *
 * Measured on hardware (W25Q32, SPIFI at 12 MHz): after a ROM erase or
 * program, the ROM's switch back to memory mode can leave the flash
 * answering reads with all ones. The ROM's own S_VERIFY_* read-back then
 * fails (or passes an erase by accident), and returning to flash code
 * executes 0xFFFF... (NOCP fault). The sequence that does work is
 * spifi_init() then set_mem_mode() -- what flashinfo does. So every
 * operation is bracketed by an init, and verification is done by the
 * caller (CRC of the slot) once memory mode is back. */
RAMFUNC int32_t ram_spifi_op(const spifi_rom_t *rom, char *source)
{
    int32_t rc = rom->spifi_init(&obj, 3, S_RCVCLK | S_FULLCLK, SPIFI_MHZ);
    if (rc == 0)
        rc = source ? rom->spifi_program(&obj, source, &opers)
                    : rom->spifi_erase(&obj, &opers);
    int32_t rc_init = rom->spifi_init(&obj, 3, S_RCVCLK | S_FULLCLK, SPIFI_MHZ);
    rom->set_mem_mode(&obj);
    return rc ? rc : rc_init;
}

RAMFUNC static int ram_all_ff(const uint8_t *p, uint32_t len)
{
    const uint32_t *w = (const uint32_t *)p;
    for (uint32_t i = 0; i < len / 4u; i++)
        if (w[i] != 0xFFFFFFFFu)
            return 0;
    return 1;
}

/* Erase the block at `addr` (0x14000000 window) and program `img` into it,
 * 4 KB at a time. Pieces that are all 0xFF are skipped: erased already. */
RAMFUNC static int32_t ram_write_block(const spifi_rom_t *rom, uint32_t addr,
                                       const uint8_t *img)
{
    /* The driver addresses the flash through its own window (obj.h.base). */
    char *dest = (char *)(obj.h.base + (addr - SPIFI_BASE));
    opers.dest    = dest;
    opers.length  = BLOCK;
    opers.scratch = NULL;
    opers.protect = 0;
    opers.options = 0;
    int32_t rc = ram_spifi_op(rom, NULL);
    for (uint32_t off = 0; rc == 0 && off < BLOCK; off += CHUNK) {
        if (ram_all_ff(img + off, CHUNK))
            continue;
        opers.dest    = dest + off;
        opers.length  = CHUNK;
        opers.options = S_CALLER_ERASE;
        rc = ram_spifi_op(rom, (char *)(img + off));
    }
    return rc;
}

/* bootloader-app's own block: write and verify (up to 3 tries), then a
 * watchdog reset (as chip_reset(), which is in flash). Never returns. */
RAMFUNC __attribute__((noreturn))
static void ram_rewrite_self(const spifi_rom_t *rom, const uint8_t *img, uint32_t crc)
{
    for (int i = 0; i < 3; i++)
        if (ram_write_block(rom, BLAPP_BASE, img) == 0
            && crc32((const void *)BLAPP_BASE, BLOCK) == crc)
            break;
    WWDT_MOD  = 3u;                 /* WDEN | WDRESET  */
    WWDT_TC   = 0xFFu;              /* shortest timeout */
    WWDT_FEED = 0xAAu;
    WWDT_FEED = 0x55u;
    for (;;)
        ;
}

RAMFUNC uint32_t crc32(const void *data, uint32_t len)
{
    const uint8_t *p = data;
    uint32_t c = 0xFFFFFFFFu;
    while (len--) {
        c ^= *p++;
        for (int k = 0; k < 8; k++)
            c = (c >> 1) ^ (0xEDB88320u & (0u - (c & 1u)));
    }
    return ~c;
}

/* ---- Flash-resident part ----------------------------------------------- */

static uint32_t irq_save_disable(void)
{
    uint32_t primask;
    __asm volatile("mrs %0, primask\n\tcpsid i" : "=r"(primask) :: "memory");
    return primask;
}

static void irq_restore(uint32_t primask)
{
    __asm volatile("msr primask, %0" :: "r"(primask) : "memory");
}

static int in_rom(uint32_t a)
{
    return a >= 0x10400000u && a < 0x10410000u;     /* 64 KB boot ROM */
}

/* The SPIFI driver table, if it looks like one: the table and its first
 * five entries must point into the boot ROM, the functions as Thumb code. */
static const spifi_rom_t *rom_table(void)
{
    uint32_t t = *(const volatile uint32_t *)SPIFI_ROM_TABLE_PTR;
    if (!in_rom(t))
        return NULL;
    const uint32_t *fn = (const uint32_t *)t;
    for (int i = 0; i < 5; i++)
        if (!(fn[i] & 1u) || !in_rom(fn[i] & ~1u))
            return NULL;
    return (const spifi_rom_t *)t;
}

int flash_block_valid(uint32_t addr)
{
    return addr % BLOCK == 0 && addr >= SPIFI_BASE && addr - SPIFI_BASE < SPIFI_SIZE;
}

static const char *init(const spifi_rom_t **romp, int32_t *rc)
{
    const spifi_rom_t *rom = rom_table();
    *rc = 0;
    if (!rom)
        return "boot ROM SPIFI driver table not found";

    uint32_t ctrl = SPIFI_CTRL, idata = SPIFI_IDATA, mcmd = SPIFI_MCMD;
    uint32_t pm = irq_save_disable();
    *rc = ram_spifi_init(rom, ctrl, idata, mcmd);
    irq_restore(pm);
    if (*rc)
        return "spifi_init failed";

    /* If these don't match, the ROM's struct layout isn't what spifi_rom.h
     * assumes: refuse rather than risk erasing the wrong place. The base is
     * the window the driver addresses the flash through: on hardware the
     * LPC4330 ROM reports the 0x80000000 alias, not 0x14000000. The size
     * must cover the whole layout (SPIFI_SIZE, layout.mk). */
    if ((obj.h.base != SPIFI_BASE && obj.h.base != SPIFI_ALIAS)
        || obj.h.devSize < SPIFI_SIZE || obj.h.devSize > 0x4000000u)
        return "ROM driver data doesn't look as expected, not writing";

    *romp = rom;
    return NULL;
}

const char *flash_probe(flash_info_t *info, int32_t *rc)
{
    const spifi_rom_t *rom;
    const char *err = init(&rom, rc);
    info->base     = obj.h.base;
    info->dev_size = obj.h.devSize;
    info->mem_size = obj.h.memSize;
    info->mfger    = obj.h.mfger;
    info->dev_type = obj.h.devType;
    info->dev_id   = obj.h.devID;
    return err;
}

const char *flash_write_block(uint32_t addr, const uint8_t *img, int32_t *rc)
{
    *rc = 0;
    if (!flash_block_valid(addr))
        return "not the start of a 64 KB block of the flash";
    if (addr == BLAPP_BASE)
        return "bootloader-app's own block: use flash_write_self_and_reset";

    const spifi_rom_t *rom;
    const char *err = init(&rom, rc);
    if (err)
        return err;

    uint32_t pm = irq_save_disable();
    *rc = ram_write_block(rom, addr, img);
    irq_restore(pm);
    if (*rc)
        return "erase/program failed";

    if (crc32((const void *)addr, BLOCK) != crc32(img, BLOCK))
        return "read-back verify failed";
    return NULL;
}

const char *flash_write_self_and_reset(const uint8_t *img, int32_t *rc)
{
    const spifi_rom_t *rom;
    const char *err = init(&rom, rc);
    if (err)
        return err;

    uint32_t crc = crc32(img, BLOCK);
    irq_save_disable();             /* for good: this ends in a reset */
    ram_rewrite_self(rom, img, crc);
}
