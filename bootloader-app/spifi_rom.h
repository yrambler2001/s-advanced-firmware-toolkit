/*
 * LPC18xx/43xx boot ROM SPIFI driver interface, after NXP's spifi_rom_api.h.
 *
 * The boot ROM used this same driver to bring up the flash we boot from, so
 * if the board boots from SPIFI, the driver supports its flash chip.
 *
 * Written from memory of NXP's header, not checked against the ROM here:
 * flash.c checks the table and the results before it writes anything.
 */
#ifndef SPIFI_ROM_H_
#define SPIFI_ROM_H_

#include <stdint.h>

/* Driver state, filled in by spifi_init(). Only the leading fields are used
 * here; the ROM's struct is ~150 bytes, padded to 512 for margin. */
typedef struct {
    uint32_t base;          /* memory-mapped address (0x14000000) */
    uint32_t regbase;       /* SPIFI register block (0x40003000)  */
    uint32_t devSize;       /* flash size in bytes                */
    uint32_t memSize;       /* bytes visible in memory mode       */
    uint8_t  mfger;         /* JEDEC manufacturer ID              */
    uint8_t  devType;       /* JEDEC memory type                  */
    uint8_t  devID;         /* JEDEC capacity                     */
    uint8_t  busy;
} spifi_obj_head_t;

typedef union {
    spifi_obj_head_t h;
    uint32_t raw[128];
} spifi_obj_t;

/* Operands of program and erase. */
typedef struct {
    char    *dest;          /* memory-mapped address to program/erase */
    uint32_t length;
    char    *scratch;       /* NULL: don't preserve data around the range */
    int32_t  protect;
    uint32_t options;       /* S_* below */
} spifi_opers_t;

#define S_CALLER_ERASE   0x08u   /* caller already erased: don't erase   */
#define S_VERIFY_PROG    0x10u
#define S_VERIFY_ERASE   0x20u
#define S_FULLCLK        0x40u
#define S_RCVCLK         0x80u

typedef struct {
    int32_t (*spifi_init)(spifi_obj_t *obj, uint32_t csHigh, uint32_t options, uint32_t mhz);
    int32_t (*spifi_program)(spifi_obj_t *obj, char *source, spifi_opers_t *opers);
    int32_t (*spifi_erase)(spifi_obj_t *obj, spifi_opers_t *opers);
    void    (*cancel_mem_mode)(spifi_obj_t *obj);
    void    (*set_mem_mode)(spifi_obj_t *obj);
    /* more entries follow; not used here */
} spifi_rom_t;

/* Address in the ROM's driver table that holds the SPIFI table pointer. */
#define SPIFI_ROM_TABLE_PTR  0x10400118u

#endif
