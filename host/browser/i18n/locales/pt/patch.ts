/**
 * Namespace `patch`, Portuguese (pt), translated from the English source: the Patch tab.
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
  'result.checking': 'A verificar {target:acc}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Identifique o firmware instalado para compará-lo com estas opções.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Firmware original verificado.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Firmware modificado verificado: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Firmware desconhecido. Não há opções para ele aqui.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'Na câmera',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Versão do firmware',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Conecte uma câmera e clique em {identify} para aplicar.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'A câmera tem {version}; mude para {version} para aplicar.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Aplicar',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Restaurar original',
  /** Button: opens a table of every variant. */
  'compare.button': 'Comparar todas as variantes',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Só uma correspondência exata de SHA-256 permite uma alteração. A aplicação codifica automaticamente o firmware modificado. Guarde o bloco original antes de confirmar a escrita.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Imagem: enviada e mostrada.',
  'letter.pictureNext': 'Entra na próxima imagem; não é enviada sozinha.',
  'letter.temperature': 'Quadro de temperatura: enviado, não mostrado; usado para medir a temperatura.',
  'letter.temperatureNext': 'Entra no próximo quadro de temperatura; não é enviado sozinho.',
  'letter.shutter': 'Quadro do obturador: enviado com o obturador fechado; usado para calibrar a imagem, não mostrado.',
  'letter.shutterNext': 'Entra no próximo quadro do obturador; não é enviado sozinho.',
  'letter.adjust': 'Obturador fechado: só ajusta o sensor (o ajuste de cada pixel).',
  'letter.unused': 'Não usado.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Original',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'Com estas opções',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'Em 2 s: {pictures} imagens, {temperature} quadros de temperatura',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'Em 2 s: {pictures} imagens',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'imagem',
  'legend.temperature': 'quadro de temperatura',
  'legend.shutter': 'quadro do obturador',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'entra no próximo',
  'legend.adjust': 'ajuste do sensor',
  'legend.unused': 'não usado',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'obturador fechado',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Todas as variantes de {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Imagens/s',
  'compare.lost': 'Perda/s',
  'compare.offset': 'Desvio',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Detalhes',
  /** The dialog's close button. */
  'compare.close': 'Fechar',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Gravar firmware',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Gravar {version} com {variant} em 0x{addr} (CRC {crc})? A alteração afeta apenas {target:acc}. Antes da escrita, será transferida uma cópia de segurança. Mantenha a alimentação ligada.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Restaurar o firmware original',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Gravar o firmware original {version} em 0x{addr} (CRC {crc})? A alteração afeta apenas {target:acc}. Antes da escrita, será transferida uma cópia de segurança. Mantenha a alimentação ligada.',
} as const satisfies Translation<'patch', 'pt'>;
