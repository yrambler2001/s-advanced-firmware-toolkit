#ifndef FLASH_H_
#define FLASH_H_

#include <stdint.h>

typedef struct {
    uint32_t base, dev_size, mem_size;
    uint8_t  mfger, dev_type, dev_id;
} flash_info_t;

/* Run the boot ROM SPIFI driver's init and report what it found. Changes
 * nothing in flash. Returns NULL on success, else an error message; *rc gets
 * the ROM's return code. */
const char *flash_probe(flash_info_t *info, int32_t *rc);

/* Erase the 64 KB app slot (0x14300000) and program `img` (APP_SLOT_SIZE
 * bytes, in RAM) into it, then verify. Same return convention. */
const char *flash_write_app_slot(const uint8_t *img, int32_t *rc);

/* CRC-32 (same as zlib.crc32). Runs from RAM, so it's quick even though the
 * code otherwise executes from slow SPIFI. */
uint32_t crc32(const void *data, uint32_t len);

#endif
