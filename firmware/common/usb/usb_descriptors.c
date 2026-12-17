/*
 * USB descriptors for the selected command transport.
 * Product ID and name come from each app's app_config.h.
 * Adapted from TinyUSB's examples/device/cdc_msc (MIT licence).
 */
#include <string.h>
#include "tusb.h"
#include "app_config.h"
#include "author.h"

/* 0xCafe is TinyUSB's test vendor ID: fine on your desk, not for a product. */
#define USB_VID     0xCafe
#if CFG_TUD_VENDOR
#include "usb_command.h"
#define USB_BCD     0x0210
#define MS_OS_REQUEST 1
#define SESSION_REQUEST 2

static const struct __attribute__((packed)) {
    uint16_t header_length, header_type;
    uint32_t windows_version;
    uint16_t total_length;
    uint16_t id_length, id_type;
    char compatible_id[8], sub_id[8];
    uint16_t property_length, property_type, data_type, name_length;
    uint16_t name[21], data_length, value[40];
} ms_os = {
    .header_length = 10, .windows_version = 0x06030000, .total_length = sizeof ms_os,
    .id_length = 20, .id_type = 3, .compatible_id = "WINUSB",
    .property_length = 132, .property_type = 4, .data_type = 7,
    .name_length = sizeof ms_os.name, .name = u"DeviceInterfaceGUIDs",
    .data_length = sizeof ms_os.value, .value = u"{D0CF85C8-B0CF-4697-92E8-EEEB45E061B8}\0",
};
_Static_assert(sizeof ms_os == 162, "MS OS 2.0 descriptor length");

static const uint8_t bos[] = {
    TUD_BOS_DESCRIPTOR(TUD_BOS_DESC_LEN + TUD_BOS_MICROSOFT_OS_DESC_LEN, 1),
    TUD_BOS_MS_OS_20_DESCRIPTOR(sizeof ms_os, MS_OS_REQUEST),
};

const uint8_t *tud_descriptor_bos_cb(void)
{
    return bos;
}

bool tud_vendor_control_xfer_cb(uint8_t rhport, uint8_t stage, const tusb_control_request_t *request)
{
    static uint8_t token[8];
    if (request->bmRequestType == 0xc0 && request->bRequest == MS_OS_REQUEST &&
        request->wIndex == 7 && request->wValue == 0 && request->wLength)
        return stage != CONTROL_STAGE_SETUP || tud_control_xfer(rhport, request, (void *)&ms_os, sizeof ms_os);
    if (request->bmRequestType != 0x41 || request->bRequest != SESSION_REQUEST ||
        request->wIndex || request->wValue || request->wLength != sizeof token || !tud_vendor_mounted())
        return false;
    if (stage == CONTROL_STAGE_SETUP)
        return tud_control_xfer(rhport, request, token, sizeof token);
    if (stage == CONTROL_STAGE_DATA) {
        usb_reset_session();
        tud_vendor_read_flush();
        tud_vendor_write_clear();
        if (tud_vendor_write(token, sizeof token) != sizeof token) return false;
        tud_vendor_write_flush();
    }
    return true;
}
#else
#define USB_BCD     0x0200
#endif

static const tusb_desc_device_t desc_device = {
    .bLength            = sizeof(tusb_desc_device_t),
    .bDescriptorType    = TUSB_DESC_DEVICE,
    .bcdUSB             = USB_BCD,
#if CFG_TUD_CDC
    .bDeviceClass       = TUSB_CLASS_MISC,
    .bDeviceSubClass    = MISC_SUBCLASS_COMMON,
    .bDeviceProtocol    = MISC_PROTOCOL_IAD,
#endif
    .bMaxPacketSize0    = CFG_TUD_ENDPOINT0_SIZE,
    .idVendor           = USB_VID,
    .idProduct          = USB_PID,
    .bcdDevice          = 0x0100,
    .iManufacturer      = 1,
    .iProduct           = 2,
    .iSerialNumber      = 3,
    .bNumConfigurations = 1,
};

const uint8_t *tud_descriptor_device_cb(void)
{
    return (const uint8_t *)&desc_device;
}

#if CFG_TUD_VENDOR
#define ITF_NUM_TOTAL       1
#define CONFIG_TOTAL_LEN    (TUD_CONFIG_DESC_LEN + TUD_VENDOR_DESC_LEN)
#define COMMAND_INTERFACE(size) TUD_VENDOR_DESCRIPTOR(0, 4, 0x01, 0x81, size)
#else
enum { ITF_NUM_CDC = 0, ITF_NUM_CDC_DATA, ITF_NUM_TOTAL };

#define EPNUM_CDC_NOTIF     0x81
#define EPNUM_CDC_OUT       0x02
#define EPNUM_CDC_IN        0x82
#define CONFIG_TOTAL_LEN    (TUD_CONFIG_DESC_LEN + TUD_CDC_DESC_LEN)
#define COMMAND_INTERFACE(size) TUD_CDC_DESCRIPTOR(ITF_NUM_CDC, 4, EPNUM_CDC_NOTIF, 16, EPNUM_CDC_OUT, EPNUM_CDC_IN, size)
#endif

/* Bulk endpoints: 64 bytes at full speed, 512 at high speed. */
static const uint8_t desc_fs_configuration[] = {
    TUD_CONFIG_DESCRIPTOR(1, ITF_NUM_TOTAL, 0, CONFIG_TOTAL_LEN, 0x00, 100),
    COMMAND_INTERFACE(64),
};

static const uint8_t desc_hs_configuration[] = {
    TUD_CONFIG_DESCRIPTOR(1, ITF_NUM_TOTAL, 0, CONFIG_TOTAL_LEN, 0x00, 100),
    COMMAND_INTERFACE(512),
};

const uint8_t *tud_descriptor_configuration_cb(uint8_t index)
{
    (void)index;
    return tud_speed_get() == TUSB_SPEED_HIGH ? desc_hs_configuration : desc_fs_configuration;
}

/* A high-speed capable device must also describe its other-speed config. */
static const tusb_desc_device_qualifier_t desc_device_qualifier = {
    .bLength            = sizeof(tusb_desc_device_qualifier_t),
    .bDescriptorType    = TUSB_DESC_DEVICE_QUALIFIER,
    .bcdUSB             = USB_BCD,
#if CFG_TUD_CDC
    .bDeviceClass       = TUSB_CLASS_MISC,
    .bDeviceSubClass    = MISC_SUBCLASS_COMMON,
    .bDeviceProtocol    = MISC_PROTOCOL_IAD,
#endif
    .bMaxPacketSize0    = CFG_TUD_ENDPOINT0_SIZE,
    .bNumConfigurations = 1,
    .bReserved          = 0,
};

const uint8_t *tud_descriptor_device_qualifier_cb(void)
{
    return (const uint8_t *)&desc_device_qualifier;
}

static uint8_t desc_other_speed_config[CONFIG_TOTAL_LEN];

const uint8_t *tud_descriptor_other_speed_configuration_cb(uint8_t index)
{
    (void)index;
    memcpy(desc_other_speed_config,
           tud_speed_get() == TUSB_SPEED_HIGH ? desc_fs_configuration : desc_hs_configuration,
           CONFIG_TOTAL_LEN);
    desc_other_speed_config[1] = TUSB_DESC_OTHER_SPEED_CONFIG;
    return desc_other_speed_config;
}

static const char product_name[] = USB_PRODUCT " by " FW_AUTHOR;
static const char *const string_desc[] = {
    NULL,                   /* 0: language, handled below */
    FW_AUTHOR,              /* 1: manufacturer */
    product_name,           /* 2: product      */
    "0001",                 /* 3: serial       */
    USB_PRODUCT,            /* 4: command interface */
};

static uint16_t desc_str[sizeof product_name];
_Static_assert(sizeof desc_str <= 255, "USB string descriptor too long");

const uint16_t *tud_descriptor_string_cb(uint8_t index, uint16_t langid)
{
    (void)langid;
    size_t n;

    if (index == 0) {
        desc_str[1] = 0x0409;           /* English (US) */
        n = 1;
    } else {
        if (index >= sizeof string_desc / sizeof string_desc[0])
            return NULL;
        const char *s = string_desc[index];
        n = strlen(s);
        if (n >= sizeof desc_str / sizeof desc_str[0])
            return NULL;
        for (size_t i = 0; i < n; i++)
            desc_str[1 + i] = (uint8_t)s[i];   /* ASCII -> UTF-16 */
    }
    desc_str[0] = (uint16_t)((TUSB_DESC_STRING << 8) | (2 * n + 2));
    return desc_str;
}
