/**
 * Namespace `core`, Български (bg), translated from the English source: sentences that host/shared makes and
 * the page shows. A key is a core message code (host/shared/message.ts):
 * host/shared gives the page `{ code, params, text }` (the builders are in
 * host/shared/words.ts), and `coreText()` (lib/core-text.ts) renders
 * `core:<code>` with the params. English must render to the `text` word for
 * word: i18n/core-messages.test.ts renders every key here for representative
 * inputs and compares, so the CLI and the page keep saying the same thing in
 * English. Don't reword a template here without rewording host/shared/words.ts,
 * and the other way round.
 *
 * For translators (the `core` namespace):
 * - Every value here is a sentence the CLI also prints in English, and it is
 *   what the page shows as a notice (a refused or failed action), a status
 *   line under a run, or the result of a restore. Translate the sentence;
 *   keep its `{params}`.
 * - Params that arrive ALREADY TRANSLATED:
 *   - an image target: `{target}`. Where the English starts a sentence or
 *     names a row ("Firmware 1", "Main bootloader") it is the label form
 *     (common:target.*); inside a sentence ("Decoding firmware 1…") it is the
 *     sentence form (common:target.*InSentence).
 *   - a nested sentence: `{skipped}` (result.skippedApp) and `{error}`
 *     (the reason a step failed: another key of this namespace when the
 *     failure has a code, else an English message, see below). Each is
 *     already in your language.
 * - Params that stay AS THEY ARE: hex values and addresses (`{addr}`, `{active}`), CRC32
 *   values (`{crc}`, `{actual}`), a byte or block count (`{size}`, `{count}`,
 *   `{total}`, `{index}`, `{number}`, `{received}`, `{length}`, `{written}`), a
 *   variant number (`{variant}`), the image tag (`{magic}`, "CODE" or
 *   "BOOT"), a firmware edit offset (`{offset}`), a USB transfer status
 *   (`{status}`) and a command (`{command}`).
 * - Still English inside a translated sentence: `{error}` when the failure is
 *   a browser or USB stack message (the browser's own text), and what the
 *   device replied (the page shows the device's `error: …` replies as they
 *   are, with no key here).
 * - Capitals: keep the English's. A template that starts lower case is said
 *   inside another sentence; one that starts upper case stands alone.
 * - Names stay English: command names (`read`, `crc`), "CRC32", "SHA-256",
 *   "UTF-8", "CRLF"; the units "KiB" and "MiB" follow the language's own
 *   unit words, as elsewhere on the page.
 *
 * Owner: phase 3 (core messages).
 *
 * See the header of common.ts for the words used all over the page. In this namespace "boot chain" is
 * the blocks the device starts through, "boot block" one of them, "the running app" the app the
 * device is running now (its block is never written), "backup" a file downloaded before a write, and
 * "J-Link" the hardware programmer. There are no firmware slots in this page: "slot 1/2" elsewhere are key slots.
 */

import type { Translation } from '../../types';

export default {
  /* ---- flash: offsets and addresses (flash.ts), the flash map and CRC replies ---- */
  'flash.address.invalid': 'Въведете шестнадесетично отместване или адрес във флаш паметта.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Използвайте отместване, подравнено на 64 КБ, от 0x000000 до 0x3f0000 или съответния му адрес във флаш паметта.',
  'flash.crcReply': 'Неочакван отговор с CRC на флаш паметта.',
  'flash.mapUnexpected': 'Неочаквано разположение на флаш паметта.',
  'flash.mapInvalid': 'Невалидно разположение на флаш паметта.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Очакваше се отговор с версията на буутлоудъра.',
  'bootloader.startUnconfirmed': 'Неочакван отговор. Стартирането на приложението не е потвърдено.',
  'app.versionReply': 'Очакваше се отговор с версията на приложението.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target}: необходим е блок от 64 КБ с {size} Б кодирани данни и запълване с 0xff.',
  'image.headerBlank': 'Заглавието на кодирания образ е празно.',
  'image.metadataMissing': 'Липсват метаданни на образа.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'За този образ се очакваше краен маркер {magic}. Проверете целта и файла.',
  'image.encodedExpected': 'Очакваше се кодиран образ или цял блок от 64 КБ.',
  'image.destination': 'Изберете цел на записа.',
  'image.backupRequired': 'Записът на образ изисква резервно копие.',
  'image.fileSize': 'Изберете файл с размер от 1 до 65 536 байта.',
  'image.format': 'Изберете входен формат.',
  'image.type': 'Изберете тип на образа.',
  'image.encodeSize': 'Изберете образ с размер от 1 до 65 024 байта.',
  'image.variantSize': 'Вариант {variant} изисква точно {size} Б.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB устройството е изключено.',
  'usb.timeout': 'Времето за USB прехвърляне изтече.',
  'usb.headerTooLong': 'USB заглавието е твърде дълго.',
  'usb.lineEnding': 'Очакваше се край на реда CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Очакваше се vendor интерфейс 0 с bulk крайни точки 01 и 81.',
  'usb.sessionStart': 'USB сесията не можа да бъде стартирана.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Синхронизирането на USB сесията не успя.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB четенето не успя: {status}.',
  'usb.uploadCancelled': 'USB качването е отменено.',
  'usb.writeFailed': 'USB записът не успя: {written} от {length} Б ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: времето изтече след {received} от {size} Б.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Използвайте един ред от най-много 127 байта UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Липсва CRC32 на прехвърлянето. Обновете приложението на устройството до версия 0.5 или по-нова.',
  'download.header': 'Неочакван размер на изтеглянето или заглавие CRC32.',
  'download.crcAt': 'Несъответствие на CRC при 0x{addr}.',
  'download.crcFor': 'Несъответствие на CRC за {command}.',
  'download.readCommand': 'Очакваше се команда за четене.',
  'upload.command': 'Очакваше се команда за кодиране.',
  'upload.size': 'Неочакван размер на качването.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Изберете файл с размер точно 65 536 байта.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Блокът на работещото приложение е само за четене.',
  'write.incomplete': 'Непълен блок на флаш паметта.',
  'write.disconnected': 'Устройството е изключено преди записа.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Отключването на стартовия блок не успя.',
  'write.notReady': 'Преди качването във флаш паметта се очакваше готовност.',
  'write.notAcknowledged': 'Неочаквано потвърждение на записа.',
  'write.uploadCrc':
    '0x{addr}: несъответствие на CRC при качването преди изтриването. Потвърдете отново за нов опит.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Записът на 0x{addr} не е потвърден. Преди нов опит проверете CRC {crc}. {error}',
  'write.verifyFailed':
    'Проверката на записа във флаш паметта при 0x{addr} не успя: очаквано {crc}, получено {actual}. Проверете блока и потвърдете преди нов опит.',
  'write.bootLayout': 'Неочаквано разположение на стартовата верига. Записът е отменен.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize':
    'Изберете необработен образ на флаш паметта с размер точно 4 МБ (4 194 304 Б).',
  'restore.incomplete': 'Непълен образ на флаш паметта.',
  'restore.bootLayout': 'Неочаквано разположение на стартовата верига.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Прекъснато при 0x{addr} след проверка на {index} от {total} блока. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Неочаквано разположение на стартовата верига. Резервното копие е отменено.',
  'backup.headerBlank': 'Заглавието на основния буутлоудър е празно. Резервното копие е отменено.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Невалидни байтове на пача.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'Промяната във фърмуера при {offset} не съвпада. Не е правен опит за запис.',
  'patch.decodedMismatch':
    'Декодираният фърмуер не съвпада с образа при 0x{addr}. Прилагането на пач е изключено.',
  'patch.changed': 'Фърмуерът е променен или не съвпада. Определете го отново.',
  'patch.shaFailed': 'Резултатът от пача не премина проверката SHA-256. Не е правен опит за запис.',
  'patch.changedBeforeBackup': 'Фърмуерът е променен преди резервното копие. Определете го отново.',
  'patch.changedDuringConfirm':
    'Фърмуерът е променен по време на потвърждението. Определете го отново.',
  'patch.verifyFailed':
    'Проверката на фърмуера при 0x{addr} не успя. Проверете блока преди нов опит.',

  /* ---- settings ---- */
  'settings.empty': 'Блокът с настройки е празен. Вариантът е непроменен.',
  'settings.layout': 'Неразпознато разположение на настройките. Вариантът е непроменен.',
  'settings.select': 'Изберете вариант на настройките.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Четене на блок {number} от {total} · 0x{addr}',
  'progress.writingBlock': 'Запис на блок {number} от {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Декодиране на {target:acc}…',
  'progress.decodingSettings': 'Декодиране на настройките…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Отменено. Нито един блок не е записан.',
  'result.skippedApp': 'Работещото приложение при 0x{active} е пропуснато.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Всички останали блокове вече съвпадат. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Записани и проверени блокове: {count} от {total}. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Настройки: {error}',
  'read.plainAdded': 'Образите за обикновен LPC4330 за фърмуер {version} са добавени (plain-lpc4330/ в ZIP).',
  'read.plainUnknown': 'Няма образи за обикновен LPC4330: неизвестен фърмуер.',
  'read.plainFailed': 'Образите за обикновен LPC4330 не са създадени. Вижте notes.txt в ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Този вариант още не е наличен. Нищо не е записано.',
  'patchOption.rate': 'Кадрова честота',
  'patchOption.tempEvery': 'Температурен кадър на всеки',
  'patchOption.tempFrom': 'Температурен кадър от',
  'patchChoice.fps': '{value} кадъра/с',
  'patchChoice.seconds': '~{value} с',
  'patchChoice.oneCapture': '1 заснемане',
  'patchChoice.captures': '{value} заснемания',
  'patchChoice.stock': 'оригинал: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Оригинален фърмуер',
  'patchEffect.rate': 'Картина на всеки {ms} ms ({fps} в секунда) между температурните кадри.',
  'patchEffect.rateOnly': 'Картина на всеки {ms} ms ({fps} в секунда).',
  'patchEffect.temperature': 'Температурен кадър на всеки {seconds} с, от {captures} на всеки {loop} заснемания. Той не се показва: около {lost} картини в секунда по-малко.',
  'patchEffect.stockTiming': 'Оригинален ритъм на заснемане: без отместване на температурата.',
  'patchEffect.offset3101': 'Температурите се отчитат с около 0,9 °C по-високи от оригинала. Измерено на една HT-201: при по-кратка пауза преди всяко заснемане собствената температура на камерата се отчита по-ниска. Кое отчитане е вярно, не е известно.',
  'patchEffect.offset141224': 'Температурите се отчитат с около 0,4 °C по-високи от оригинала. Измерено на тестова платка с калибрацията на Seek Scan; не е измерено на HT-18.',
  'patchEffect.shutterLess': 'Калибрирането със затвора идва малко по-рядко (след 49/113/177/273 заснемания вместо 33/97/161/257; напр. на всеки 4,45 с вместо 3,82 с при 25 кадъра/с през първите минути).',
  'patchEffect.fetchWindow': 'Приложението има по-малко време да вземе всеки кадър (около 7 ms вместо около 15 ms), затова натоварен телефон или компютър губи малко повече кадри (на тестовия Mac 5–9 от 800).',
  'patchEffect.oneCapture': 'Една картина повече на всеки температурен кадър; температурите са малко по-шумни (оригиналът вече използва едно заснемане за повечето пиксели).',
  'patchNote.sdk1412': 'При истинска HT-18 SDK взема всяка температура от температурните кадри (фабричната ѝ настройка във флаш паметта при 0x14020440 е 5).',
  'patchStatus.unavailable': 'Още не е наличен',
  'patchStatus.both': 'Тествано в емулатора и на камера ({camera})',
  'patchStatus.emulator': 'Тествано в емулатора, още не на камера',
  'patchStatus.camera': 'Тествано на камера ({camera})',
  'patchStatus.untested': 'Още не е тествано',
} as const satisfies Translation<'core', 'bg'>;
