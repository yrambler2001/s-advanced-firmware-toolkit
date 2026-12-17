"""USB bulk command stream for the LPC4330 bootloader and combined app."""
import re
import secrets
import sys
import time
import zlib

import usb.control
import usb.core
import usb.util

VID = 0xCAFE
BOOTLOADER = 0x4101
APP = 0x4111
DEVICES = {BOOTLOADER: "bootloader-app", APP: "app-11"}
CHUNK = 16384
MAX_ATTEMPTS = 3
UPLOAD_MISMATCH = "error: upload CRC mismatch"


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

    def resync(self):
        self.close()
        self._open(self.device)

    def retry_read(self, request, operation):
        for attempt in range(1, MAX_ATTEMPTS + 1):
            try:
                return operation()
            except OSError as exc:
                if attempt == MAX_ATTEMPTS:
                    raise
                print(f"{request}: {exc}. Retrying ({attempt + 1}/{MAX_ATTEMPTS})", file=sys.stderr)
                self.resync()

    def reply(self, timeout=None, *, check=True):
        reply = self.readline(timeout)
        if not reply.endswith(b"\r\n"):
            raise OSError("Expected a CRLF reply")
        text = reply[:-2].decode(errors="replace")
        if check and text.startswith("error:"):
            if text == UPLOAD_MISMATCH:
                raise OSError(text)
            raise ValueError(text)
        return text

    def block_crc(self, addr):
        request = f"crc {addr:08x}"

        def receive():
            self.write((request + "\n").encode())
            match = re.fullmatch(r"crc ([0-9a-f]{8})", self.reply())
            if not match:
                raise OSError(f"{request}: invalid CRC reply")
            return int(match[1], 16)

        return self.retry_read(request, receive)

    def download(self, request, expected_size=None, payload=None):
        if "\n" in request or "\r" in request or not request.startswith(
                "encode-" if payload is not None else ("read ", "dump-")):
            raise ValueError("Expected a single read, dump or encode command")
        if payload is not None:
            request += f" {zlib.crc32(payload):08x}"

        def receive():
            self.write((request + "\n").encode())
            if payload is not None:
                if self.reply() != f"ready {len(payload)}":
                    raise ValueError("Unexpected upload size")
                self.write(payload)
            header = self.reply()
            if re.fullmatch(r"data [0-9]+", header):
                raise ValueError("Missing transfer CRC32. Update the device app to 0.5 or newer.")
            match = re.fullmatch(r"data ([0-9]+) ([0-9a-f]{8})", header)
            if not match:
                raise OSError("Invalid data header")
            size = int(match[1])
            if expected_size is not None and size != expected_size:
                raise OSError(f"Expected {expected_size} bytes, got {size}")
            if expected_size is None and (not 0 < size <= 0x20000 or size % 512):
                raise OSError(f"Invalid image length: {size}")
            data = self.read(size)
            if zlib.crc32(data) != int(match[2], 16):
                raise OSError(f"{request}: CRC mismatch")
            return data

        return self.retry_read(request, receive)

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
