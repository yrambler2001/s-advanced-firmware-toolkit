/*
 * Writing the app slot (0x14300000) while executing from the same flash.
 *
 * While the SPIFI controller erases or programs, it can't serve
 * memory-mapped reads, and that includes instruction fetches. So:
 *   - the work is done by the boot ROM's SPIFI driver (its code is in ROM);
 *   - it's called from small functions placed in RAM (.ramfunc, copied with
 *     .data at start-up), which also put the flash back into memory mode
 *     before returning;
 *   - interrupts are off during each call (vector table and ISRs are in
 *     flash).
 *
 * Only APP_SLOT_BASE..+APP_SLOT_SIZE is ever erased or programmed.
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

#define SPIFI_MHZ   12u         /* clock.c runs SPIFI from the 12 MHz IRC */
#define CHUNK       4096u       /* program in pieces; USB runs in between */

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
     * LPC4330 ROM reports the 0x80000000 alias, not 0x14000000. */
    uint32_t need = APP_SLOT_BASE + APP_SLOT_SIZE - SPIFI_BASE;
    if ((obj.h.base != SPIFI_BASE && obj.h.base != SPIFI_ALIAS)
        || obj.h.devSize < need || obj.h.devSize > 0x4000000u)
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

/* `addr` is a 0x14000000-window address; the driver wants it in its own
 * window (obj.h.base). */
static int32_t op(const spifi_rom_t *rom, uint32_t addr, uint32_t len,
                  const uint8_t *source, uint32_t options)
{
    opers.dest    = (char *)(obj.h.base + (addr - SPIFI_BASE));
    opers.length  = len;
    opers.scratch = NULL;
    opers.protect = 0;
    opers.options = options;

    uint32_t pm = irq_save_disable();
    int32_t rc = ram_spifi_op(rom, (char *)source);
    irq_restore(pm);
    return rc;
}

const char *flash_write_app_slot(const uint8_t *img, int32_t *rc)
{
    const spifi_rom_t *rom;
    const char *err = init(&rom, rc);
    if (err)
        return err;

    *rc = op(rom, APP_SLOT_BASE, APP_SLOT_SIZE, NULL, 0);
    if (*rc)
        return "erase failed";

    for (uint32_t off = 0; off < APP_SLOT_SIZE; off += CHUNK) {
        *rc = op(rom, APP_SLOT_BASE + off, CHUNK, img + off, S_CALLER_ERASE);
        if (*rc)
            return "program failed";
    }

    if (crc32((const void *)APP_SLOT_BASE, APP_SLOT_SIZE) != crc32(img, APP_SLOT_SIZE))
        return "read-back verify failed";
    return NULL;
}
