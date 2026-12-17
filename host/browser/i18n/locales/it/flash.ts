/**
 * Namespace `flash`, Italiano (it), translated from the English source: the Flash tab.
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
  'readAll.button': 'Leggi tutta la flash (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Salva tutti i 64 blocchi, compresa l’app in esecuzione, in un unico file controllato con CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Ripristina un’immagine grezza da 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Salta l’app in esecuzione e i blocchi uguali. Tutto il resto, impostazioni e blocchi di avvio compresi, può essere sostituito. Usa un backup di questo dispositivo.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Scrivi tutta la flash (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Confronto completato. In attesa di conferma.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Ripristino interrotto. Vedi l’errore per i dettagli.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Scrivi tutta la flash',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Sostituire {count} blocco modificato da 64 KB con «{file}»? L’app in esecuzione a 0x{active} verrà mantenuta. Anche i blocchi vuoti del file sostituiranno i dati esistenti. Prima della scrittura verrà scaricato un backup completo. Non scollegare l’alimentazione. Le modifiche non possono essere annullate automaticamente.',
    many: 'Sostituire {count} di blocchi modificati da 64 KB con «{file}»? L’app in esecuzione a 0x{active} verrà mantenuta. Anche i blocchi vuoti del file sostituiranno i dati esistenti. Prima della scrittura verrà scaricato un backup completo. Non scollegare l’alimentazione. Le modifiche non possono essere annullate automaticamente.',
    other:
      'Sostituire {count} blocchi modificati da 64 KB con «{file}»? L’app in esecuzione a 0x{active} verrà mantenuta. Anche i blocchi vuoti del file sostituiranno i dati esistenti. Prima della scrittura verrà scaricato un backup completo. Non scollegare l’alimentazione. Le modifiche non possono essere annullate automaticamente.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Sblocca blocchi di avvio',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Verranno sostituiti anche {addresses}. Un’immagine errata o una scrittura interrotta può disattivare il recupero USB e richiedere J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Blocco da 64 KB · offset / indirizzo CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Scegli un blocco di flash',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Leggi blocco',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Controlla CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Il blocco attuale viene scaricato prima della scrittura. Il blocco dell’app in esecuzione è di sola lettura.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Sostituisci l’intero blocco',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Richiede esattamente 65.536 byte. Mantieni l’alimentazione collegata fino al termine della verifica.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Rivedi scrittura',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Scrivi blocco',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Verrà cancellato: {block}. Tutti i 65.536 byte saranno sostituiti con il file «{file}» (CRC {crc}). Prima della scrittura verrà scaricato un backup del blocco attuale. Non scollegare l’alimentazione.',
} as const satisfies Translation<'flash', 'it'>;
