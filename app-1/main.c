/*
 * app-1: the application in the app slot (APP_SLOT_BASE). bootloader-app
 * writes it there and starts it. It brings up its own USB CDC serial port
 * (USB ID cafe:4002, so the PC can tell it from bootloader-app's cafe:4001).
 *
 *   ping, version, uptime, echo <text>   as in bootloader-app
 *   reset                                 chip reset -> back to bootloader-app
 *   help                                  command list
 *
 * Put your application's commands in handle().
 */
#include <string.h>
#include "tusb.h"
#include "usbcdc.h"

static int handle(char *cmd)
{
    if (strcmp(cmd, "help") == 0) {
        usbcdc_put("app-1 commands: ping, version, uptime, echo <text>, "
                   "reset (back to bootloader-app), help\r\n");
        usbcdc_flush();
    } else if (!usbcdc_common_command(cmd)) {
        usbcdc_unknown(cmd);
    }
    return 0;
}

int main(void)
{
    usbcdc_start();
    for (;;) {
        tud_task();
        usbcdc_poll_lines(handle);
        usbcdc_idle();
    }
}
