/**
 * Namespace `patch`, Українська (uk), translated from the English source: the Patch tab.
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
  'result.checking': 'Перевірка {target:gen}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Визначте встановлену прошивку, щоб звірити її з цими параметрами.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Заводську прошивку перевірено.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Змінену прошивку перевірено: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Невідома прошивка. Тут для неї немає параметрів.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'У камері',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Версія прошивки',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Щоб застосувати, під’єднайте камеру й натисніть {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'У камері {version}; щоб застосувати, перейдіть на {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Застосувати',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Повернути заводську',
  /** Button: opens a table of every variant. */
  'compare.button': 'Порівняти всі варіанти',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Лише точний збіг SHA-256 дозволяє зміну. Застосунок автоматично кодує змінену прошивку. Збережіть оригінальний блок, перш ніж підтверджувати запис.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} с: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Зображення: надсилається й показується.',
  'letter.pictureNext': 'Увійде в наступне зображення; окремо не надсилається.',
  'letter.temperature': 'Температурний кадр: надсилається, не показується; для вимірювання температури.',
  'letter.temperatureNext': 'Увійде в наступний температурний кадр; окремо не надсилається.',
  'letter.shutter': 'Кадр затвора: надсилається за закритого затвора; для калібрування зображення, не показується.',
  'letter.shutterNext': 'Увійде в наступний кадр затвора; окремо не надсилається.',
  'letter.adjust': 'Затвор закрито: лише налаштовує сенсор (підстроювання кожного пікселя).',
  'letter.unused': 'Не використовується.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} с',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Заводська',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'З цими параметрами',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'За 2 с: зображень — {pictures}, температурних кадрів — {temperature}',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'За 2 с: зображень — {pictures}',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'зображення',
  'legend.temperature': 'температурний кадр',
  'legend.shutter': 'кадр затвора',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'увійде в наступний',
  'legend.adjust': 'налаштування сенсора',
  'legend.unused': 'не використовується',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'затвор закрито',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Усі варіанти {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Зобр./с',
  'compare.lost': 'Втрати/с',
  'compare.offset': 'Зсув',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Докладніше',
  /** The dialog's close button. */
  'compare.close': 'Закрити',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Записати прошивку',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Записати {version} з {variant} за адресою 0x{addr} (CRC {crc})? Зміни стосуються лише {target:gen}. Перед записом буде завантажено резервну копію. Не відключайте живлення.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Повернути заводську прошивку',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Записати заводську прошивку {version} за адресою 0x{addr} (CRC {crc})? Зміни стосуються лише {target:gen}. Перед записом буде завантажено резервну копію. Не відключайте живлення.',
} as const satisfies Translation<'patch', 'uk'>;
