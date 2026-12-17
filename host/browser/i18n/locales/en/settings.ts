/**
 * Namespace `settings`, English source: the Settings tab.
 *
 * Owner: phase 2. Covers `Settings` in images.tsx and the settings half of the WriteForm.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /** Label of the variant choice. */
  'variant.label': 'Settings variant · Key B (slot 2)',
  /** An option: `{variant}` is 1 or 2, `{size}` the settings' size in bytes. */
  'variant.option': 'Variant {variant} · {size} bytes',
  /** `{offset}` is a hex flash offset, `{addr}` a hex CPU address: keep them as they are. */
  location: 'Flash offset 0x{offset} · CPU address 0x{addr}',
  /** Button. */
  'read.button': 'Read settings',
  /** After Identify or a full read; `{variant}` is 1 or 2, `{size}` bytes (also logged in English). */
  'result.detected': 'Detected variant {variant} · {size} bytes in flash.',
  /** `{identify}` is common:identify and `{read}` settings:read.button, the buttons' own words. */
  'read.detail':
    '{identify} selects the variant from flash. {read} downloads raw and firmware-processed files separately. Allow multiple downloads if prompted.',

  'encode.label': 'Encode settings',
  'encode.detail': 'Use the raw file to reproduce the original settings block.',
  /** Button. */
  'encode.submit': 'Encode settings',

  /* ---- write (the form is shared with Images) ---- */
  'write.heading': 'Write settings',
  'write.formatLabel': 'Settings input format',
  'write.plaintext': 'Decoded pages · encode on this device',
  'write.encoded': 'Encoded 64 KiB settings block',
  /** The file input's accessible name. */
  'write.file': 'Settings to write',
  /** `{target}` is the variant's name ("Settings variant 1"), `{addr}` its hex address, `{size}` the decoded size in bytes. */
  'write.detail':
    '{target} · 0x{addr}. Use {size} decoded bytes or a block encoded for this device and variant.',
  /** Button. */
  'write.submit': 'Review settings write',
} as const satisfies NamespaceMessages;
