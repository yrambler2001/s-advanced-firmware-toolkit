/*
 * bootloader-jmp: stage 1 for the LPC4330. It jumps to bootloader-main's
 * reset handler, word 1 of the vector table at BLMAIN_BASE (layout.mk,
 * 0x14330000), and sets nothing up: stack pointer, VTOR etc. are the next
 * stage's job. It is meant to be written once and rarely touched again.
 *
 * The same code is built for each address that has a bl-<ADDR>.ld:
 *
 *   0x14000000  SPIFI flash block 0: the boot ROM starts it
 *   0x10000000  local SRAM: whatever copies it there starts it, with the
 *               SPIFI flash already readable (memory mode)
 *
 *   0x14000000 / 0x10000000  this
 *        |
 *        +--> *(BLMAIN_BASE + 4)  bootloader-main's reset handler
 */
#include <stdint.h>

#ifndef BLMAIN_BASE
#error "BLMAIN_BASE missing: build through the Makefile (layout.mk)"
#endif
#define TARGET_BASE     BLMAIN_BASE

typedef void (*vec_t)(void);

void Reset_Handler(void)
{
    /* Erased flash reads 0xFFFFFFFF: the branch faults into Fault_Handler. */
    (*(const vec_t *)(TARGET_BASE + 4u))();
}

static void Fault_Handler(void)
{
    for (;;)
        ;
}

extern uint32_t _estack;

/* Only what the boot ROM reads (SP, PC), the fault vectors in case the jump
 * goes wrong, and the checksum slot at 0x1C. */
__attribute__((section(".vectors"), used))
static const vec_t vectors[8] = {
    (vec_t)&_estack,    /* any valid RAM; the next stage sets its own SP */
    Reset_Handler,
    Fault_Handler,      /* NMI        */
    Fault_Handler,      /* HardFault  */
    Fault_Handler,      /* MemManage  */
    Fault_Handler,      /* BusFault   */
    Fault_Handler,      /* UsageFault */
    0,                  /* checksum, filled in by tools/post.py */
};
