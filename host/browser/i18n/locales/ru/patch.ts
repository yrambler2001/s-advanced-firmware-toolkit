/**
 * Namespace `patch`, Русский (ru), translated from the English source: the Patch tab.
 *
 * Owner: phase 2. Covers `Patch` in flash.tsx. The option, choice and description sentences come from core
 * (`core:patchOption.*`, `core:patchChoice.*`, `core:patchEffect.*`, `core:patchStatus.*`); variant keys
 * ("rate=18,temp-every=1s"), camera names and the letter rows' labels are data and stay as they are.
 *
 * For translators: see the header of common.ts for the words used all over the page. The installed firmware
 * has a few options, each with two choices (two buttons side by side). A variant is one choice per option. The
 * firmware is "stock" when it is the original. Apply writes the chosen variant; Restore stock writes the
 * original. A capture is one sensor frame; the letter rows show one letter per capture on a time scale.
 */

import type { Translation } from '../../types';

export default {
  /**
   * The tab's heading. `{target}` is the firmware's label ("Firmware 1"), already in your language; `<address/>` is the hex address, placed by the page: keep the tag.
   */
  title: '{target} · <address/>',
  /* The result line under Identify. */
  /** The result line while the firmware is being checked. `{target}` is the firmware's name ("Firmware 1"), already in your language: it may be declined. */
  'result.checking': 'Проверка {target:gen}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Определите установленную прошивку, чтобы сверить её с этими параметрами.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Заводская прошивка проверена.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Изменённая прошивка проверена: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Неизвестная прошивка. Здесь для неё нет параметров.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'В камере',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Версия прошивки',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Чтобы применить, подключите камеру и нажмите {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'В камере {version}; чтобы применить, переключитесь на {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Применить',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Вернуть заводскую',
  /** Button: opens a table of every variant. */
  'compare.button': 'Сравнить все варианты',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Изменение разрешено только при точном совпадении SHA-256. Приложение само кодирует изменённую прошивку. Прежде чем подтверждать запись, сохраните исходный блок.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} с: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Изображение: отправляется и показывается.',
  'letter.pictureNext': 'Войдёт в следующее изображение; отдельно не отправляется.',
  'letter.temperature': 'Температурный кадр: отправляется, не показывается; служит для измерения температуры.',
  'letter.temperatureNext': 'Войдёт в следующий температурный кадр; отдельно не отправляется.',
  'letter.shutter': 'Кадр затвора: отправляется при закрытом затворе; служит для калибровки изображения, не показывается.',
  'letter.shutterNext': 'Войдёт в следующий кадр затвора; отдельно не отправляется.',
  'letter.adjust': 'Затвор закрыт: только настраивает сенсор (подстройку каждого пикселя).',
  'letter.unused': 'Не используется.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} с',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Заводская',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'С этими параметрами',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'За 2 с: изображений — {pictures}, температурных кадров — {temperature}',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'За 2 с: изображений — {pictures}',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'изображение',
  'legend.temperature': 'температурный кадр',
  'legend.shutter': 'кадр затвора',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'войдёт в следующий',
  'legend.adjust': 'настройка сенсора',
  'legend.unused': 'не используется',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'затвор закрыт',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Все варианты {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Изобр./с',
  'compare.lost': 'Потери/с',
  'compare.offset': 'Смещение',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Подробнее',
  /** The dialog's close button. */
  'compare.close': 'Закрыть',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Записать прошивку',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Записать {version} с {variant} по адресу 0x{addr} (CRC {crc})? Изменения коснутся только {target:gen}. Перед записью будет скачана резервная копия. Не отключайте питание.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Вернуть заводскую прошивку',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Записать заводскую прошивку {version} по адресу 0x{addr} (CRC {crc})? Изменения коснутся только {target:gen}. Перед записью будет скачана резервная копия. Не отключайте питание.',
} as const satisfies Translation<'patch', 'ru'>;
