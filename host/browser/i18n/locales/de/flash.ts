/**
 * Namespace `flash`, Deutsch (de), translated from the English source: the Flash tab.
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
  'readAll.button': 'Gesamten Flash lesen (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail': 'Alle 64 Blöcke, auch die laufende App, als eine CRC-geprüfte Datei speichern.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Rohes 4-MB-Image wiederherstellen',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Überspringt die laufende App und übereinstimmende Blöcke. Alles andere, auch Einstellungen und Boot-Blöcke, kann ersetzt werden. Verwenden Sie eine Sicherung von diesem Gerät.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Gesamten Flash schreiben (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Vergleich abgeschlossen. Warten auf Bestätigung.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Wiederherstellung abgebrochen. Details siehe Fehlermeldung.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Gesamten Flash schreiben',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: '{count} geänderten 64-KB-Block durch „{file}“ ersetzen? Die laufende App bei 0x{active} bleibt erhalten. Selbst leere Blöcke der Datei ersetzen vorhandene Daten. Vor dem Schreiben wird eine vollständige Sicherung heruntergeladen. Lassen Sie die Stromversorgung angeschlossen. Änderungen lassen sich nicht automatisch rückgängig machen.',
    other:
      '{count} geänderte 64-KB-Blöcke durch „{file}“ ersetzen? Die laufende App bei 0x{active} bleibt erhalten. Selbst leere Blöcke der Datei ersetzen vorhandene Daten. Vor dem Schreiben wird eine vollständige Sicherung heruntergeladen. Lassen Sie die Stromversorgung angeschlossen. Änderungen lassen sich nicht automatisch rückgängig machen.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Boot-Blöcke entsperren',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Zusätzlich wird ersetzt: {addresses}. Ein fehlerhaftes Image oder ein unterbrochenes Schreiben kann die USB-Recovery deaktivieren und J-Link erforderlich machen.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': '64-KB-Block · Offset / CPU-Adresse',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Flash-Block wählen',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Block lesen',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'CRC prüfen',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Der aktuelle Block wird vor dem Schreiben heruntergeladen. Der Block der laufenden App ist schreibgeschützt.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Gesamten Block ersetzen',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Erfordert genau 65.536 Bytes. Lassen Sie die Stromversorgung angeschlossen, bis die Prüfung abgeschlossen ist.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Schreiben prüfen',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Block schreiben',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    '{block} wird gelöscht und alle 65.536 Bytes werden durch „{file}“ (CRC {crc}) ersetzt. Vor dem Schreiben wird eine Sicherung des aktuellen Blocks heruntergeladen. Lassen Sie die Stromversorgung angeschlossen.',
} as const satisfies Translation<'flash', 'de'>;
