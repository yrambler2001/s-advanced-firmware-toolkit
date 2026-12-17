/*
 * Start-up code and vector table, shared by bootloader-app (BLAPP_BASE) and
 * apps at APP_SLOT_BASE and APP2_BASE; addresses in layout.mk.
 *
 * Reset_Handler sets SP and VTOR itself. Whoever started us (bootloader-main
 * or bootloader-app) already did both, but this way an app also starts
 * correctly from a plain jump, e.g. from a debugger.
 */
#include <stdint.h>

#define REG(a)      (*(volatile uint32_t *)(a))
#define SCB_VTOR    REG(0xE000ED08u)
#define SCB_CPACR   REG(0xE000ED88u)

typedef void (*vec_t)(void);

extern uint32_t _estack, _sidata, _sdata, _edata, _sbss, _ebss;
extern const vec_t vectors[];
int main(void);

__attribute__((naked, noreturn))
void Reset_Handler(void)
{
    __asm volatile(
        "ldr  r0, =_estack  \n"
        "mov  sp, r0        \n"
        "b    app_init      \n");
}

__attribute__((noreturn, used))
void app_init(void)
{
    SCB_VTOR = (uint32_t)vectors;       /* our interrupts/faults, not a loader's */

    SCB_CPACR |= 0xFu << 20;            /* FPU (CP10/CP11) full access   */
    __asm volatile("dsb\n\tisb" ::: "memory");

    for (uint32_t *s = &_sidata, *d = &_sdata; d < &_edata; )
        *d++ = *s++;                    /* .data: flash -> RAM            */
    for (uint32_t *d = &_sbss; d < &_ebss; )
        *d++ = 0;                       /* .bss: zero                     */

    main();
    for (;;)
        ;
}

void Default_Handler(void)
{
    for (;;)
        ;
}

/* Define any of these elsewhere to override the default. */
#define WEAK_DEFAULT __attribute__((weak, alias("Default_Handler")))
void NMI_Handler(void)          WEAK_DEFAULT;
void HardFault_Handler(void)    WEAK_DEFAULT;
void MemManage_Handler(void)    WEAK_DEFAULT;
void BusFault_Handler(void)     WEAK_DEFAULT;
void UsageFault_Handler(void)   WEAK_DEFAULT;
void SVC_Handler(void)          WEAK_DEFAULT;
void DebugMon_Handler(void)     WEAK_DEFAULT;
void PendSV_Handler(void)       WEAK_DEFAULT;
void SysTick_Handler(void)      WEAK_DEFAULT;

void DAC_IRQHandler(void)       WEAK_DEFAULT;
void M0APP_IRQHandler(void)     WEAK_DEFAULT;
void DMA_IRQHandler(void)       WEAK_DEFAULT;
void ETH_IRQHandler(void)       WEAK_DEFAULT;
void SDIO_IRQHandler(void)      WEAK_DEFAULT;
void LCD_IRQHandler(void)       WEAK_DEFAULT;
void USB0_IRQHandler(void)      WEAK_DEFAULT;
void USB1_IRQHandler(void)      WEAK_DEFAULT;
void SCT_IRQHandler(void)       WEAK_DEFAULT;
void RIT_IRQHandler(void)       WEAK_DEFAULT;
void TIMER0_IRQHandler(void)    WEAK_DEFAULT;
void TIMER1_IRQHandler(void)    WEAK_DEFAULT;
void TIMER2_IRQHandler(void)    WEAK_DEFAULT;
void TIMER3_IRQHandler(void)    WEAK_DEFAULT;
void MCPWM_IRQHandler(void)     WEAK_DEFAULT;
void ADC0_IRQHandler(void)      WEAK_DEFAULT;
void I2C0_IRQHandler(void)      WEAK_DEFAULT;
void I2C1_IRQHandler(void)      WEAK_DEFAULT;
void SPI_IRQHandler(void)       WEAK_DEFAULT;
void ADC1_IRQHandler(void)      WEAK_DEFAULT;
void SSP0_IRQHandler(void)      WEAK_DEFAULT;
void SSP1_IRQHandler(void)      WEAK_DEFAULT;
void UART0_IRQHandler(void)     WEAK_DEFAULT;
void UART1_IRQHandler(void)     WEAK_DEFAULT;
void UART2_IRQHandler(void)     WEAK_DEFAULT;
void UART3_IRQHandler(void)     WEAK_DEFAULT;
void I2S0_IRQHandler(void)      WEAK_DEFAULT;
void I2S1_IRQHandler(void)      WEAK_DEFAULT;
void SPIFI_IRQHandler(void)     WEAK_DEFAULT;
void SGPIO_IRQHandler(void)     WEAK_DEFAULT;
void PIN_INT0_IRQHandler(void)  WEAK_DEFAULT;
void PIN_INT1_IRQHandler(void)  WEAK_DEFAULT;
void PIN_INT2_IRQHandler(void)  WEAK_DEFAULT;
void PIN_INT3_IRQHandler(void)  WEAK_DEFAULT;
void PIN_INT4_IRQHandler(void)  WEAK_DEFAULT;
void PIN_INT5_IRQHandler(void)  WEAK_DEFAULT;
void PIN_INT6_IRQHandler(void)  WEAK_DEFAULT;
void PIN_INT7_IRQHandler(void)  WEAK_DEFAULT;
void GINT0_IRQHandler(void)     WEAK_DEFAULT;
void GINT1_IRQHandler(void)     WEAK_DEFAULT;
void EVRT_IRQHandler(void)      WEAK_DEFAULT;
void CAN1_IRQHandler(void)      WEAK_DEFAULT;
void ATIMER_IRQHandler(void)    WEAK_DEFAULT;
void RTC_IRQHandler(void)       WEAK_DEFAULT;
void WWDT_IRQHandler(void)      WEAK_DEFAULT;
void M0SUB_IRQHandler(void)     WEAK_DEFAULT;
void CAN0_IRQHandler(void)      WEAK_DEFAULT;
void QEI_IRQHandler(void)       WEAK_DEFAULT;

/* 16 core vectors + 53 LPC43xx M4 interrupts. Must sit at the very start of
 * the image: the loader reads SP/PC from its first two words. */
__attribute__((section(".vectors"), used))
const vec_t vectors[16 + 53] = {
    (vec_t)&_estack,
    Reset_Handler,
    NMI_Handler,
    HardFault_Handler,
    MemManage_Handler,
    BusFault_Handler,
    UsageFault_Handler,
    0, 0, 0, 0,
    SVC_Handler,
    DebugMon_Handler,
    0,
    PendSV_Handler,
    SysTick_Handler,
    /* IRQ  0 */ DAC_IRQHandler,      M0APP_IRQHandler,    DMA_IRQHandler,      Default_Handler,
    /* IRQ  4 */ Default_Handler,     ETH_IRQHandler,      SDIO_IRQHandler,     LCD_IRQHandler,
    /* IRQ  8 */ USB0_IRQHandler,     USB1_IRQHandler,     SCT_IRQHandler,      RIT_IRQHandler,
    /* IRQ 12 */ TIMER0_IRQHandler,   TIMER1_IRQHandler,   TIMER2_IRQHandler,   TIMER3_IRQHandler,
    /* IRQ 16 */ MCPWM_IRQHandler,    ADC0_IRQHandler,     I2C0_IRQHandler,     I2C1_IRQHandler,
    /* IRQ 20 */ SPI_IRQHandler,      ADC1_IRQHandler,     SSP0_IRQHandler,     SSP1_IRQHandler,
    /* IRQ 24 */ UART0_IRQHandler,    UART1_IRQHandler,    UART2_IRQHandler,    UART3_IRQHandler,
    /* IRQ 28 */ I2S0_IRQHandler,     I2S1_IRQHandler,     SPIFI_IRQHandler,    SGPIO_IRQHandler,
    /* IRQ 32 */ PIN_INT0_IRQHandler, PIN_INT1_IRQHandler, PIN_INT2_IRQHandler, PIN_INT3_IRQHandler,
    /* IRQ 36 */ PIN_INT4_IRQHandler, PIN_INT5_IRQHandler, PIN_INT6_IRQHandler, PIN_INT7_IRQHandler,
    /* IRQ 40 */ GINT0_IRQHandler,    GINT1_IRQHandler,    EVRT_IRQHandler,     CAN1_IRQHandler,
    /* IRQ 44 */ Default_Handler,     Default_Handler,     ATIMER_IRQHandler,   RTC_IRQHandler,
    /* IRQ 48 */ Default_Handler,     WWDT_IRQHandler,     M0SUB_IRQHandler,    CAN0_IRQHandler,
    /* IRQ 52 */ QEI_IRQHandler,
};
