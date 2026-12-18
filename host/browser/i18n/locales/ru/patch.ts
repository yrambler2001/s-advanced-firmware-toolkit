/**
 * Namespace `patch`, Русский (ru), translated from the English source: the Patch tab.
 *
 * Owner: phase 2. Covers `Patch` in flash.tsx. Patch names ("3.8.1.24 8->32") are data and stay as they are.
 *
 * For translators: see the header of common.ts for the words used all over the page. A patch is an edit of
 * the installed firmware (named by the firmware version and a change such as "8->32"). The firmware is "stock"
 * when it is the original and "patched" when a patch is applied; Patch applies one, Unpatch removes it.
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
  /** The result line before Identify was pressed. "Both patches" are the two patch rows below. */
  'result.identify': 'Определите установленную прошивку, чтобы проверить оба патча.',
  /** The result line: `{patch}` is the matched patch's name ("3.8.1.24 8->32"): keep it. "Patched" = the patch is applied. */
  'result.patched': '{patch} · Пропатченная прошивка проверена.',
  /** The result line: `{patch}` is a patch name. "Stock" = the original firmware, no patch applied. */
  'result.stock': '{patch} · Заводская прошивка проверена.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Неизвестная прошивка. Ни один патч не подходит.',
  /* A patch's row: its state under the name. */
  /** A patch row's state before Identify: `{size}` is the patch size with the thousands separator of the browser, then the unit "bytes". */
  'row.size': '{size} Б',
  /** A patch row's state after Identify: this patch does not match the installed firmware. A label. */
  'row.noMatch': 'Не совпадает',
  /** A patch row's state: the patch is applied. A label (an adjective). */
  'row.patched': 'Пропатчена',
  /** A patch row's state: the installed firmware is the original. A label (an adjective). */
  'row.stock': 'Заводская',
  /** A patch row's note (the custom firmware's patches only): how often the camera sends the frame it measures temperature with. `{every}` / `{stockEvery}` are frame counts, `{seconds}` / `{stockSeconds}` the time between two such frames, already formatted. "Stock" = the original firmware. */
  'row.temperature': '1 кадр из {every} (каждые {seconds} с) используется для измерения температуры и не показывается на экране, так как использует другие настройки калибровки; заводская прошивка: 1 из {stockEvery} ({stockSeconds} с).',
  /** Button of a patch row: applies the patch. Next to `unpatch.button`; a verb. Length-sensitive: two buttons per row on a phone. */
  'patch.button': 'Патчить',
  /** Button of a patch row: removes the patch. A verb, the reverse of `patch.button`. Length-sensitive. */
  'unpatch.button': 'Снять патч',
  /**
   * The text under the rows. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Изменение разрешено только при точном совпадении SHA-256. Приложение само кодирует изменённую прошивку. Прежде чем подтверждать запись, сохраните исходный блок.',

  /* ---- the confirm dialogs ---- */
  /** The patch question's heading (with a question mark) and confirm button. Length-sensitive. */
  'patch.title': 'Пропатчить прошивку',
  /**
   * The confirm dialog's text. `{patch}` is the patch name: keep it. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'patch.confirm':
    'Применить патч {patch} по адресу 0x{addr} (CRC {crc})? Изменения коснутся только {target:gen}. Перед записью будет скачана резервная копия. Не отключайте питание.',
  /** The unpatch question's heading and confirm button. Length-sensitive. */
  'unpatch.title': 'Снять патч с прошивки',
  /** The confirm dialog's text; same params as `patch.confirm`. */
  'unpatch.confirm':
    'Снять патч {patch} по адресу 0x{addr} (CRC {crc})? Изменения коснутся только {target:gen}. Перед записью будет скачана резервная копия. Не отключайте питание.',
} as const satisfies Translation<'patch', 'ru'>;
