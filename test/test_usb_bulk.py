"""Exercise the Python tools with a simulated PyUSB device."""
from array import array
from pathlib import Path
import sys
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from usb_bulk import APP, BOOTLOADER, BulkDevice, CHUNK
from usbcmd import read_flash


class Interface(list):
    bInterfaceClass = 0xff
    bNumEndpoints = 2


class Configuration(dict):
    bNumInterfaces = 1


def board(pid=APP, address=1, ports=(3, 4)):
    device = Mock(idProduct=pid, bus=2, address=address, port_numbers=ports)
    interface = Interface(SimpleNamespace(bEndpointAddress=endpoint, bmAttributes=2)
                          for endpoint in (0x81, 0x01))
    device.get_active_configuration.return_value = Configuration({(0, 0): interface})
    device.ctrl_transfer.return_value = 8
    device.read.side_effect = [b"abcdefgh"]
    return device


class BulkTests(unittest.TestCase):
    def setUp(self):
        self.device = board()
        self.find = self.start("usb.core.find", return_value=[self.device])
        self.start("usb.control.get_configuration", return_value=1)
        self.claim = self.start("usb.util.claim_interface")
        self.dispose = self.start("usb.util.dispose_resources")
        self.start("usb_bulk.secrets.token_bytes", return_value=b"abcdefgh")

    def start(self, target, **kwargs):
        mock = patch(target, **kwargs)
        self.addCleanup(mock.stop)
        return mock.start()

    def test_erased_block_split_header_and_coalesced_next_reply(self):
        erased = b"\xff" * CHUNK
        self.device.read.side_effect = [
            bytes(512), b"", b"abcdefgh", b"data 655", b"36 deab7e4e\r\n\xff", b"",
            array("B", erased), erased, erased, erased[:-1], b"pong\r\nnext\r\n",
        ]
        self.device.write.return_value = len(b"read 14000000\n")
        with BulkDevice() as stream:
            self.assertEqual(read_flash(stream, 0, 65536), erased * 4)
            self.assertEqual(stream.readline(), b"pong\r\n")
            self.assertEqual(stream.readline(), b"next\r\n")
        self.device.set_configuration.assert_not_called()
        self.claim.assert_called_once_with(self.device, 0)
        self.device.ctrl_transfer.assert_called_once_with(0x41, 2, 0, 0, b"abcdefgh", timeout=2000)
        self.assertTrue(all(call.args == (0x81, CHUNK) for call in self.device.read.call_args_list))
        self.dispose.assert_called_once_with(self.device)

    def test_short_write_is_not_replayed(self):
        self.device.write.side_effect = [CHUNK, CHUNK - 1]
        with BulkDevice() as stream:
            with self.assertRaisesRegex(OSError, "USB write failed"):
                stream.write(bytes(65536))
        self.assertEqual(self.device.write.call_count, 2)
        for call in self.device.write.call_args_list:
            self.assertEqual(call.args, (1, bytes(CHUNK)))

    def test_selection(self):
        self.find.return_value = [self.device, board(BOOTLOADER, 2), board(0x4011, 3)]
        with self.assertRaisesRegex(OSError, "found 2"):
            BulkDevice()
        with self.assertRaisesRegex(OSError, "found 0"):
            BulkDevice("2:2", products=[APP])
        self.claim.assert_not_called()
        with BulkDevice("2:1") as stream:
            self.assertIs(stream.device, self.device)

    def test_failed_sync_releases_claim(self):
        self.device.read.side_effect = [b"stale"] * 3
        with self.assertRaisesRegex(OSError, "synchronization"):
            BulkDevice()
        self.dispose.assert_called_once_with(self.device)
        self.device.write.assert_not_called()

    def test_reset_follows_only_same_physical_port(self):
        self.start("usb_bulk.time.sleep")
        previous = board(BOOTLOADER)
        replacement = board(BOOTLOADER, 5)
        other = board(BOOTLOADER, 3, (3, 1))
        self.find.side_effect = [[previous], [other], [other, replacement]]
        with BulkDevice() as stream:
            stream.wait_for_reset()
            self.assertIs(stream.device, replacement)
        other.ctrl_transfer.assert_not_called()


if __name__ == "__main__":
    unittest.main()
