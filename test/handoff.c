/*
 * Test stand-in for bootloader-app's "boot" command, linked at BLAPP_BASE:
 * starts the app slot with the same start_image() code. (The USB and clock
 * shutdown before it needs real hardware, so it's left out.)
 */
#include <stdint.h>
#include "boot_common.h"

void handoff_reset(void)
{
    start_image(APP_SLOT_BASE, APP_SLOT_SIZE);
    for (;;)                                /* app slot not bootable */
        __asm volatile("wfi");
}

typedef void (*vec_t)(void);
extern uint32_t _estack;

__attribute__((section(".vectors"), used))
static const vec_t vectors[2] = { (vec_t)&_estack, handoff_reset };
