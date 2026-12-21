/**
 * Namespace `core`, Español (es), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Introduce un offset o una dirección de flash en hexadecimal.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Usa un offset alineado a 64 KB, de 0x000000 a 0x3f0000, o su dirección de flash.',
  'flash.crcReply': 'Respuesta de CRC de flash inesperada.',
  'flash.mapUnexpected': 'Mapa de flash inesperado.',
  'flash.mapInvalid': 'Mapa de flash no válido.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Se esperaba una respuesta con la versión del bootloader.',
  'bootloader.startUnconfirmed': 'Respuesta inesperada. No se confirmó el inicio de la aplicación.',
  'app.versionReply': 'Se esperaba una respuesta con la versión de la aplicación.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Para {target:acc} hace falta un bloque de 64 KB con {size} B codificados y relleno 0xff.',
  'image.headerBlank': 'La cabecera de la imagen codificada está en blanco.',
  'image.metadataMissing': 'Faltan los metadatos de la imagen.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Se esperaba un marcador final {magic} para esta imagen. Comprueba el destino y el archivo.',
  'image.encodedExpected': 'Se esperaba una imagen codificada o un bloque completo de 64 KB.',
  'image.destination': 'Selecciona un destino de escritura.',
  'image.backupRequired': 'Escribir una imagen requiere una copia de seguridad.',
  'image.fileSize': 'Selecciona un archivo de 1 a 65 536 bytes.',
  'image.format': 'Selecciona un formato de entrada.',
  'image.type': 'Selecciona un tipo de imagen.',
  'image.encodeSize': 'Elige una imagen de 1 a 65 024 bytes.',
  'image.variantSize': 'La variante {variant} requiere exactamente {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Dispositivo USB desconectado.',
  'usb.timeout': 'La transferencia USB agotó el tiempo de espera.',
  'usb.headerTooLong': 'Cabecera USB demasiado larga.',
  'usb.lineEnding': 'Se esperaba un fin de línea CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Se esperaba la interfaz vendor 0 con endpoints bulk 01 y 81.',
  'usb.sessionStart': 'No se pudo iniciar la sesión USB.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Falló la sincronización de la sesión USB.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Falló la lectura USB: {status}.',
  'usb.uploadCancelled': 'Envío USB cancelado.',
  'usb.writeFailed': 'Falló la escritura USB: {written} de {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: se agotó el tiempo de espera tras {received} de {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Usa una sola línea de 127 bytes UTF-8 como máximo.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Falta el CRC32 de la transferencia. Actualiza la aplicación del dispositivo a la versión 0.5 o posterior.',
  'download.header': 'Tamaño o cabecera CRC32 de descarga inesperados.',
  'download.crcAt': 'El CRC no coincide en 0x{addr}.',
  'download.crcFor': 'El CRC no coincide para {command}.',
  'download.readCommand': 'Se esperaba un comando de lectura.',
  'upload.command': 'Se esperaba un comando de codificación.',
  'upload.size': 'Tamaño de envío inesperado.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Elige un archivo de exactamente 65 536 bytes.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'El bloque de la aplicación en ejecución es de solo lectura.',
  'write.incomplete': 'Bloque de flash incompleto.',
  'write.disconnected': 'Dispositivo desconectado antes de escribir.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Falló el desbloqueo del bloque de arranque.',
  'write.notReady': 'Se esperaba «ready» antes del envío a la flash.',
  'write.notAcknowledged': 'Confirmación de escritura inesperada.',
  'write.uploadCrc':
    '0x{addr}: el CRC del envío no coincide antes de borrar. Confirma de nuevo para reintentar.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Escritura en 0x{addr} sin confirmar. Comprueba el CRC {crc} antes de reintentar. {error}',
  'write.verifyFailed':
    'Falló la verificación de la escritura en flash en 0x{addr}: se esperaba {crc} y se obtuvo {actual}. Comprueba el bloque y confirma antes de reintentar.',
  'write.bootLayout': 'Estructura inesperada de la cadena de arranque. Escritura cancelada.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize':
    'Elige una imagen de flash sin procesar de exactamente 4 MB (4 194 304 bytes).',
  'restore.incomplete': 'Imagen de flash incompleta.',
  'restore.bootLayout': 'Estructura inesperada de la cadena de arranque.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Detenido en 0x{addr} tras verificar {index} de {total} bloques. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout':
    'Estructura inesperada de la cadena de arranque. Copia de seguridad cancelada.',
  'backup.headerBlank':
    'La cabecera del bootloader principal está en blanco. Copia de seguridad cancelada.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Bytes de parche no válidos.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': 'La edición del firmware no coincide en {offset}. No se intentó escribir.',
  'patch.decodedMismatch':
    'El firmware decodificado no coincide con la imagen en 0x{addr}. Aplicación de parches desactivada.',
  'patch.changed': 'El firmware cambió o no coincide. Identifícalo de nuevo.',
  'patch.shaFailed':
    'El resultado del parche no superó la verificación SHA-256. No se intentó escribir.',
  'patch.changedBeforeBackup':
    'El firmware cambió antes de la copia de seguridad. Identifícalo de nuevo.',
  'patch.changedDuringConfirm':
    'El firmware cambió durante la confirmación. Identifícalo de nuevo.',
  'patch.verifyFailed':
    'Falló la verificación del firmware en 0x{addr}. Comprueba el bloque antes de reintentar.',

  /* ---- settings ---- */
  'settings.empty': 'El bloque de ajustes está vacío. Variante sin cambios.',
  'settings.layout': 'Estructura de ajustes no reconocida. Variante sin cambios.',
  'settings.select': 'Selecciona una variante de ajustes.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Leyendo el bloque {number} de {total} · 0x{addr}',
  'progress.writingBlock': 'Escribiendo el bloque {number} de {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Decodificando {target:acc}…',
  'progress.decodingSettings': 'Decodificando los ajustes…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Cancelado. No se escribió ningún bloque.',
  'result.skippedApp': 'Aplicación en ejecución omitida en 0x{active}.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Todos los demás bloques ya coinciden. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Bloques escritos y verificados: {count} de {total}. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Ajustes: {error}',
  'read.plainAdded': 'Imágenes para un LPC4330 normal con el firmware {version} añadidas (plain-lpc4330/ en el ZIP).',
  'read.plainUnknown': 'No hay imágenes para un LPC4330 normal: firmware desconocido.',
  'read.plainFailed': 'No se crearon las imágenes para un LPC4330 normal. Consulte notes.txt en el ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Esa variante aún no está disponible. No se escribió nada.',
  'patchOption.rate': 'Fotogramas por segundo',
  'patchOption.tempEvery': 'Fotograma de temperatura cada',
  'patchOption.tempFrom': 'Fotograma de temperatura a partir de',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 captura',
  'patchChoice.captures': '{value} capturas',
  'patchChoice.stock': 'original: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Firmware original',
  'patchEffect.rate': 'Una imagen cada {ms} ms ({fps} por segundo) entre fotogramas de temperatura.',
  'patchEffect.rateOnly': 'Una imagen cada {ms} ms ({fps} por segundo).',
  'patchEffect.temperature': 'Un fotograma de temperatura cada {seconds} s, a partir de {captures} de cada {loop} capturas. No se muestra: unas {lost} imágenes por segundo menos.',
  'patchEffect.stockTiming': 'Temporización de captura original: sin desfase de temperatura.',
  'patchEffect.offset3101': 'Las temperaturas se leen unos 0,9 °C más altas que con el original. Medido en una HT-201: con una pausa más corta antes de cada captura, la lectura de la temperatura propia de la cámara sale más baja. No se sabe cuál de las lecturas es la correcta.',
  'patchEffect.offset141224': 'Las temperaturas se leen unos 0,4 °C más altas que con el original. Medido en una placa de pruebas con la calibración de una Seek Scan; no medido en una HT-18.',
  'patchEffect.shutterLess': 'Las calibraciones con el obturador llegan algo menos a menudo (tras 49/113/177/273 capturas en lugar de 33/97/161/257; p. ej., cada 4,45 s en lugar de 3,82 s a 25 fps en los primeros minutos).',
  'patchEffect.fetchWindow': 'La app tiene menos tiempo para recoger cada fotograma (unos 7 ms en lugar de unos 15 ms), así que un teléfono u ordenador ocupado pierde algunos fotogramas más (en el Mac de pruebas, 5-9 de 800).',
  'patchEffect.oneCapture': 'Una imagen más por cada fotograma de temperatura; temperaturas algo más ruidosas (el original ya usa una sola captura para la mayoría de los píxeles).',
  'patchNote.sdk1412': 'En una HT-18 real, el SDK toma todas las temperaturas de los fotogramas de temperatura (su ajuste de fábrica en la flash en 0x14020440 es 5).',
  'patchStatus.unavailable': 'Aún no disponible',
  'patchStatus.both': 'Probado en el emulador y en una cámara ({camera})',
  'patchStatus.emulator': 'Probado en el emulador, aún no en una cámara',
  'patchStatus.camera': 'Probado en una cámara ({camera})',
  'patchStatus.untested': 'Aún sin probar',
} as const satisfies Translation<'core', 'es'>;
