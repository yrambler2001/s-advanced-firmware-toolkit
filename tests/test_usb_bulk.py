"""Exercise the Python tools with a simulated PyUSB device."""
from array import array
from io import StringIO
from pathlib import Path
import sys
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch
import zlib

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools" / "usb"))
from usb_bulk import APP, BOOTLOADER, BulkDevice, CHUNK
from usbcmd import BLAPP, BLOCK, LAYOUT, SPIFI, Fail, command, read_flash, write_verified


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
    device.write.side_effect = lambda endpoint, data, timeout: len(data)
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
        with BulkDevice() as stream:
            self.assertEqual(read_flash(stream, 0, 65536), erased * 4)
            self.assertEqual(stream.readline(), b"pong\r\n")
            self.assertEqual(stream.readline(), b"next\r\n")
        self.device.set_configuration.assert_not_called()
        self.claim.assert_called_once_with(self.device, 0)
        self.device.ctrl_transfer.assert_called_once_with(0x41, 2, 0, 0, b"abcdefgh", timeout=2000)
        self.assertTrue(all(call.args == (0x81, CHUNK) for call in self.device.read.call_args_list))
        self.dispose.assert_called_once_with(self.device)

    def writes(self):
        return [call.args[1] for call in self.device.write.call_args_list]

    def test_retry_only_interrupted_block_and_discard_partial_bytes(self):
        packet = b"\xff" * CHUNK
        frame = [b"data 65536 deab7e4e\r\n", *([packet] * 4)]
        self.device.read.side_effect = [b"abcdefgh", *frame, frame[0], bytes(123), TimeoutError("stall"),
                                        b"staleabcdefgh", *frame]
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()) as log:
            self.assertEqual(read_flash(stream, 0, 2 * BLOCK), packet * 8)
            self.assertIn("Retrying (2/3)", log.getvalue())
        self.assertEqual(self.writes(), [b"read 14000000\n", b"read 14010000\n", b"read 14010000\n"])
        self.assertEqual(self.claim.call_count, 2)

    def test_bad_download_crc_stops_after_three_attempts(self):
        self.device.read.side_effect = [b"abcdefgh", b"data 512 00000000\r\n", bytes(512)] * 3
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()) as log:
            with self.assertRaisesRegex(OSError, "CRC mismatch"):
                stream.download("dump-firmware")
            self.assertEqual(log.getvalue().count("Retrying"), 2)
        self.assertEqual(self.writes(), [b"dump-firmware\n"] * 3)

    def test_encoder_retries_bad_upload_and_bad_result_crc(self):
        payload = bytes(range(64))
        result = payload[::-1]
        header = f"data 64 {zlib.crc32(result):08x}\r\n".encode()
        ready = [b"abcdefgh", b"ready 64\r\n"]
        self.device.read.side_effect = [*ready, b"error: upload CRC mismatch\r\n",
                                        *ready, header, bytes(64), *ready, header, result]
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()):
            self.assertEqual(stream.download("encode-settings 2", 64, payload), result)
        self.assertEqual(self.writes(), [f"encode-settings 2 {zlib.crc32(payload):08x}\n".encode(), payload] * 3)

    def test_decoder_errors_and_legacy_frames_are_terminal(self):
        self.device.read.side_effect = [b"abcdefgh", b"error: image validation\r\n", b"data 512\r\n"]
        with BulkDevice() as stream:
            with self.assertRaisesRegex(ValueError, "image validation"):
                stream.download("dump-bootloader")
            with self.assertRaisesRegex(ValueError, "Missing transfer CRC"):
                stream.download("dump-firmware")
        self.assertEqual(self.writes(), [b"dump-bootloader\n", b"dump-firmware\n"])

    def test_lost_ack_checks_padded_primary_block_without_rewriting(self):
        data = bytes(range(32))
        expected = zlib.crc32(data.ljust(BLOCK, b"\xff"))
        addr = LAYOUT["APP_SLOT_BASE"]
        self.device.read.side_effect = [b"abcdefgh", b"ready\r\n", TimeoutError("lost ACK"),
                                        b"abcdefgh", f"crc {expected:08x}\r\n".encode()]
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()) as log:
            self.assertTrue(write_verified(stream, addr, data, primary=True).startswith("ok:"))
            self.assertIn("without repeating", log.getvalue())
        self.assertEqual(self.writes(), [f"write 32 {zlib.crc32(data):08x}\n".encode(), data,
                                         f"crc {addr:08x}\n".encode()])
        self.assertEqual(self.claim.call_count, 2)

    def test_short_upload_and_failed_verification_do_not_replay(self):
        data = bytes(BLOCK)
        self.device.write.side_effect = [len(b"program 14010000 00000000\n"), CHUNK - 1, len(b"crc 14010000\n")]
        self.device.read.side_effect = [b"abcdefgh", b"ready\r\n", b"abcdefgh", b"crc 00000000\r\n"]
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()):
            with self.assertRaisesRegex(Fail, "confirm before retrying"):
                write_verified(stream, SPIFI + BLOCK, data)
        self.assertEqual(self.writes(), [f"program 14010000 {zlib.crc32(data):08x}\n".encode(),
                                         data[:CHUNK], b"crc 14010000\n"])

    def test_program_retries_only_explicit_pre_erase_rejection(self):
        data = bytes(BLOCK)
        crc = zlib.crc32(data)
        rejection = b"ready\r\nerror: upload CRC mismatch\r\n"
        self.device.read.side_effect = [b"abcdefgh", rejection, rejection,
            f"ready\r\nok: wrote 65536 bytes at 0x14010000, crc {crc:08x}\r\ncrc {crc:08x}\r\n".encode()]
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()):
            write_verified(stream, SPIFI + BLOCK, data)
        attempt = [f"program 14010000 {crc:08x}\n".encode()] + [bytes(CHUNK)] * 4
        self.assertEqual(self.writes(), attempt * 3 + [b"crc 14010000\n"])

    def test_protected_crc_rejection_never_repeats_unlock(self):
        self.device.read.side_effect = [b"abcdefgh", b"ok: unlocked: next command\r\n",
                                        b"ready\r\nerror: upload CRC mismatch\r\n"]
        with BulkDevice() as stream:
            with self.assertRaisesRegex(Fail, "Confirm again"):
                write_verified(stream, SPIFI, bytes(BLOCK))
        self.assertEqual(self.writes().count(b"unlock\n"), 1)
        self.assertEqual(len(self.writes()), 6)

    def test_self_write_disconnect_verifies_same_port_after_reset(self):
        self.start("usb_bulk.time.sleep")
        previous, replacement = board(BOOTLOADER), board(BOOTLOADER, 5)
        self.find.side_effect = [[previous], [replacement]]
        previous.read.side_effect = [b"abcdefgh", b"ok: unlocked: next command\r\nready\r\n", OSError("reset")]
        replacement.read.side_effect = [b"abcdefgh", b"crc deab7e4e\r\n"]
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()):
            write_verified(stream, BLAPP, b"\xff" * BLOCK)
        self.assertEqual(previous.write.call_count, 6)
        replacement.write.assert_called_once_with(1, f"crc {BLAPP:08x}\n".encode(), timeout=10000)

    def test_missing_verification_crc_cannot_trigger_another_write(self):
        data = bytes(BLOCK)
        self.device.read.side_effect = [b"abcdefgh", b"ready\r\n", b"ok\r\n",
                                        b"abcdefgh", b"error: CRC unavailable\r\n"]
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()):
            with self.assertRaisesRegex(OSError, "unconfirmed.*Verify CRC"):
                write_verified(stream, SPIFI + BLOCK, data)
        self.assertEqual(len(self.writes()), 6)
        self.assertEqual(self.writes()[-1], b"crc 14010000\n")

    def test_interrupted_status_retries_all_four_lines(self):
        self.device.read.side_effect = [b"abcdefgh", b"before\r\n", TimeoutError("stall"),
                                        b"abcdefgh", b"before\r\nrequested\r\nreadback\r\ncurrent\r\npong\r\n"]
        with BulkDevice() as stream, patch("sys.stderr", new=StringIO()):
            self.assertEqual(command(stream, "status"), "before\nrequested\nreadback\ncurrent")
            self.assertEqual(command(stream, "ping"), "pong")
        self.assertEqual(self.writes(), [b"status\n", b"status\n", b"ping\n"])

    def test_state_changes_are_not_replayed(self):
        self.device.read.side_effect = [b"abcdefgh"] + [TimeoutError("timeout")] * 4
        commands = ["boot 0x143e0000", "reset", "unlock", "boot-firmware"]
        with BulkDevice() as stream:
            for request in commands:
                with self.assertRaises(TimeoutError):
                    command(stream, request)
        self.assertEqual(self.writes(), [(request + "\n").encode() for request in commands])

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
