/**
 * Namespace `flash`, Русский (ru), translated from the English source: the Flash tab.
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
  'readAll.button': 'Считать всю флеш-память (4 МБ)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Сохраняет все 64 блока, включая работающее приложение, в один файл с проверкой CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Восстановить из необработанного образа 4 МБ',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Пропускает работающее приложение и совпадающие блоки. Всё остальное, включая настройки и загрузочные блоки, может быть заменено. Используйте резервную копию с этого устройства.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Записать всю флеш-память (4 МБ)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Сравнение завершено. Ожидание подтверждения.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Восстановление остановлено. Подробности см. в сообщении об ошибке.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Записать всю флеш-память',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Заменить {count} изменённый блок 64 КБ файлом «{file}»? Работающее приложение по адресу 0x{active} будет сохранено. Даже пустые блоки из файла заменят существующие данные. Перед записью будет скачана полная резервная копия. Не отключайте питание. Автоматически отменить изменения нельзя.',
    few: 'Заменить {count} изменённых блока 64 КБ файлом «{file}»? Работающее приложение по адресу 0x{active} будет сохранено. Даже пустые блоки из файла заменят существующие данные. Перед записью будет скачана полная резервная копия. Не отключайте питание. Автоматически отменить изменения нельзя.',
    many: 'Заменить {count} изменённых блоков 64 КБ файлом «{file}»? Работающее приложение по адресу 0x{active} будет сохранено. Даже пустые блоки из файла заменят существующие данные. Перед записью будет скачана полная резервная копия. Не отключайте питание. Автоматически отменить изменения нельзя.',
    other:
      'Заменить {count} изменённого блока 64 КБ файлом «{file}»? Работающее приложение по адресу 0x{active} будет сохранено. Даже пустые блоки из файла заменят существующие данные. Перед записью будет скачана полная резервная копия. Не отключайте питание. Автоматически отменить изменения нельзя.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Разблокировать загрузочные блоки',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Также будет заменено: {addresses}. Ошибочный образ или прерванная запись может отключить аварийное восстановление через USB и потребовать J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Блок 64 КБ · смещение / адрес CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Выберите блок флеш-памяти',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Загрузчик',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Считать блок',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Проверить CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Текущий блок скачивается перед записью. Блок работающего приложения доступен только для чтения.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Заменить блок целиком',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Нужен файл ровно в 65 536 байт. Не отключайте питание, пока проверка не завершится.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Проверить запись',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Записать блок',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Будет стёрто: {block}. Все 65 536 байт заменит файл «{file}» (CRC {crc}). Перед записью будет скачана резервная копия текущего блока. Не отключайте питание.',
} as const satisfies Translation<'flash', 'ru'>;
