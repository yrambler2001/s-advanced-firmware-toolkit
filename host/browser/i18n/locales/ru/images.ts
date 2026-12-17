/**
 * Namespace `images`, Русский (ru), translated from the English source: the Images tab.
 *
 * Owner: phase 2. Covers `Images` in images.tsx and the WriteForm's labels and confirmations shared with Settings (the settings words are in `settings`).
 *
 * For translators: see the header of common.ts for the words used all over the page. In this namespace the
 * options "Firmware · Key A (slot 1)" and the like name the HARDWARE KEY an image is encoded with: "slot 1" and
 * "slot 2" are KEY slots, never firmware slots. Keep "Key A" / "Key B" and the digits.
 */

import type { Translation } from '../../types';

export default {
  /* ---- read ---- */
  /** Heading of the group of read buttons. "decoded" means the image is decoded (decrypted) when read, so the file is readable. */
  'read.title': 'Чтение образа · автоматическое декодирование',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Считать прошивку',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': 'Считать {target:acc}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'Прошивка ищется с 0x{addr}, затем с 0x{main}. Необработанные блоки, в том числе загрузчики в открытом виде и прошивки 2 (0x{second}) и 3 (0x{third}), доступны на вкладке «{flash}».',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Копировать загрузчик',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'Копирует весь блок 64 КБ с 0x{main} на 0x{backup} без декодирования. Существующая копия будет заменена.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Скопировать все 64 КБ с 0x{source} на 0x{addr} (CRC {crc})? Заводская копия исходного загрузчика может быть заменена заглушкой перехода. Предыдущая копия будет скачана перед записью. Не отключайте питание.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Закодировать образ',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Прошивка · ключ A (ячейка 1)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Обновление прошивки · ключ B (ячейка 2)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Загрузчик · ключ A (ячейка 1)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Образ в открытом виде',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Выберите файл в открытом виде размером от 1 до 65 024 байт.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Закодировать образ',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Запись образа',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Место записи',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Выберите место записи',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Формат входного образа',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Выберите формат входных данных',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'Открытый вид · закодировать на этом устройстве',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Закодированный образ или полный блок 64 КБ',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Образ для записи',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    'Запись в {main:acc} заменяет активный загрузочный блок. Ошибочная запись может отключить аварийное восстановление через USB. Запись в {backedUp:acc} заменяет только копию. Используйте файлы для этого устройства и этого места записи, а не обновления прошивки.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Проверить запись образа',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': 'Записать {target:acc}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'будет закодирован устройством',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'уже закодирован',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    'Файл «{file}» {source}. Будет заменён весь блок 64 КБ по адресу 0x{addr} (CRC {crc}). Перед записью будет скачана резервная копия текущего блока. Не отключайте питание.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    'Файл «{file}» {source}. Будет заменён весь блок 64 КБ по адресу 0x{addr} (CRC {crc}). Трейлер {trailer} использует эталонные метаданные. Перед записью будет скачана резервная копия текущего блока. Не отключайте питание.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Разблокировать загрузочный блок',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} входит в активную цепочку загрузки. Ошибочная запись может отключить аварийное восстановление через USB и потребовать J-Link.',
} as const satisfies Translation<'images', 'ru'>;
