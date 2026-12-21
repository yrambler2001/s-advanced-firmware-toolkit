/**
 * Namespace `core`, Русский (ru), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Введите смещение или адрес флеш-памяти в шестнадцатеричном виде.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Укажите смещение, кратное 64 КБ, от 0x000000 до 0x3f0000, или соответствующий адрес флеш-памяти.',
  'flash.crcReply': 'Неожиданный ответ с CRC флеш-памяти.',
  'flash.mapUnexpected': 'Неожиданная карта флеш-памяти.',
  'flash.mapInvalid': 'Недопустимая карта флеш-памяти.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Ожидался ответ с версией загрузчика.',
  'bootloader.startUnconfirmed': 'Неожиданный ответ. Запуск приложения не подтверждён.',
  'app.versionReply': 'Ожидался ответ с версией приложения.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Для {target:gen} нужен блок 64 КБ: {size} Б закодированных данных, остальное заполнено байтами 0xff.',
  'image.headerBlank': 'Заголовок закодированного образа пуст.',
  'image.metadataMissing': 'Нет метаданных образа.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Для этого образа ожидался трейлер {magic}. Проверьте место записи и файл.',
  'image.encodedExpected': 'Ожидался закодированный образ или полный блок 64 КБ.',
  'image.destination': 'Выберите место записи.',
  'image.backupRequired': 'Для записи образа нужна резервная копия.',
  'image.fileSize': 'Выберите файл размером от 1 до 65 536 байт.',
  'image.format': 'Выберите формат входных данных.',
  'image.type': 'Выберите тип образа.',
  'image.encodeSize': 'Выберите образ размером от 1 до 65 024 байт.',
  'image.variantSize': 'Вариант {variant} требует ровно {size} Б.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB-устройство отключено.',
  'usb.timeout': 'Время ожидания передачи по USB истекло.',
  'usb.headerTooLong': 'Слишком длинный заголовок USB.',
  'usb.lineEnding': 'Ожидалось окончание строки CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Ожидался интерфейс производителя (vendor) 0 с конечными точками bulk 01 и 81.',
  'usb.sessionStart': 'Не удалось начать сеанс USB.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Не удалось синхронизировать сеанс USB.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Ошибка чтения по USB: {status}.',
  'usb.uploadCancelled': 'Отправка данных по USB отменена.',
  'usb.writeFailed': 'Ошибка записи по USB: {written} из {length} Б ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: время ожидания истекло после {received} из {size} Б.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Используйте одну строку не длиннее 127 байт в UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Нет CRC32 передачи. Обновите приложение на устройстве до версии 0.5 или новее.',
  'download.header': 'Неожиданный размер загрузки или заголовок CRC32.',
  'download.crcAt': 'Несовпадение CRC по адресу 0x{addr}.',
  'download.crcFor': 'Несовпадение CRC для {command}.',
  'download.readCommand': 'Ожидалась команда чтения.',
  'upload.command': 'Ожидалась команда кодирования.',
  'upload.size': 'Неожиданный размер отправляемых данных.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Выберите файл ровно в 65 536 байт.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Блок работающего приложения доступен только для чтения.',
  'write.incomplete': 'Неполный блок флеш-памяти.',
  'write.disconnected': 'Устройство отключилось до записи.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Не удалось разблокировать загрузочный блок.',
  'write.notReady': 'Перед отправкой во флеш-память ожидалось сообщение «ready».',
  'write.notAcknowledged': 'Неожиданное подтверждение записи.',
  'write.uploadCrc':
    '0x{addr}: CRC отправленных данных не совпал до стирания. Подтвердите ещё раз, чтобы повторить попытку.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Запись по адресу 0x{addr} не подтверждена. Прежде чем повторять попытку, проверьте CRC {crc}. {error}',
  'write.verifyFailed':
    'Проверка записи во флеш-память по адресу 0x{addr} не пройдена: ожидалось {crc}, получено {actual}. Проверьте блок и подтвердите, прежде чем повторять попытку.',
  'write.bootLayout': 'Неожиданная структура цепочки загрузки. Запись отменена.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Выберите необработанный образ флеш-памяти ровно в 4 МБ (4 194 304 байта).',
  'restore.incomplete': 'Неполный образ флеш-памяти.',
  'restore.bootLayout': 'Неожиданная структура цепочки загрузки.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Остановлено по адресу 0x{addr}: проверено {index} из {total} блоков. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Неожиданная структура цепочки загрузки. Копирование отменено.',
  'backup.headerBlank': 'Заголовок основного загрузчика пуст. Копирование отменено.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Недопустимые байты патча.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'Правка прошивки не совпадает со смещением {offset}. Запись не выполнялась.',
  'patch.decodedMismatch':
    'Декодированная прошивка не совпадает с образом по адресу 0x{addr}. Наложение патчей отключено.',
  'patch.changed': 'Прошивка изменилась или не совпадает. Определите её снова.',
  'patch.shaFailed': 'Результат патча не прошёл проверку SHA-256. Запись не выполнялась.',
  'patch.changedBeforeBackup':
    'Прошивка изменилась до создания резервной копии. Определите её снова.',
  'patch.changedDuringConfirm': 'Прошивка изменилась во время подтверждения. Определите её снова.',
  'patch.verifyFailed':
    'Проверка прошивки по адресу 0x{addr} не пройдена. Проверьте блок, прежде чем повторять попытку.',

  /* ---- settings ---- */
  'settings.empty': 'Блок настроек пуст. Вариант не изменён.',
  'settings.layout': 'Нераспознанная структура настроек. Вариант не изменён.',
  'settings.select': 'Выберите вариант настроек.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Чтение блока {number} из {total} · 0x{addr}',
  'progress.writingBlock': 'Запись блока {number} из {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Декодирование {target:gen}…',
  'progress.decodingSettings': 'Декодирование настроек…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Отменено. Ни один блок не записан.',
  'result.skippedApp': 'Пропущено работающее приложение по адресу 0x{active}.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Все остальные блоки уже совпадают. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Записано и проверено: {count} из {total} блоков. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Настройки: {error}',
  'read.plainAdded': 'Добавлены образы для обычного LPC4330 с прошивкой {version} (plain-lpc4330/ в ZIP-файле).',
  'read.plainUnknown': 'Образов для обычного LPC4330 нет: неизвестная прошивка.',
  'read.plainFailed': 'Образы для обычного LPC4330 не созданы. См. notes.txt в ZIP-файле.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Этот вариант пока недоступен. Ничего не записано.',
  'patchOption.rate': 'Частота кадров',
  'patchOption.tempEvery': 'Температурный кадр каждые',
  'patchOption.tempFrom': 'Температурный кадр из',
  'patchChoice.fps': '{value} к/с',
  'patchChoice.seconds': '~{value} с',
  'patchChoice.oneCapture': '1 захвата',
  'patchChoice.captures': '{value} захватов',
  'patchChoice.stock': 'заводская: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Заводская прошивка',
  'patchEffect.rate': 'Изображение каждые {ms} мс ({fps} в секунду) между температурными кадрами.',
  'patchEffect.rateOnly': 'Изображение каждые {ms} мс ({fps} в секунду).',
  'patchEffect.temperature': 'Температурный кадр каждые {seconds} с, из {captures} на каждые {loop} захватов. Он не показывается: примерно на {lost} изображения в секунду меньше.',
  'patchEffect.stockTiming': 'Заводской ритм захвата: без сдвига температуры.',
  'patchEffect.offset3101': 'Температура показывается примерно на 0,9 °C выше, чем с заводской прошивкой. Измерено на одной HT-201: при более короткой паузе перед каждым захватом собственная температура камеры читается ниже. Какое показание верно, неизвестно.',
  'patchEffect.offset141224': 'Температура показывается примерно на 0,4 °C выше, чем с заводской прошивкой. Измерено на тестовой плате с калибровкой Seek Scan; на HT-18 не измерялось.',
  'patchEffect.shutterLess': 'Калибровки затвором происходят чуть реже (после 49/113/177/273 захватов вместо 33/97/161/257; например, каждые 4,45 с вместо 3,82 с при 25 к/с в первые минуты).',
  'patchEffect.fetchWindow': 'У приложения меньше времени, чтобы забрать каждый кадр (около 7 мс вместо около 15 мс), поэтому загруженный телефон или компьютер теряет чуть больше кадров (на тестовом Mac — 5–9 из 800).',
  'patchEffect.oneCapture': 'На одно изображение больше на каждый температурный кадр; температура чуть более шумная (заводская прошивка и так берёт один захват для большинства пикселей).',
  'patchNote.sdk1412': 'На настоящей HT-18 SDK берёт каждую температуру из температурных кадров (её заводская настройка во flash по адресу 0x14020440 равна 5).',
  'patchStatus.unavailable': 'Пока недоступно',
  'patchStatus.both': 'Проверено в эмуляторе и на камере ({camera})',
  'patchStatus.emulator': 'Проверено в эмуляторе, на камере ещё нет',
  'patchStatus.camera': 'Проверено на камере ({camera})',
  'patchStatus.untested': 'Ещё не проверено',
} as const satisfies Translation<'core', 'ru'>;
