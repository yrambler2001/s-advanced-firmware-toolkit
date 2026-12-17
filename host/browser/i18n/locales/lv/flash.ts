/**
 * Namespace `flash`, Latviešu (lv), translated from the English source: the Flash tab.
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
  'readAll.button': 'Nolasīt visu zibatmiņu (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Saglabā visus 64 blokus, arī darbojošos lietotni, vienā ar CRC pārbaudītā failā.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Atjaunot no 4 MB neapstrādāta attēla',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Izlaiž darbojošos lietotni un sakrītošos blokus. Visu pārējo, arī iestatījumus un sāknēšanas blokus, var aizstāt. Izmantojiet šīs ierīces rezerves kopiju.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Ierakstīt visu zibatmiņu (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Salīdzināšana pabeigta. Tiek gaidīts apstiprinājums.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Atjaunošana apturēta. Sīkāku informāciju skatiet kļūdas ziņojumā.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Ierakstīt visu zibatmiņu',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    zero: 'Vai aizstāt {count} mainīto 64 KB bloku ar failu „{file}“? Darbojošā lietotne adresē 0x{active} tiks saglabāta. Arī faila tukšie bloki aizstās esošos datus. Pirms ierakstīšanas tiks lejupielādēta pilna rezerves kopija. Neatvienojiet strāvu. Izmaiņas nevar automātiski atcelt.',
    one: 'Vai aizstāt {count} mainītu 64 KB bloku ar failu „{file}“? Darbojošā lietotne adresē 0x{active} tiks saglabāta. Arī faila tukšie bloki aizstās esošos datus. Pirms ierakstīšanas tiks lejupielādēta pilna rezerves kopija. Neatvienojiet strāvu. Izmaiņas nevar automātiski atcelt.',
    other:
      'Vai aizstāt {count} mainītus 64 KB blokus ar failu „{file}“? Darbojošā lietotne adresē 0x{active} tiks saglabāta. Arī faila tukšie bloki aizstās esošos datus. Pirms ierakstīšanas tiks lejupielādēta pilna rezerves kopija. Neatvienojiet strāvu. Izmaiņas nevar automātiski atcelt.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Atbloķēt sāknēšanas blokus',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Tas aizstās arī: {addresses}. Kļūdains attēls vai pārtraukta ierakstīšana var atspējot USB atkopšanu un prasīt J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': '64 KB bloks · nobīde / CPU adrese',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Izvēlieties zibatmiņas bloku',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Sāknētājs',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Nolasīt bloku',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Pārbaudīt CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Pašreizējais bloks tiek lejupielādēts pirms ierakstīšanas. Darbojošās lietotnes bloks ir tikai lasāms.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Aizstāt visu bloku',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Nepieciešami tieši 65 536 baiti. Neatvienojiet strāvu, kamēr nav pabeigta pārbaude.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Pārskatīt ierakstīšanu',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Ierakstīt bloku',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Tiks izdzēsts: {block}. Visi 65 536 baiti tiks aizstāti ar failu „{file}“ (CRC {crc}). Pirms ierakstīšanas tiks lejupielādēta pašreizējā bloka rezerves kopija. Neatvienojiet strāvu.',
} as const satisfies Translation<'flash', 'lv'>;
