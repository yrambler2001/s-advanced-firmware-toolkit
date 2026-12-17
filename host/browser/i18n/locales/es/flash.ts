/**
 * Namespace `flash`, Español (es), translated from the English source: the Flash tab.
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
  'readAll.button': 'Leer toda la flash (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Guarda los 64 bloques, incluida la aplicación en ejecución, en un único archivo comprobado con CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Restaurar una imagen sin procesar de 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Omite la aplicación en ejecución y los bloques idénticos. Todo lo demás, incluidos los ajustes y los bloques de arranque, puede sustituirse. Usa una copia de seguridad de este dispositivo.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Escribir toda la flash (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Comparación completada. Esperando confirmación.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Restauración detenida. Consulta el error para ver los detalles.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Escribir toda la flash',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: '¿Sustituir {count} bloque modificado de 64 KB por «{file}»? La aplicación en ejecución en 0x{active} se conservará. Incluso los bloques vacíos del archivo sustituirán los datos existentes. Antes de escribir se descargará una copia de seguridad completa. No desconectes la alimentación. Los cambios no se pueden revertir automáticamente.',
    many: '¿Sustituir {count} de bloques modificados de 64 KB por «{file}»? La aplicación en ejecución en 0x{active} se conservará. Incluso los bloques vacíos del archivo sustituirán los datos existentes. Antes de escribir se descargará una copia de seguridad completa. No desconectes la alimentación. Los cambios no se pueden revertir automáticamente.',
    other:
      '¿Sustituir {count} bloques modificados de 64 KB por «{file}»? La aplicación en ejecución en 0x{active} se conservará. Incluso los bloques vacíos del archivo sustituirán los datos existentes. Antes de escribir se descargará una copia de seguridad completa. No desconectes la alimentación. Los cambios no se pueden revertir automáticamente.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Desbloquear bloques de arranque',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'También se sustituirán {addresses}. Una imagen incorrecta o una escritura interrumpida puede desactivar la recuperación por USB y exigir J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Bloque de 64 KB · offset / dirección de CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Elige un bloque de flash',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Leer bloque',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Comprobar CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'El bloque actual se descarga antes de escribir. El bloque de la aplicación en ejecución es de solo lectura.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Sustituir el bloque entero',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Requiere exactamente 65 536 bytes. Mantén la alimentación conectada hasta que termine la verificación.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Revisar escritura',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Escribir bloque',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Se borrará: {block}. Los 65 536 bytes se sustituirán por el archivo «{file}» (CRC {crc}). Antes de escribir se descargará una copia de seguridad del bloque actual. No desconectes la alimentación.',
} as const satisfies Translation<'flash', 'es'>;
