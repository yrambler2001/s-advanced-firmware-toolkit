"""USB bulk command stream for the LPC4330 bootloader and combined app."""
import secrets
import time

import usb.control
import usb.core
import usb.util

VID = 0xCAFE
BOOTLOADER = 0x4101
APP = 0x4111
DEVICES = {BOOTLOADER: "bootloader-app", APP: "app-11"}
CHUNK = 16384


def devices(products=DEVICES):
    try:
        return [device for device in usb.core.find(find_all=True, idVendor=VID)
                if device.idProduct in products]
    except usb.core.NoBackendError as exc:
        raise OSError("PyUSB requires a libusb backend; install libusb 1.0") from exc


def address(device):
    return f"{device.bus}:{device.address}"


class BulkDevice:
    def __init__(self, selector=None, timeout=10, products=DEVICES):
        matches = [device for device in devices(products)
                   if selector is None or address(device) == selector]
        if len(matches) != 1:
            raise OSError(f"Expected one matching USB device, found {len(matches)}. "
                          "Use usb.sh --list and --device BUS:ADDRESS.")
        self.timeout = timeout
        self._open(matches[0])

    def _open(self, device):
        self.device = device
        self.name = DEVICES[device.idProduct]
        self.buffer = bytearray()
        try:
            if not usb.control.get_configuration(device):
                device.set_configuration(1)
            config = device.get_active_configuration()
            interface = config[(0, 0)]
            endpoints = {endpoint.bEndpointAddress for endpoint in interface
                         if usb.util.endpoint_type(endpoint.bmAttributes) == usb.util.ENDPOINT_TYPE_BULK}
            if (config.bNumInterfaces != 1 or interface.bInterfaceClass != 0xff or
                    interface.bNumEndpoints != 2 or endpoints != {0x01, 0x81}):
                raise OSError("Expected vendor interface 0 with bulk endpoints 01 and 81")
            usb.util.claim_interface(device, 0)
            token = secrets.token_bytes(8)
            if device.ctrl_transfer(0x41, 2, 0, 0, token, timeout=2000) != len(token):
                raise OSError("Could not start USB session")
            for _ in range(3):
                if bytes(device.read(0x81, CHUNK, timeout=2000)).endswith(token):
                    return
            raise OSError("USB session synchronization failed")
        except BaseException:
            self.close()
            raise

    def close(self):
        usb.util.dispose_resources(self.device)

    def __enter__(self):
        return self

    def __exit__(self, *args):
        self.close()

    def wait_for_reset(self):
        previous = address(self.device)
        bus, ports = self.device.bus, self.device.port_numbers
        self.close()
        if not ports:
            raise OSError("Cannot identify the USB port after reset; verify the bootloader CRC manually")
        detached = False
        deadline = time.monotonic() + 20
        while time.monotonic() < deadline:
            time.sleep(0.1)
            matches = [device for device in devices([BOOTLOADER])
                       if device.bus == bus and device.port_numbers == ports]
            if not matches:
                detached = True
            elif len(matches) == 1 and (detached or address(matches[0]) != previous):
                self._open(matches[0])
                return
        raise OSError("Bootloader did not re-enumerate on the same USB port")

    def write(self, data):
        for start in range(0, len(data), CHUNK):
            chunk = data[start:start + CHUNK]
            count = self.device.write(0x01, chunk, timeout=max(1, int(self.timeout * 1000)))
            if count != len(chunk):
                raise OSError(f"USB write failed: {count} of {len(chunk)} bytes")

    def _fill(self, timeout):
        deadline = time.monotonic() + timeout
        while True:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                raise TimeoutError("USB transfer timed out")
            chunk = self.device.read(0x81, CHUNK, timeout=max(1, int(remaining * 1000)))
            if chunk:
                self.buffer.extend(chunk)
                return

    def read(self, size):
        while len(self.buffer) < size:
            self._fill(self.timeout)
        result = bytes(self.buffer[:size])
        del self.buffer[:size]
        return result

    def readline(self, timeout=None):
        while True:
            end = self.buffer.find(b"\n")
            if end > 1024 or (end < 0 and len(self.buffer) > 1024):
                raise OSError("USB header too long")
            if end >= 0:
                return self.read(end + 1)
            self._fill(self.timeout if timeout is None else timeout)
