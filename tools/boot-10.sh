#!/usr/bin/env bash
# app-10 is called from the patched XR RPC, not from the boot command.
set -euo pipefail
echo 'app-10 requires the patched XR GetShutterPolarity RPC; direct boot is unsupported' >&2
exit 1
