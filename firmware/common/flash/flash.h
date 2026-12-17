#ifndef FLASH_H_
#define FLASH_H_

#include <stdint.h>

typedef struct {
    uint32_t base, dev_size, mem_size;
    uint8_t  mfger, dev_type, dev_id;
} flash_info_t;

/* Is `addr` the start of a 64 KB block of the flash (0x14000000 window)? */
int flash_block_valid(uint32_t addr);

/* Run the boot ROM SPIFI driver's init and report what it found. Changes
 * nothing in flash. Returns NULL on success, else an error message; *rc gets
 * the ROM's return code. */
const char *flash_probe(flash_info_t *info, int32_t *rc);

/* Erase the 64 KB block at `addr` and program `img` (FLASH_BLOCK bytes, in
 * RAM) into it, then verify. Any block but the running image's own.
 * Same return convention. */
const char *flash_write_block(uint32_t addr, const uint8_t *img, int32_t *rc);

const char *flash_check_self_write(int32_t *rc);

/* Rewrite bootloader-app's own block (BLAPP_BASE) with `img`, then reset
 * the chip. Returns only if the flash driver can't be set up, with nothing
 * erased. Once the erase starts there is no code in flash to return to, so
 * erase, program, verify (up to 3 tries) and the reset all run from RAM. */
const char *flash_write_self_and_reset(const uint8_t *img, int32_t *rc);

/* CRC-32 (same as zlib.crc32). Runs from RAM, so it's quick even though the
 * code otherwise executes from slow SPIFI. */
uint32_t crc32(const void *data, uint32_t len);

#endif
