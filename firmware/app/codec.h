#ifndef APP11_CODEC_H_
#define APP11_CODEC_H_

#include <stdbool.h>
#include <stdint.h>

extern uint8_t image[0x1c000];

bool encode_update(uint32_t length, uint32_t padded);
uint32_t encode_bootloader(uint32_t length, uint32_t padded);
uint32_t encode_firmware(uint32_t length, uint32_t padded);
uint32_t encode_settings(uint8_t *page, unsigned length);

int codec_command(const char *cmd);
void codec_cancel(void);
int codec_poll(void);

#endif
