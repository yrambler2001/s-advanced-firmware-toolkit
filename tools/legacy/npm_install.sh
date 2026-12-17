#!/usr/bin/env bash
# One-time: install the bootchain and app-11 Node dependencies.
cd "$(dirname "$0")/../.." && npm install --no-fund --no-audit
