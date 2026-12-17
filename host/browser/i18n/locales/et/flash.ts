/**
 * Namespace `flash`, Eesti (et), translated from the English source: the Flash tab.
 *
 * Owner: phase 2. Covers `Flash` in flash.tsx.
 *
 * For translators: see the header of common.ts for the words used all over the page. This tab works on the
 * device's whole flash memory (4 MiB = 64 blocks of 64 KiB): "block" is always a 64 KiB flash block. The
 * "running app" is the app the device is running now: its block is never written. Write sizes in KB/MB.
 */

import type { Translation } from '../../types';

export default {
  /* ---- read all ---- */
  /** Button: reads the whole flash into one file. Length-sensitive. */
  'readAll.button': 'Loe kogu välkmälu (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Salvestab kõik 64 plokki, sealhulgas töötava rakenduse, ühe CRC-ga kontrollitud failina.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Taasta 4 MB toorkujutis',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Jätab töötava rakenduse ja kokku langevad plokid vahele. Kõike muud, sealhulgas sätteid ja käivitusplokke, võidakse asendada. Kasutage selle seadme varukoopiat.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Kirjuta kogu välkmälu (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Võrdlemine lõppes. Ootab kinnitust.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Taastamine peatus. Üksikasjad leiate veateatest.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Kirjuta kogu välkmälu',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Kas asendada {count} muudetud 64 KB plokk failiga „{file}“? Töötav rakendus aadressil 0x{active} jäetakse puutumata. Ka faili tühjad plokid asendavad olemasolevad andmed. Enne kirjutamist laaditakse alla täielik varukoopia. Hoidke toide ühendatud. Muudatusi ei saa automaatselt tagasi võtta.',
    other:
      'Kas asendada {count} muudetud 64 KB plokki failiga „{file}“? Töötav rakendus aadressil 0x{active} jäetakse puutumata. Ka faili tühjad plokid asendavad olemasolevad andmed. Enne kirjutamist laaditakse alla täielik varukoopia. Hoidke toide ühendatud. Muudatusi ei saa automaatselt tagasi võtta.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Ava käivitusplokid',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'See asendab ka: {addresses}. Vigane kujutis või katkenud kirjutamine võib USB-päästerežiimi keelata ja nõuda J-Linki.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': '64 KB plokk · nihe / protsessori aadress',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Valige välkmälu plokk',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Alglaadur',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Loe plokk',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Kontrolli CRC-d',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Praegune plokk laaditakse enne kirjutamist alla. Töötava rakenduse plokk on kirjutuskaitstud.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Asenda kogu plokk',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail': 'Nõuab täpselt 65 536 baiti. Hoidke toide ühendatud, kuni kontroll lõpeb.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Vaata kirjutus üle',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Kirjuta plokk',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Kustutatakse: {block}. Kõik 65 536 baiti asendatakse failiga „{file}“ (CRC {crc}). Praeguse ploki varukoopia laaditakse enne kirjutamist alla. Hoidke toide ühendatud.',
} as const satisfies Translation<'flash', 'et'>;
