/*
 * Writing 64 KB flash blocks while executing from the same flash.
 *
 * While the SPIFI controller erases or programs, it can't serve
 * memory-mapped reads, and that includes instruction fetches. So:
 *   - commands run from RAM (.ramfunc, copied with .data at start-up);
 *   - the boot ROM restores memory mode before returning to flash;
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
#define SPIFI_CMD           REG(0x40003004u)
#define SPIFI_ADDR          REG(0x40003008u)
#define SPIFI_IDATA         REG(0x4000300Cu)
#define SPIFI_DATA          REG(0x40003014u)
#define SPIFI_BYTE          (*(volatile uint8_t *)0x40003014u)
#define SPIFI_MCMD          REG(0x40003018u)
#define SPIFI_STAT          REG(0x4000301Cu)
#define SPIFI_STAT_MCINIT   (1u << 0)
#define SPIFI_STAT_CMD      (1u << 1)
#define SPIFI_STAT_RESET    (1u << 4)
#define OPCODE(code)        (((uint32_t)(code) << 24) | (1u << 21))
#define ADDR24(code)        (((uint32_t)(code) << 24) | (4u << 21))
#define DOUT                (1u << 15)
#define WWDT_MOD            REG(0x40080000u)
#define WWDT_TC             REG(0x40080004u)
#define WWDT_FEED           REG(0x40080008u)

#define SPIFI_MHZ   12u         /* clock.c runs SPIFI from the 12 MHz IRC */
#define BLOCK       FLASH_BLOCK
#define SECTOR      4096u
#define PAGE        256u
#define WIP         0x01u
#define WEL         0x02u
#define BP          0x1cu
#define MX_BP       0x3cu
#define FL_ERRORS   0x60u
#define MX_E_FAIL   0x40u
#define MX_P_FAIL   0x20u
#define MX_SUSPEND  0x0cu
#define MX_TB       0x08u
#define WB_CMP      0x40u
#define WB_SEC      0x40u
#define WB_TB       0x20u
#define WB_SUSPEND  0x80u
#define WB_WPS      0x04u
#define WB_SRL      0x01u
#define FL_FREEZE   0x01u

enum chip { WINBOND = 0xef4016, WINBOND_M = 0xef7016, MACRONIX = 0xc22016, INFINEON = 0x010215 };
enum result {
    OK, BAD_ID, SUSPENDED, FROZEN, LOCKED, NO_WEL, STATUS_ERROR, ERASE_ERROR,
    NOT_ERASED, PROGRAM_ERROR, RESTORE_ERROR, INIT_ERROR
};

struct protection {
    enum chip chip;
    uint8_t status, config;
    uint16_t relock;
    int restore_status;
};

#define RAMFUNC     __attribute__((section(".ramfunc"), noinline, long_call))

static spifi_obj_t   obj;

#ifndef FLASH_EXEC_BASE
#define FLASH_EXEC_BASE BLAPP_BASE
#endif

/* ---- RAM-resident part: no flash access until memory mode is back ------ */

RAMFUNC __attribute__((noreturn)) static void ram_reset(void)
{
    WWDT_MOD  = 3u;
    WWDT_TC   = 0xFFu;
    WWDT_FEED = 0xAAu;
    WWDT_FEED = 0x55u;
    for (;;)
        ;
}

RAMFUNC static void wait_controller(uint32_t mask, uint32_t expected)
{
    for (uint32_t remaining = 100000; remaining; --remaining)
        if ((SPIFI_STAT & mask) == expected)
            return;
    ram_reset();
}

RAMFUNC int32_t ram_spifi_init(const spifi_rom_t *rom, uint32_t ctrl,
                               uint32_t idata, uint32_t mcmd)
{
    int32_t rc = rom->spifi_init(&obj, 3, S_RCVCLK | S_FULLCLK, SPIFI_MHZ);
    if (rc == 0) {
        rom->set_mem_mode(&obj);
    } else {
        /* Init failed: restore the boot ROM's memory-mode set-up by hand. */
        SPIFI_STAT = SPIFI_STAT_RESET;
        wait_controller(SPIFI_STAT_RESET, 0);
        SPIFI_CTRL  = ctrl;
        SPIFI_IDATA = idata;
        SPIFI_MCMD  = mcmd;
    }
    wait_controller(SPIFI_STAT_MCINIT, SPIFI_STAT_MCINIT);
    return rc;
}

RAMFUNC static void command(uint32_t frame)
{
    SPIFI_CMD = frame;
    wait_controller(SPIFI_STAT_CMD, 0);
}

RAMFUNC static uint8_t read_byte(uint32_t frame)
{
    SPIFI_CMD = frame | 1u;
    uint8_t value = SPIFI_BYTE;
    wait_controller(SPIFI_STAT_CMD, 0);
    return value;
}

RAMFUNC static uint8_t wait_ready(void)
{
    for (uint32_t remaining = 2000000; remaining; --remaining) {
        uint8_t status = read_byte(OPCODE(0x05));
        if (!(status & WIP))
            return status;
    }
    ram_reset();
}

RAMFUNC static int write_enable(void)
{
    command(OPCODE(0x06));
    return (read_byte(OPCODE(0x05)) & (WIP | WEL)) == WEL;
}

RAMFUNC static uint8_t read_config(enum chip chip)
{
    return read_byte(chip == MACRONIX ? OPCODE(0x15) : OPCODE(0x35));
}

RAMFUNC static enum result write_status(const struct protection *saved, uint8_t status)
{
    if (saved->chip == WINBOND || saved->chip == WINBOND_M) {
        command(OPCODE(0x04));
        if (read_byte(OPCODE(0x05)) & WEL)
            return STATUS_ERROR;
        command(OPCODE(0x50));
    } else if (!write_enable()) {
        return NO_WEL;
    }
    SPIFI_CMD = OPCODE(0x01) | DOUT | (saved->chip == INFINEON ? 1u : 2u);
    SPIFI_BYTE = status;
    if (saved->chip != INFINEON)
        SPIFI_BYTE = saved->config;
    wait_controller(SPIFI_STAT_CMD, 0);
    uint8_t actual = wait_ready();
    if (read_config(saved->chip) != saved->config)
        return STATUS_ERROR;
    return (actual & ~WEL) == status ? OK : LOCKED;
}

RAMFUNC static enum result set_lock(uint32_t offset, int lock)
{
    if (!write_enable())
        return NO_WEL;
    SPIFI_ADDR = offset;
    command(lock ? ADDR24(0x36) : ADDR24(0x39));
    wait_ready();
    SPIFI_ADDR = offset;
    return (read_byte(ADDR24(0x3d)) & 1) == lock ? OK : LOCKED;
}

RAMFUNC static enum result unlock_individual(struct protection *saved, uint32_t offset)
{
    unsigned count = offset == 0 || offset == SPIFI_SIZE - BLOCK ? BLOCK / SECTOR : 1;
    for (unsigned index = 0; index < count; ++index) {
        uint32_t address = offset + index * SECTOR;
        SPIFI_ADDR = address;
        if (!(read_byte(ADDR24(0x3d)) & 1))
            continue;
        enum result result = set_lock(address, 0);
        if (result != OK)
            return result;
        saved->relock |= 1u << index;
    }
    return OK;
}

RAMFUNC static uint8_t target_status(const struct protection *saved, uint32_t offset)
{
    uint8_t status = saved->status;
    if (saved->chip == INFINEON)
        return status & ~BP;

    int macronix = saved->chip == MACRONIX;
    unsigned mask = macronix ? MX_BP : BP;
    unsigned level = (status & mask) >> 2;
    unsigned blocks = level ? 1u << (level - 1) : 0;
    int bottom = macronix ? (saved->config & MX_TB) : (status & WB_TB);
    unsigned distance = (bottom ? offset : SPIFI_SIZE - BLOCK - offset) / BLOCK;
    int partial = !macronix && (status & WB_SEC) && level && level < 7;
    if (!macronix && (saved->config & WB_CMP))
        return partial || distance >= blocks ? status | BP : status;
    return distance < (partial ? 1u : blocks) ? status & ~mask : status;
}

RAMFUNC static enum result prepare(struct protection *saved, uint32_t offset)
{
    SPIFI_CMD = OPCODE(0x9f) | 4u;
    uint32_t id = (uint32_t)SPIFI_BYTE << 16;
    id |= (uint32_t)SPIFI_BYTE << 8;
    id |= SPIFI_BYTE;
    uint8_t extension = SPIFI_BYTE;
    wait_controller(SPIFI_STAT_CMD, 0);
    uint32_t rom_id = (obj.h.mfger << 16) | (obj.h.devType << 8) | obj.h.devID;
    if (id != rom_id || obj.h.devSize != SPIFI_SIZE || SPIFI_SIZE != 0x400000u ||
        (id != WINBOND && id != WINBOND_M && id != MACRONIX &&
         !(id == INFINEON && extension == 0x4d)))
        return BAD_ID;

    saved->chip = id;
    uint8_t status = wait_ready();
    if (id == INFINEON && (status & FL_ERRORS)) {
        command(OPCODE(0x30));
        status = wait_ready();
        if (status & FL_ERRORS)
            return STATUS_ERROR;
    }
    saved->status = status & ~WEL;
    saved->config = read_config(id);
    if (saved->config == 0xff || read_config(id) != saved->config || wait_ready() != status)
        return STATUS_ERROR;
    uint8_t target = target_status(saved, offset);
    if (id == INFINEON) {
        if ((status & BP) && (saved->config & FL_FREEZE))
            return FROZEN;
    } else if (id == MACRONIX) {
        if (read_byte(OPCODE(0x2b)) & MX_SUSPEND)
            return SUSPENDED;
    } else {
        if (saved->config & WB_SUSPEND)
            return SUSPENDED;
        uint8_t sr3 = read_byte(OPCODE(0x15));
        if (sr3 == 0xff || read_byte(OPCODE(0x15)) != sr3)
            return STATUS_ERROR;
        if (sr3 & WB_WPS)
            return unlock_individual(saved, offset);
        if (target != saved->status && (saved->config & WB_SRL))
            return LOCKED;
    }
    if (target == saved->status)
        return OK;
    saved->restore_status = 1;
    return write_status(saved, target);
}

RAMFUNC static enum result restore(const struct protection *saved, uint32_t offset)
{
    enum result result = OK;
    uint8_t status = wait_ready();
    if (saved->chip == INFINEON && (status & FL_ERRORS)) {
        command(OPCODE(0x30));
        status = wait_ready();
    }
    if (saved->restore_status && ((status & ~WEL) != saved->status ||
        read_config(saved->chip) != saved->config) &&
        write_status(saved, saved->status) != OK)
        result = RESTORE_ERROR;
    for (unsigned index = 0; index < BLOCK / SECTOR; ++index)
        if ((saved->relock & (1u << index)) && set_lock(offset + index * SECTOR, 1) != OK)
            result = RESTORE_ERROR;
    command(OPCODE(0x04));
    if (read_byte(OPCODE(0x05)) & WEL)
        result = RESTORE_ERROR;
    return result;
}

RAMFUNC static int operation_failed(enum chip chip, uint8_t mx_flag)
{
    uint8_t status = wait_ready();
    if (status & WEL)
        return 1;
    if (chip == INFINEON)
        return status & FL_ERRORS;
    if (chip == MACRONIX)
        return read_byte(OPCODE(0x2b)) & mx_flag;
    return 0;
}

RAMFUNC static int erased(uint32_t offset)
{
    for (uint32_t part = 0; part < BLOCK; part += SECTOR) {
        SPIFI_ADDR = offset + part;
        SPIFI_CMD = ADDR24(0x03) | SECTOR;
        uint32_t bits = 0xffffffffu;
        for (unsigned word = 0; word < SECTOR / 4u; ++word)
            bits &= SPIFI_DATA;
        wait_controller(SPIFI_STAT_CMD, 0);
        if (bits != 0xffffffffu)
            return 0;
    }
    return 1;
}

RAMFUNC static int ram_all_ff(const uint8_t *p, uint32_t len)
{
    const uint32_t *w = (const uint32_t *)p;
    for (uint32_t i = 0; i < len / 4u; i++)
        if (w[i] != 0xFFFFFFFFu)
            return 0;
    return 1;
}

RAMFUNC static enum result program_block(enum chip chip, uint32_t offset, const uint8_t *img)
{
    SPIFI_ADDR = offset;
    command(ADDR24(0xd8));
    if (operation_failed(chip, MX_E_FAIL))
        return ERASE_ERROR;
    if (!erased(offset))
        return NOT_ERASED;
    for (uint32_t part = 0; part < BLOCK; part += PAGE) {
        if (ram_all_ff(img + part, PAGE))
            continue;
        if (!write_enable())
            return NO_WEL;
        SPIFI_ADDR = offset + part;
        SPIFI_CMD = ADDR24(0x02) | DOUT | PAGE;
        const uint32_t *words = (const uint32_t *)(img + part);
        for (unsigned word = 0; word < PAGE / 4u; ++word)
            SPIFI_DATA = words[word];
        wait_controller(SPIFI_STAT_CMD, 0);
        if (operation_failed(chip, MX_P_FAIL))
            return PROGRAM_ERROR;
    }
    return OK;
}

RAMFUNC static enum result ram_write_block(const spifi_rom_t *rom, uint32_t addr,
                                           const uint8_t *img, int32_t *rc)
{
    uint32_t ctrl = SPIFI_CTRL, idata = SPIFI_IDATA, mcmd = SPIFI_MCMD;
    uint32_t offset = addr - SPIFI_BASE;
    struct protection saved = {0};
    enum result result = INIT_ERROR;
    *rc = rom->spifi_init(&obj, 3, S_RCVCLK | S_FULLCLK, SPIFI_MHZ);
    if (!*rc) {
        SPIFI_STAT = SPIFI_STAT_RESET;
        wait_controller(SPIFI_STAT_RESET | SPIFI_STAT_CMD | SPIFI_STAT_MCINIT, 0);
        result = prepare(&saved, offset);
        if (result == OK && !write_enable())
            result = NO_WEL;
        if (result == OK && img)
            result = program_block(saved.chip, offset, img);
        if (saved.chip && restore(&saved, offset) != OK)
            result = RESTORE_ERROR;
    }
    int32_t init_rc = ram_spifi_init(rom, ctrl, idata, mcmd);
    if (init_rc) {
        *rc = init_rc;
        return INIT_ERROR;
    }
    return result;
}

#if FLASH_EXEC_BASE == BLAPP_BASE
/* bootloader-app's own block: write and verify (up to 3 tries), then a
 * watchdog reset (as chip_reset(), which is in flash). Never returns. */
RAMFUNC __attribute__((noreturn))
static void ram_rewrite_self(const spifi_rom_t *rom, const uint8_t *img, uint32_t crc)
{
    int32_t rc;
    for (unsigned attempt = 0; attempt < 3; ++attempt) {
        enum result result = ram_write_block(rom, BLAPP_BASE, img, &rc);
        if (result == INIT_ERROR || crc32((const void *)BLAPP_BASE, BLOCK) == crc ||
            result == RESTORE_ERROR)
            break;
    }
    ram_reset();
}

#endif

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

static const char *write_checked(uint32_t addr, const uint8_t *img, int32_t *rc)
{
    const spifi_rom_t *rom;
    const char *err = init(&rom, rc);
    if (err)
        return err;
    uint32_t primask = irq_save_disable();
    enum result result = ram_write_block(rom, addr, img, rc);
    irq_restore(primask);
    switch (result) {
    case OK:            return NULL;
    case BAD_ID:        return "unsupported or mismatched flash JEDEC ID/size";
    case SUSPENDED:     return "flash operation suspended";
    case FROZEN:        return "flash protection frozen; power cycle required";
    case LOCKED:        return "flash write protected; check WP# and register locks";
    case NO_WEL:        return "flash write enable failed";
    case STATUS_ERROR:  return "flash status/configuration check failed";
    case ERASE_ERROR:   return "flash erase failed";
    case NOT_ERASED:    return "flash erase verify failed";
    case PROGRAM_ERROR: return "flash page program failed";
    case RESTORE_ERROR: return "flash protection restore failed; check device";
    case INIT_ERROR:    return "spifi_init failed";
    }
    return "flash write failed";
}

const char *flash_write_block(uint32_t addr, const uint8_t *img, int32_t *rc)
{
    *rc = 0;
    if (!flash_block_valid(addr))
        return "not the start of a 64 KB block of the flash";
    if (addr == FLASH_EXEC_BASE)
        return FLASH_EXEC_BASE == BLAPP_BASE
            ? "bootloader-app's own block: use flash_write_self_and_reset"
            : "cannot erase the running image";

    const char *err = write_checked(addr, img, rc);
    if (err)
        return err;

    if (crc32((const void *)addr, BLOCK) != crc32(img, BLOCK))
        return "read-back verify failed";
    return NULL;
}

#if FLASH_EXEC_BASE == BLAPP_BASE
const char *flash_check_self_write(int32_t *rc)
{
    return write_checked(BLAPP_BASE, NULL, rc);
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
#endif
