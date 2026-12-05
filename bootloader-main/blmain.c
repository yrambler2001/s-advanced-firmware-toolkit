/*
 * bootloader-main: stage 2, at 0x142E0000 (SPIFI flash offset 0x2E0000).
 *
 *   boot ROM -> bootloader-jmp (0x14000000) -> this (0x142E0000)
 *            -> bootloader-app (0x142F0000), always
 *
 * Stage 1 only branched here, so this sets up its own SP and VTOR first.
 * It then checks bootloader-app's vector table and starts it as if from
 * reset (start_image in boot_common.h). Clocks, pins and SPIFI are left as
 * the boot ROM set them.
 *
 * Unlike stage 1, this stage can be replaced later, so decision logic
 * belongs here (see blmain).
 */
#include <stdint.h>
#include "boot_common.h"

#ifndef SELF_OFFSET
#define SELF_OFFSET  0x002E0000u   /* where this stage sits (must match the link) */
#endif
#define SELF_BASE    (SPIFI_BASE + SELF_OFFSET)

/* 4 KB covers both the M4MEMMAP granularity and VTOR alignment. */
_Static_assert(((BLAPP_BASE | APP_SLOT_BASE) & 0xFFFu) == 0, "images must be 4 KB aligned");
_Static_assert(BLAPP_BASE >= SELF_BASE + 0x10000u, "bootloader-app overlaps bootloader-main");
_Static_assert(APP_SLOT_BASE >= BLAPP_BASE + BLAPP_SIZE, "app slot overlaps bootloader-app");

typedef void (*vec_t)(void);
extern uint32_t _estack;
extern const vec_t vectors[];

__attribute__((noreturn, used))
void blmain(void)
{
    BC_SCB_VTOR = (uint32_t)vectors;        /* our fault handlers, not stage 1's */
    __asm volatile("dsb\n\tisb" ::: "memory");

    start_image(BLAPP_BASE, BLAPP_SIZE);    /* returns only if not bootable */

    for (;;)                                /* nothing bootable: park */
        __asm volatile("wfi");
}

/* Entry from stage 1: SP is whatever stage 1 had, so set ours first. */
__attribute__((naked, noreturn))
void Reset_Handler(void)
{
    __asm volatile(
        "ldr  r0, =_estack   \n"
        "mov  sp, r0         \n"
        "b    blmain         \n");
}

static void Fault_Handler(void)
{
    for (;;)
        ;
}

/* Word 1 is what stage 1 reads (0x142E0004). */
__attribute__((section(".vectors"), used))
const vec_t vectors[16] = {
    (vec_t)&_estack,
    Reset_Handler,
    Fault_Handler,      /* NMI        */
    Fault_Handler,      /* HardFault  */
    Fault_Handler,      /* MemManage  */
    Fault_Handler,      /* BusFault   */
    Fault_Handler,      /* UsageFault */
    0, 0, 0, 0,
    Fault_Handler,      /* SVCall     */
    Fault_Handler,      /* DebugMon   */
    0,
    Fault_Handler,      /* PendSV     */
    Fault_Handler,      /* SysTick    */
};
