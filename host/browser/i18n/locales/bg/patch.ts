/**
 * Namespace `patch`, Български (bg), translated from the English source: the Patch tab.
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
  'result.checking': 'Проверка на {target:acc}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Разпознайте инсталирания фърмуер, за да го сравните с тези опции.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Оригиналният фърмуер е проверен.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Промененият фърмуер е проверен: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Непознат фърмуер. Тук няма опции за него.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'В камерата',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Версия на фърмуера',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Свържете камера и щракнете върху {identify}, за да приложите.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Камерата е с {version}; превключете на {version}, за да приложите.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Приложи',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Върни оригинала',
  /** Button: opens a table of every variant. */
  'compare.button': 'Сравни всички варианти',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Само точно съвпадение на SHA-256 разрешава промяна. Приложението кодира автоматично променения фърмуер. Запазете оригиналния блок, преди да потвърдите записа.',

  /* ---- the capture letter rows ---- */
  /** Under the letter rows: what the letters mean. Keep the letters P, T, S, p, t, s, c and x as they are. */
  'letters.legend':
    'Една буква на заснемане, в неговия момент. P, T, S: заснемането, което завършва изпратен кадър (картина, температура, затвор); p, t, s: заснемане, което влиза в следващия такъв кадър; c: само настройва сензора; x: не се използва. Засенчено, преди 0 s: групата на затвора.',
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} с: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Картина: изпраща се и се показва.',
  'letter.pictureNext': 'Влиза в следващата картина; не се изпраща самостоятелно.',
  'letter.temperature': 'Температурен кадър: изпраща се, не се показва; служи за измерване на температурата.',
  'letter.temperatureNext': 'Влиза в следващия температурен кадър; не се изпраща самостоятелно.',
  'letter.shutter': 'Кадър на затвора: изпраща се, докато затворът е затворен; служи за калибриране на картината, не се показва.',
  'letter.shutterNext': 'Влиза в следващия кадър на затвора; не се изпраща самостоятелно.',
  'letter.adjust': 'Затворът е затворен: само настройва сензора (корекцията на всеки пиксел).',
  'letter.unused': 'Не се използва.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} с',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Всички варианти на {version}',
  /** A column heading: what the variant does. */
  'compare.description': 'Описание',
  /** A column heading, one per option, ticked where the variant takes the option's second choice: `{choice}` and `{other}` are choice labels ("32 fps", "25 fps"), already in your language. */
  'compare.change': '{choice} вместо {other}',
  /** The dialog's close button. */
  'compare.close': 'Затвори',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Запис на фърмуер',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Да се запише ли {version} с {variant} при 0x{addr} (CRC {crc})? Промяната засяга само {target:acc}. Преди записа се изтегля резервно копие. Не изключвайте захранването.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Възстановяване на оригиналния фърмуер',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Да се запише ли оригиналният фърмуер {version} при 0x{addr} (CRC {crc})? Промяната засяга само {target:acc}. Преди записа се изтегля резервно копие. Не изключвайте захранването.',
} as const satisfies Translation<'patch', 'bg'>;
