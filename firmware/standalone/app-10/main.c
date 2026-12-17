/* Enable the observed JTAG access bits in CREG5 when the app starts. */
#include <stdint.h>
#include <string.h>
#include "tusb.h"
#include "usbcdc.h"

#define CREG5 (*(volatile uint32_t *)(uintptr_t)0x40043118u)

static uint32_t before, requested, readback;

static void show_value(const char *label, uint32_t value)
{
    usbcdc_put(label);
    usbcdc_put(" 0x");
    usbcdc_put_hex32(value);
    usbcdc_put("\r\n");
}

static int handle(char *cmd)
{
    if (strcmp(cmd, "status") == 0) {
        show_value("before", before);
        show_value("requested", requested);
        show_value("readback", readback);
        show_value("current", CREG5);
    } else if (!usbcdc_common_command(cmd)) {
        usbcdc_unknown(cmd);
    }
    usbcdc_flush();
    return 0;
}

int main(void)
{
    before = CREG5;
    requested = (before & ~0x80u) | 0x260u;
    CREG5 = requested;
    __asm volatile("dsb\n\tisb" ::: "memory");
    readback = CREG5;
    usbcdc_start();
    for (;;) {
        tud_task();
        usbcdc_poll_lines(handle);
        usbcdc_idle();
    }
}
