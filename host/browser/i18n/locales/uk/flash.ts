/**
 * Namespace `flash`, Українська (uk), translated from the English source: the Flash tab.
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
  'readAll.button': 'Зчитати всю флеш-пам’ять (4 МБ)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Зберегти всі 64 блоки, зокрема робочий застосунок, в один файл із перевіркою CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Відновити сирий образ 4 МБ',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Пропускає робочий застосунок і блоки, що збігаються. Усе інше, зокрема налаштування й блоки запуску, може бути замінено. Використовуйте резервну копію з цього пристрою.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Записати всю флеш-пам’ять (4 МБ)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Порівняння завершено. Очікування підтвердження.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Відновлення зупинено. Подробиці в повідомленні про помилку.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Записати всю флеш-пам’ять',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Замінити {count} змінений блок 64 КБ файлом «{file}»? Робочий застосунок за адресою 0x{active} буде збережено. Навіть порожні блоки у файлі замінять наявні дані. Перед записом буде завантажено повну резервну копію. Не відключайте живлення. Зміни не можна скасувати автоматично.',
    few: 'Замінити {count} змінені блоки 64 КБ файлом «{file}»? Робочий застосунок за адресою 0x{active} буде збережено. Навіть порожні блоки у файлі замінять наявні дані. Перед записом буде завантажено повну резервну копію. Не відключайте живлення. Зміни не можна скасувати автоматично.',
    many: 'Замінити {count} змінених блоків 64 КБ файлом «{file}»? Робочий застосунок за адресою 0x{active} буде збережено. Навіть порожні блоки у файлі замінять наявні дані. Перед записом буде завантажено повну резервну копію. Не відключайте живлення. Зміни не можна скасувати автоматично.',
    other:
      'Замінити {count} зміненого блока 64 КБ файлом «{file}»? Робочий застосунок за адресою 0x{active} буде збережено. Навіть порожні блоки у файлі замінять наявні дані. Перед записом буде завантажено повну резервну копію. Не відключайте живлення. Зміни не можна скасувати автоматично.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Розблокувати блоки запуску',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Буде також замінено: {addresses}. Помилковий образ або перерваний запис може вимкнути аварійне відновлення через USB і потребувати J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Блок 64 КБ · зсув / адреса CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Виберіть блок флеш-пам’яті',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Завантажувач',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Зчитати блок',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Перевірити CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Поточний блок завантажується перед записом. Блок робочого застосунку призначений лише для читання.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Замінити весь блок',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Потрібно рівно 65 536 байтів. Не відключайте живлення, доки перевірка не завершиться.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Перевірити запис',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Записати блок',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Буде стерто: {block}. Файл «{file}» (CRC {crc}) замінить усі 65 536 байтів. Перед записом буде завантажено резервну копію поточного блока. Не відключайте живлення.',
} as const satisfies Translation<'flash', 'uk'>;
