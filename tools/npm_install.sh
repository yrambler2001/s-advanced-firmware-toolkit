#!/usr/bin/env bash
# One-time: install the npm dep (usb) for tools/lib/wire.mjs (bootchain tools).
cd "$(dirname "$0")/.." && npm install --no-fund --no-audit
