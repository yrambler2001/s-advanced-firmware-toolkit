/**
 * Namespace `core`, Українська (uk), translated from the English source: sentences that host/shared makes and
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
 *   device replied (the page shows the device's `error:…` replies as they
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
  'flash.address.invalid': 'Введіть шістнадцятковий зсув або адресу флеш-пам’яті.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Використайте зсув, вирівняний на 64 КБ, від 0x000000 до 0x3f0000, або відповідну йому адресу у флеш-пам’яті.',
  'flash.crcReply': 'Неочікувана відповідь із CRC флеш-пам’яті.',
  'flash.mapUnexpected': 'Неочікувана карта флеш-пам’яті.',
  'flash.mapInvalid': 'Некоректна карта флеш-пам’яті.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Очікувалася відповідь із версією завантажувача.',
  'bootloader.startUnconfirmed': 'Неочікувана відповідь. Запуск застосунку не підтверджено.',
  'app.versionReply': 'Очікувалася відповідь із версією застосунку.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Для {target:gen} потрібен блок 64 КБ із {size} закодованими байтами та заповненням 0xff.',
  'image.headerBlank': 'Заголовок закодованого образу порожній.',
  'image.metadataMissing': 'Бракує метаданих образу.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Для цього образу очікувався кінцевий маркер {magic}. Перевірте місце призначення й файл.',
  'image.encodedExpected': 'Очікувався закодований образ або повний блок 64 КБ.',
  'image.destination': 'Виберіть місце призначення запису.',
  'image.backupRequired': 'Запис образу потребує резервної копії.',
  'image.fileSize': 'Виберіть файл розміром від 1 до 65 536 байтів.',
  'image.format': 'Виберіть вхідний формат.',
  'image.type': 'Виберіть тип образу.',
  'image.encodeSize': 'Виберіть образ розміром від 1 до 65 024 байтів.',
  'image.variantSize': 'Варіант {variant} потребує рівно {size} байтів.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB-пристрій від’єднано.',
  'usb.timeout': 'Час передавання USB вичерпано.',
  'usb.headerTooLong': 'Заголовок USB задовгий.',
  'usb.lineEnding': 'Очікувався кінець рядка CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Очікувався інтерфейс vendor 0 із кінцевими точками bulk 01 і 81.',
  'usb.sessionStart': 'Не вдалося почати сеанс USB.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Не вдалося синхронізувати сеанс USB.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Помилка зчитування USB: {status}.',
  'usb.uploadCancelled': 'Надсилання через USB скасовано.',
  'usb.writeFailed': 'Помилка запису USB: {written} із {length} байтів ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: час вичерпано після {received} із {size} байтів.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Використайте один рядок, не довший за 127 байтів UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Немає CRC32 передавання. Оновіть застосунок на пристрої до версії 0.5 або новішої.',
  'download.header': 'Неочікуваний розмір завантаження або заголовок CRC32.',
  'download.crcAt': 'Невідповідність CRC за адресою 0x{addr}.',
  'download.crcFor': 'Невідповідність CRC для {command}.',
  'download.readCommand': 'Очікувалася команда зчитування.',
  'upload.command': 'Очікувалася команда кодування.',
  'upload.size': 'Неочікуваний розмір надсилання.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Виберіть файл розміром рівно 65 536 байтів.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Блок робочого застосунку призначений лише для читання.',
  'write.incomplete': 'Неповний блок флеш-пам’яті.',
  'write.disconnected': 'Пристрій від’єднано до запису.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Не вдалося розблокувати блок запуску.',
  'write.notReady': 'Перед надсиланням у флеш-пам’ять очікувалося «ready».',
  'write.notAcknowledged': 'Неочікуване підтвердження запису.',
  'write.uploadCrc':
    '0x{addr}: CRC надісланих даних не збігається перед стиранням. Підтвердьте ще раз, щоб повторити спробу.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Запис за адресою 0x{addr} не підтверджено. Перш ніж повторювати спробу, перевірте CRC {crc}. {error}',
  'write.verifyFailed':
    'Перевірка запису у флеш-пам’ять за адресою 0x{addr} не пройшла: очікувалося {crc}, отримано {actual}. Перевірте блок і підтвердьте, перш ніж повторювати спробу.',
  'write.bootLayout': 'Неочікувана розкладка ланцюжка запуску. Запис скасовано.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Виберіть сирий образ флеш-пам’яті розміром рівно 4 МБ (4 194 304 байти).',
  'restore.incomplete': 'Неповний образ флеш-пам’яті.',
  'restore.bootLayout': 'Неочікувана розкладка ланцюжка запуску.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped':
    'Зупинено за адресою 0x{addr} після перевірки {index} із {total} блоків. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Неочікувана розкладка ланцюжка запуску. Копіювання скасовано.',
  'backup.headerBlank': 'Заголовок головного завантажувача порожній. Копіювання скасовано.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Некоректні байти патча.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': 'Невідповідність зміни прошивки за {offset}. Спроби запису не було.',
  'patch.decodedMismatch':
    'Декодована прошивка не збігається з образом за адресою 0x{addr}. Патчення вимкнено.',
  'patch.changed': 'Прошивка змінилася або не збігається. Визначте її ще раз.',
  'patch.shaFailed': 'Результат патча не пройшов перевірку SHA-256. Спроби запису не було.',
  'patch.changedBeforeBackup':
    'Прошивка змінилася до створення резервної копії. Визначте її ще раз.',
  'patch.changedDuringConfirm': 'Прошивка змінилася під час підтвердження. Визначте її ще раз.',
  'patch.verifyFailed':
    'Перевірка прошивки за адресою 0x{addr} не пройшла. Перевірте блок, перш ніж повторювати спробу.',

  /* ---- settings ---- */
  'settings.empty': 'Блок налаштувань порожній. Варіант не змінено.',
  'settings.layout': 'Нерозпізнана розкладка налаштувань. Варіант не змінено.',
  'settings.select': 'Виберіть варіант налаштувань.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Зчитування блока {number} із {total} · 0x{addr}',
  'progress.writingBlock': 'Запис блока {number} із {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Декодування {target:gen}…',
  'progress.decodingSettings': 'Декодування налаштувань…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Скасовано. Жодного блока не записано.',
  'result.skippedApp': 'Пропущено робочий застосунок за адресою 0x{active}.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Усі інші блоки вже збігаються. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Записано й перевірено: {count} із {total} блоків. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Налаштування: {error}',
  'read.plainAdded': 'Додано образи для звичайного LPC4330 з прошивкою {version} (plain-lpc4330/ у ZIP-файлі).',
  'read.plainUnknown': 'Образів для звичайного LPC4330 немає: невідома прошивка.',
  'read.plainFailed': 'Образи для звичайного LPC4330 не створено. Див. notes.txt у ZIP-файлі.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Цей варіант ще недоступний. Нічого не записано.',
  'patchOption.rate': 'Частота кадрів',
  'patchOption.tempEvery': 'Температурний кадр кожні',
  'patchOption.tempFrom': 'Температурний кадр із',
  'patchChoice.fps': '{value} к/с',
  'patchChoice.seconds': '~{value} с',
  'patchChoice.oneCapture': '1 захоплення',
  'patchChoice.captures': '{value} захоплень',
  'patchChoice.stock': 'заводська: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Заводська прошивка',
  'patchEffect.rate': 'Зображення кожні {ms} мс ({fps} на секунду) між температурними кадрами.',
  'patchEffect.rateOnly': 'Зображення кожні {ms} мс ({fps} на секунду).',
  'patchEffect.temperature': 'Температурний кадр кожні {seconds} с, із {captures} на кожні {loop} захоплень. Він не показується: приблизно на {lost} зображення на секунду менше.',
  'patchEffect.stockTiming': 'Заводський ритм захоплення: без зсуву температури.',
  'patchEffect.offset3101': 'Температура показується приблизно на 0,9 °C вищою, ніж із заводською прошивкою. Виміряно на одній HT-201: з коротшою паузою перед кожним захопленням власна температура камери зчитується нижчою. Яке зчитування правильне, невідомо.',
  'patchEffect.offset141224': 'Температура показується приблизно на 0,4 °C вищою, ніж із заводською прошивкою. Виміряно на тестовій платі з калібруванням Seek Scan; на HT-18 не вимірювалося.',
  'patchEffect.shutterLess': 'Калібрування затвором відбуваються трохи рідше (після 49/113/177/273 захоплень замість 33/97/161/257; наприклад, кожні 4,45 с замість 3,82 с при 25 к/с у перші хвилини).',
  'patchEffect.fetchWindow': 'Застосунок має менше часу, щоб забрати кожен кадр (близько 7 мс замість близько 15 мс), тому завантажений телефон чи комп’ютер втрачає трохи більше кадрів (на тестовому Mac — 5–9 із 800).',
  'patchEffect.oneCapture': 'На одне зображення більше на кожен температурний кадр; температура трохи шумніша (заводська прошивка й так бере одне захоплення для більшості пікселів).',
  'patchNote.sdk1412': 'На справжній HT-18 SDK бере кожну температуру з температурних кадрів (її заводське налаштування у flash за адресою 0x14020440 дорівнює 5).',
  'patchStatus.unavailable': 'Ще недоступно',
  'patchStatus.both': 'Перевірено в емуляторі та на камері ({camera})',
  'patchStatus.emulator': 'Перевірено в емуляторі, на камері ще ні',
  'patchStatus.camera': 'Перевірено на камері ({camera})',
  'patchStatus.untested': 'Ще не перевірено',
} as const satisfies Translation<'core', 'uk'>;
