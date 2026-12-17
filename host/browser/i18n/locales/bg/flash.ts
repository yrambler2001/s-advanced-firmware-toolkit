/**
 * Namespace `flash`, Български (bg), translated from the English source: the Flash tab.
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
  'readAll.button': 'Четене на цялата флаш памет (4 МБ)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Запазва всички 64 блока, включително работещото приложение, в един файл с проверка чрез CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Възстановяване от необработен образ от 4 МБ',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Пропуска работещото приложение и съвпадащите блокове. Всичко останало, включително настройките и стартовите блокове, може да бъде заменено. Използвайте резервно копие от това устройство.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Запис на цялата флаш памет (4 МБ)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Сравняването приключи. Очаква се потвърждение.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Възстановяването е спряно. Подробности има в грешката.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Запис на цялата флаш памет',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Да се замени ли {count} променен блок от 64 КБ с файла „{file}“? Работещото приложение при 0x{active} ще бъде запазено. Дори празните блокове във файла ще заменят съществуващите данни. Преди записа се изтегля пълно резервно копие. Не изключвайте захранването. Промените не могат да бъдат отменени автоматично.',
    other:
      'Да се заменят ли {count} променени блока от 64 КБ с файла „{file}“? Работещото приложение при 0x{active} ще бъде запазено. Дори празните блокове във файла ще заменят съществуващите данни. Преди записа се изтегля пълно резервно копие. Не изключвайте захранването. Промените не могат да бъдат отменени автоматично.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Отключване на стартови блокове',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Ще бъдат заменени и: {addresses}. Грешен образ или прекъснат запис може да направи невъзможно аварийното възстановяване през USB и да изисква J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Блок от 64 КБ · отместване / CPU адрес',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Изберете блок от флаш паметта',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Буутлоудър',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Четене на блок',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Проверка на CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Текущият блок се изтегля преди записа. Блокът на работещото приложение е само за четене.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Замяна на целия блок',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Изисква точно 65 536 байта. Не изключвайте захранването, докато проверката не приключи.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Преглед на записа',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Запис на блок',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Ще бъде изтрит: {block}. Всички 65 536 байта ще бъдат заменени с файла „{file}“ (CRC {crc}). Преди записа се изтегля резервно копие на текущия блок. Не изключвайте захранването.',
} as const satisfies Translation<'flash', 'bg'>;
