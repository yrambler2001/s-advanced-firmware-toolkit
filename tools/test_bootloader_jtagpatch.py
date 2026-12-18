#!/usr/bin/env python3
"""Self-check for patch_bootloader_jtag (no hardware, no app-6)."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

from patch_bootloader_jtag import (  # noqa: E402
    BRANCH_EXPECTED,
    BRANCH_OFFSET,
    C_ENTRY_VA,
    STUB_HEAD,
    STUB_OFFSET,
    STUB_VA,
    assemble_stub,
    decode_bw,
    encode_bw,
    patch,
)
import struct  # noqa: E402


def main():
    # 1. the original B.W encoding is the one in the 3.10.1.25 image
    assert encode_bw(0x10000354, C_ENTRY_VA).hex() == BRANCH_EXPECTED.hex(), (
        f"encode_bw(0x354 -> {C_ENTRY_VA:#x}) = "
        f"{encode_bw(0x10000354, C_ENTRY_VA).hex()}"
    )
    assert decode_bw(*struct.unpack("<HH", BRANCH_EXPECTED), 0x10000354) == C_ENTRY_VA

    # 2. the retarget branch lands on the stub
    new = encode_bw(0x10000354, STUB_VA)
    assert decode_bw(*struct.unpack("<HH", new), 0x10000354) == STUB_VA

    # 3. stub head is 28 bytes of instructions, then the B.W's first half
    assert len(STUB_HEAD) == 30

    # 4. patch() on a synthetic 8 KB image with the real 0x354 bytes
    image = bytearray(0x2000)
    image[BRANCH_OFFSET:BRANCH_OFFSET + 4] = BRANCH_EXPECTED
    image[0x200:0x204] = b"\x64\xd8\x01\x10"  # keep a plausible header word
    out = patch(image)
    patched = out["patched"]
    assert patched[BRANCH_OFFSET:BRANCH_OFFSET + 4] == new
    assert patched[STUB_OFFSET:STUB_OFFSET + 28] == STUB_HEAD[:28]
    assert patched[STUB_OFFSET + 28:STUB_OFFSET + 32] == encode_bw(
        STUB_VA + 28, C_ENTRY_VA)
    # nothing else moved
    changed = [
        i for i in range(len(image))
        if image[i] != patched[i]
    ]
    # the branch's high half (0xF0) is the same before and after, so byte
    # BRANCH_OFFSET+1 may be unchanged; everything else in the two edit
    # ranges must move.
    expected_changed = (
        set(range(BRANCH_OFFSET, BRANCH_OFFSET + 4))
        | set(range(STUB_OFFSET, STUB_OFFSET + 32))
    ) - {BRANCH_OFFSET + 1}
    assert set(changed) == expected_changed, (
        f"unexpected: {[c for c in changed if c not in expected_changed]} "
        f"missing: {[c for c in expected_changed if c not in changed]}"
    )

    # 5. re-patch refuses
    try:
        patch(bytearray(patched))
    except ValueError as exc:
        assert "already" in str(exc)
    else:
        raise AssertionError("re-patch did not refuse")

    # 6. wrong magic refuses
    bad = bytearray(image)
    bad[BRANCH_OFFSET] ^= 0xFF
    try:
        patch(bad)
    except ValueError as exc:
        assert "expected" in str(exc)
    else:
        raise AssertionError("wrong B.W did not refuse")

    # 7. non-zero tail refuses
    bad = bytearray(image)
    bad[STUB_OFFSET] = 1
    try:
        patch(bad)
    except ValueError as exc:
        assert "not zero" in str(exc)
    else:
        raise AssertionError("dirty tail did not refuse")

    # 8. --assemble path, when the toolchain is present
    if assemble_stub:
        try:
            fresh = assemble_stub()
        except RuntimeError as exc:
            print(f"skip assemble check: {exc}")
        else:
            # the assembled B.W points at its own `centry` label; what must
            # match is everything up to it (and the B.W opcode itself)
            assert fresh[:28] == out["stub"][:28], (
                f"assembled {fresh.hex()} != committed {out['stub'].hex()}"
            )
            # the assembled B.W points at its own dummy `centry`; patch()
            # replaces the immediate. Import path/opcodes stay as assembled.
            import struct as _s
            from patch_bootloader_jtag import decode_bw as _dbw
            assert _dbw(*_s.unpack("<HH", out["stub"][28:32]),
                        STUB_VA + 28) == C_ENTRY_VA
            print(f"assemble check ok: {fresh.hex()}")

    print("ok: patch_bootloader_jtag self-check passed")
    print(f"  stub {out['stub'].hex()}")
    print(f"  new branch {new.hex()}")


if __name__ == "__main__":
    main()
