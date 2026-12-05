/* Test probe "app": records what it sees at start-up, then sleeps. */
#include <stdint.h>

#define REG(a) (*(volatile uint32_t *)(a))

/* rodata lives in the probe's flash: reading it checks the address mapping. */
static const volatile uint32_t magic = 0xA990C0DEu;

void probe_reset(void)
{
    REG(0x10000000u) = magic;
    REG(0x10000004u) = REG(0xE000ED08u);   /* VTOR     */
    REG(0x10000008u) = REG(0x40043100u);   /* M4MEMMAP */
    for (;;)
        __asm volatile("wfi");
}

typedef void (*vec_t)(void);
extern uint32_t _estack;

__attribute__((section(".vectors"), used))
static const vec_t vectors[2] = { (vec_t)&_estack, probe_reset };
