/**
 * Namespace `patch`, Español (es), translated from the English source: the Patch tab.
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
  'result.checking': 'Comprobando {target:acc}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Identifica el firmware instalado para compararlo con estas opciones.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Firmware original verificado.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Firmware modificado verificado: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Firmware desconocido. Aquí no tiene opciones.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'En la cámara',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Versión del firmware',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Conecta una cámara y haz clic en {identify} para aplicar.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'La cámara tiene {version}; cambia a {version} para aplicar.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Aplicar',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Restaurar original',
  /** Button: opens a table of every variant. */
  'compare.button': 'Comparar todas las variantes',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Solo una coincidencia SHA-256 exacta permite un cambio. La aplicación codifica automáticamente el firmware modificado. Guarda el bloque original antes de confirmar la escritura.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Imagen: se envía y se muestra.',
  'letter.pictureNext': 'Entra en la siguiente imagen; no se envía por sí sola.',
  'letter.temperature': 'Fotograma de temperatura: se envía, no se muestra; sirve para medir la temperatura.',
  'letter.temperatureNext': 'Entra en el siguiente fotograma de temperatura; no se envía por sí solo.',
  'letter.shutter': 'Fotograma del obturador: se envía con el obturador cerrado; sirve para calibrar la imagen, no se muestra.',
  'letter.shutterNext': 'Entra en el siguiente fotograma del obturador; no se envía por sí solo.',
  'letter.adjust': 'Obturador cerrado: solo ajusta el sensor (el ajuste de cada píxel).',
  'letter.unused': 'No se usa.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Original',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'Con estas opciones',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'En 2 s: {pictures} imágenes, {temperature} fotogramas de temperatura',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'En 2 s: {pictures} imágenes',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'imagen',
  'legend.temperature': 'fotograma de temperatura',
  'legend.shutter': 'fotograma del obturador',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'entra en el siguiente',
  'legend.adjust': 'ajuste del sensor',
  'legend.unused': 'sin uso',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'obturador cerrado',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Todas las variantes de {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Imágenes/s',
  'compare.lost': 'Pérdida/s',
  'compare.offset': 'Desfase',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Detalles',
  /** The dialog's close button. */
  'compare.close': 'Cerrar',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Escribir firmware',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    '¿Escribir {version} con {variant} en 0x{addr} (CRC {crc})? Solo cambiará {target:acc}. Antes de escribir se descargará una copia de seguridad. No desconectes la alimentación.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Restaurar el firmware original',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    '¿Escribir el firmware original {version} en 0x{addr} (CRC {crc})? Solo cambiará {target:acc}. Antes de escribir se descargará una copia de seguridad. No desconectes la alimentación.',
} as const satisfies Translation<'patch', 'es'>;
