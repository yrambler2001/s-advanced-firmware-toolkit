/* Enable the observed JTAG access bits in CREG5 when the app starts. */
#include <stdint.h>
#include <string.h>
#include "tusb.h"
#include "usb_command.h"
#include "clock.h"
#include "boot_common.h"
#include "slots.h"

#define CREG5 (*(volatile uint32_t *)(uintptr_t)0x40043118u)

static uint32_t before, requested, readback;
_Alignas(4) uint8_t image[65040];

int app1_legacy_main(void);
int app3_handle(char *cmd);
void app4_dump(uint32_t source);
int app5_handle(char *cmd);
int app6_handle(char *cmd);
int app7_handle(char *cmd);
int app8_handle(char *cmd);
int app9_handle(char *cmd);
extern int app3_receiving, app6_receiving, app7_receiving, app9_receiving;
void app3_poll_payload(void);
void app6_poll_payload(void);
void app7_poll_payload(void);
void app9_poll_payload(void);

__attribute__((naked, noreturn))
static void boot_firmware(void)
{
    __asm volatile("ldr r0, =0x10092000\n"
                   "msr msp, r0\n"
                   "b app1_legacy_main\n");
}

static void show_value(const char *label, uint32_t value)
{
    usb_put(label);
    usb_put(" 0x");
    usb_put_hex32(value);
    usb_put("\r\n");
}

static int handle(char *cmd)
{
    int result = slot_command(cmd);
    if (result >= 0) return result;
    if (strcmp(cmd, "boot-firmware") == 0) {
        usb_put("ok: booting firmware\r\n");
        usb_flush();
        usb_service_for(50);
        usb_stop();
        __asm volatile("cpsid i" ::: "memory");
        BC_SYST_CSR = 0;
        for (unsigned index = 0; index < 8; ++index) {
            BC_NVIC_ICER(index) = 0xffffffffu;
            BC_NVIC_ICPR(index) = 0xffffffffu;
        }
        BC_SCB_ICSR = (1u << 25) | (1u << 27);
        clock_deinit();
        boot_firmware();
    } else if (strcmp(cmd, "help") == 0) {
        usb_put("commands: ping, version, uptime, echo <text>, reset, help, "
                   "boot-firmware, dump-bootloader, dump-main-bootloader, dump-firmware, "
                   "encode-update <length>, encode-bootloader <length>, "
                   "encode-firmware <length>, dump-settings <1|2>, "
                   "encode-settings <1|2>, jtag-status, flash-map, read <addr>, "
                   "crc <addr>, write <len> <crc32>, program <addr> <crc32>, unlock\r\n");
    } else if (strcmp(cmd, "jtag-status") == 0 || strcmp(cmd, "status") == 0) {
        show_value("before", before);
        show_value("requested", requested);
        show_value("readback", readback);
        show_value("current", CREG5);
    } else if (strncmp(cmd, "encode-update ", 14) == 0) {
        return app3_handle(cmd);
    } else if (strcmp(cmd, "dump-bootloader") == 0) {
        app4_dump(SPIFI_BASE + SPIFI_SIZE - FLASH_BLOCK);
    } else if (strcmp(cmd, "dump-main-bootloader") == 0) {
        app4_dump(SPIFI_BASE);
    } else if (strcmp(cmd, "dump-firmware") == 0) {
        return app5_handle(cmd);
    } else if (strncmp(cmd, "encode-bootloader ", 18) == 0) {
        return app6_handle(cmd);
    } else if (strncmp(cmd, "encode-firmware ", 16) == 0) {
        return app7_handle(cmd);
    } else if (strcmp(cmd, "dump-settings 1") == 0 || strcmp(cmd, "dump-settings 2") == 0) {
        return app8_handle(cmd);
    } else if (strcmp(cmd, "encode-settings 1") == 0 || strcmp(cmd, "encode-settings 2") == 0) {
        return app9_handle(cmd);
    } else if (!usb_common_command(cmd)) {
        usb_unknown(cmd);
    }
    usb_flush();
    return 0;
}

void usb_cancel_command(void)
{
    app3_receiving = app6_receiving = app7_receiving = app9_receiving = 0;
    slot_cancel();
}

int main(void)
{
    before = CREG5;
    requested = (before & ~0x80u) | 0x260u;
    CREG5 = requested;
    __asm volatile("dsb\n\tisb" ::: "memory");
    readback = CREG5;
    usb_start();
    for (;;) {
        tud_task();
        if (app3_receiving) app3_poll_payload();
        else if (app6_receiving) app6_poll_payload();
        else if (app7_receiving) app7_poll_payload();
        else if (app9_receiving) app9_poll_payload();
        else if (!slot_poll()) usb_poll_lines(handle);
        usb_idle();
    }
}
