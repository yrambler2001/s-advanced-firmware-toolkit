#!/usr/bin/env python3
"""Launch bootloader-app through the patched Compact XR 4.8.2.1 RPC."""
import argparse
import sys
import time

import usb.core
import usb.util

CAMERA = (0x289D, 0x0010)
BOOTLOADER = (0xCAFE, 0x4101)


def devices(ids):
    return list(usb.core.find(find_all=True, idVendor=ids[0], idProduct=ids[1]))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--wait', type=float, default=10, help='seconds to wait for bootloader USB (default: 10)')
    args = parser.parse_args()
    if args.wait <= 0:
        parser.error('--wait must be positive')
    if devices(BOOTLOADER):
        sys.exit('A bootloader-app USB device is already present; cannot verify a new handoff.')
    cameras = devices(CAMERA)
    if len(cameras) != 1:
        sys.exit(f'Expected exactly one 289d:0010 camera; found {len(cameras)}.')
    camera = cameras[0]
    print('Sending GetShutterPolarity (vendor IN request 0x39)...', flush=True)
    try:
        response = camera.ctrl_transfer(0xC0, 0x39, 0, 0, 2, timeout=3000)
        print(f'RPC returned {bytes(response).hex() or "no data"}.')
    except usb.core.USBError as exc:
        print(f'RPC ended with USB error: {exc} (disconnect can be expected during handoff).')
    finally:
        usb.util.dispose_resources(camera)
    deadline = time.monotonic() + args.wait
    while time.monotonic() < deadline:
        if devices(BOOTLOADER):
            print('bootloader-app USB device cafe:4101 appeared; use tools/usb/usb.sh ping version.')
            return
        time.sleep(0.2)
    sys.exit('bootloader-app did not appear; the RPC alone does not confirm a successful handoff.')


if __name__ == '__main__':
    main()
