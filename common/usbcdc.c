#include <stdint.h>
#include <string.h>
#include "tusb.h"
#include "device/dcd.h"
#include "chip.h"
#include "app_config.h"
#include "boot_common.h"
#include "clock.h"
#include "usbcdc.h"

#define LINE_MAX        128
#define USB0_USBCMD     (*(volatile uint32_t *)0x40006140u)   /* ChipIdea USBCMD */
#define USBCMD_RS       (1u << 0)
#define USBCMD_RST      (1u << 1)

extern const char __app_start[];       /* app.ld: where this image is linked */

void usbcdc_start(void)
{
    clock_init();       /* 96 MHz CPU, 480 MHz USB PLL, USB0 PHY on */
    systick_init();

    const tusb_rhport_init_t dev_init = {
        .role  = TUSB_ROLE_DEVICE,
        .speed = TUSB_SPEED_HIGH,
    };
    tusb_init(0, &dev_init);
}

void usbcdc_idle(void)
{
    /* With interrupts masked, an event that arrives after the check still
     * wakes WFI, so nothing is missed. */
    __asm volatile("cpsid i" ::: "memory");
    if (!tud_task_event_ready())
        __asm volatile("wfi");
    __asm volatile("cpsie i" ::: "memory");
}

void usbcdc_service_for(uint32_t ms)
{
    uint32_t t0 = millis();
    uint32_t spins = 0;
    while (millis() - t0 < ms) {
        tud_task();
        /* No WFI: an app entered from the AA02/app-10 handoff runs inside the
         * still-active camera SysTick exception, so its own SysTick_Handler
         * never runs and millis() stays frozen; WFI would then sleep until
         * the next USB event and the wait would never end (measured: BLAPP's
         * `boot` command hung here before cmd_boot could start the image).
         * A short busy pause keeps the loop finite. */
        for (volatile uint32_t d = 0; d < 1000u; ++d)
            ;
        if (++spins >= 3000u && millis() == t0)
            break;
    }
}

void usbcdc_stop(void)
{
    tud_disconnect();               /* pull-up off: the host sees a detach */
    usbcdc_service_for(50);
    tud_deinit(0);                  /* interrupts off, controller stopped  */
    USB0_USBCMD &= ~USBCMD_RS;
    USB0_USBCMD |= USBCMD_RST;      /* controller back to reset state      */
    while (USB0_USBCMD & USBCMD_RST)
        ;
}

/* ---- Output ----------------------------------------------------------- */

void usbcdc_write(const void *data, uint32_t len)
{
    const uint8_t *p = data;
    while (len) {
        /* TinyUSB truncates the count to 16 bits (65536 -> 0): hand it
         * pieces no bigger than its FIFO. */
        uint32_t n = len < CFG_TUD_CDC_TX_BUFSIZE ? len : CFG_TUD_CDC_TX_BUFSIZE;
        uint32_t w = tud_cdc_write(p, n);
        p += w;
        len -= w;
        if (len) {
            tud_cdc_write_flush();
            tud_task();
            if (!tud_cdc_connected())
                return;
        }
    }
}

void usbcdc_put(const char *s)
{
    usbcdc_write(s, (uint32_t)strlen(s));
}

void usbcdc_put_u32(uint32_t v)
{
    char buf[11];
    char *p = buf + sizeof buf;
    *--p = '\0';
    do {
        *--p = (char)('0' + v % 10u);
        v /= 10u;
    } while (v);
    usbcdc_put(p);
}

void usbcdc_put_hex32(uint32_t v)
{
    char buf[9];
    for (int i = 7; i >= 0; i--) {
        buf[i] = "0123456789abcdef"[v & 0xFu];
        v >>= 4;
    }
    buf[8] = '\0';
    usbcdc_put(buf);
}

void usbcdc_flush(void)
{
    tud_cdc_write_flush();
}

/* ---- Input ------------------------------------------------------------ */

void usbcdc_poll_lines(int (*handle)(char *line))
{
    static char line[LINE_MAX];
    static uint32_t len;
    static int overflow;

    while (tud_cdc_available()) {
        char c = (char)tud_cdc_read_char();
        if (c == '\r' || c == '\n') {
            int stop = 0;
            if (overflow) {
                usbcdc_put("error: line too long\r\n");
                usbcdc_flush();
            } else if (len) {
                line[len] = '\0';
                stop = handle(line);
            }
            len = 0;
            overflow = 0;
            if (stop)
                return;
        } else if (len < LINE_MAX - 1) {
            line[len++] = c;
        } else {
            overflow = 1;
        }
    }
}

/* ---- Common commands -------------------------------------------------- */

int usbcdc_common_command(const char *cmd)
{
    if (strcmp(cmd, "ping") == 0) {
        usbcdc_put("pong\r\n");
    } else if (strcmp(cmd, "version") == 0) {
        usbcdc_put(FW_NAME " " FW_VERSION ", running at 0x");
        usbcdc_put_hex32((uint32_t)__app_start);
        usbcdc_put("\r\n");
    } else if (strcmp(cmd, "uptime") == 0) {
        usbcdc_put_u32(millis());
        usbcdc_put(" ms\r\n");
    } else if (strcmp(cmd, "echo") == 0 || strncmp(cmd, "echo ", 5) == 0) {
        usbcdc_put(cmd[4] ? cmd + 5 : "");
        usbcdc_put("\r\n");
    } else if (strcmp(cmd, "reset") == 0) {
        usbcdc_put("ok: resetting\r\n");
        usbcdc_flush();
        usbcdc_service_for(50);
        chip_reset();               /* boot chain restarts in bootloader-app */
    } else {
        return 0;
    }
    usbcdc_flush();
    return 1;
}

void usbcdc_unknown(const char *cmd)
{
    usbcdc_put("error: unknown command '");
    usbcdc_put(cmd);
    usbcdc_put("', try help\r\n");
    usbcdc_flush();
}

/* ---- TinyUSB hooks ---------------------------------------------------- */

uint32_t tusb_time_millis_api(void)
{
    return millis();
}

void USB0_IRQHandler(void)
{
    tud_int_handler(0);
}

/* SET_ADDRESS fix, linked in place of TinyUSB's dcd_set_address() with
 * -Wl,--wrap=dcd_set_address (common/app.mk).
 *
 * TinyUSB's ChipIdea driver queues the status ZLP first and writes
 * DEVICEADDR (with ADRA, "apply after the next EP0 IN is ACKed") after it.
 * This code runs from SPIFI at 12 MHz, so the host can take the ZLP before
 * that write lands; the address then waits for an EP0 IN that never comes,
 * and the host's GET_DESCRIPTOR to the new address gets no answer
 * (macOS: "transaction error ... enumeration failed"). Seen on hardware.
 * The LPC43xx manual has DEVICEADDR written first, then the status IN. */
#define USB0_DEVICEADDR (*(volatile uint32_t *)(LPC_USB0_BASE + 0x154u))

void __wrap_dcd_set_address(uint8_t rhport, uint8_t dev_addr);
void __wrap_dcd_set_address(uint8_t rhport, uint8_t dev_addr)
{
    USB0_DEVICEADDR = ((uint32_t)dev_addr << 25) | (1u << 24);   /* USBADR, USBADRA */
    dcd_edpt_xfer(rhport, tu_edpt_addr(0, TUSB_DIR_IN), NULL, 0, false);
}
