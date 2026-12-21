/**
 * Namespace `core`, Italiano (it), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Inserisci un offset o un indirizzo flash in esadecimale.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Usa un offset allineato a 64 KB, da 0x000000 a 0x3f0000, oppure il suo indirizzo flash.',
  'flash.crcReply': 'Risposta CRC della flash inattesa.',
  'flash.mapUnexpected': 'Mappa della flash inattesa.',
  'flash.mapInvalid': 'Mappa della flash non valida.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Era attesa una risposta con la versione del bootloader.',
  'bootloader.startUnconfirmed': 'Risposta inattesa. L’avvio dell’app non è stato confermato.',
  'app.versionReply': 'Era attesa una risposta con la versione dell’app.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Per {target:acc} serve un blocco da 64 KB con {size} B codificati e riempimento 0xff.',
  'image.headerBlank': 'L’intestazione dell’immagine codificata è vuota.',
  'image.metadataMissing': 'Metadati dell’immagine mancanti.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Per questa immagine era atteso un marcatore finale {magic}. Controlla la destinazione e il file.',
  'image.encodedExpected': 'Era attesa un’immagine codificata o un blocco completo da 64 KB.',
  'image.destination': 'Seleziona una destinazione di scrittura.',
  'image.backupRequired': 'La scrittura di un’immagine richiede un backup.',
  'image.fileSize': 'Seleziona un file da 1 a 65.536 byte.',
  'image.format': 'Seleziona un formato di ingresso.',
  'image.type': 'Seleziona un tipo di immagine.',
  'image.encodeSize': 'Scegli un’immagine da 1 a 65.024 byte.',
  'image.variantSize': 'La variante {variant} richiede esattamente {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Dispositivo USB scollegato.',
  'usb.timeout': 'Trasferimento USB scaduto.',
  'usb.headerTooLong': 'Intestazione USB troppo lunga.',
  'usb.lineEnding': 'Era atteso un fine riga CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Era attesa l’interfaccia vendor 0 con endpoint bulk 01 e 81.',
  'usb.sessionStart': 'Impossibile avviare la sessione USB.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Sincronizzazione della sessione USB non riuscita.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Lettura USB non riuscita: {status}.',
  'usb.uploadCancelled': 'Invio USB annullato.',
  'usb.writeFailed': 'Scrittura USB non riuscita: {written} di {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: tempo scaduto dopo {received} di {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Usa una sola riga di al massimo 127 byte UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'CRC32 del trasferimento mancante. Aggiorna l’app del dispositivo alla versione 0.5 o successiva.',
  'download.header': 'Dimensione o intestazione CRC32 del download inattesa.',
  'download.crcAt': 'CRC non corrispondente a 0x{addr}.',
  'download.crcFor': 'CRC non corrispondente per {command}.',
  'download.readCommand': 'Era atteso un comando di lettura.',
  'upload.command': 'Era atteso un comando di codifica.',
  'upload.size': 'Dimensione dell’invio inattesa.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Scegli un file di esattamente 65.536 byte.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Il blocco dell’app in esecuzione è di sola lettura.',
  'write.incomplete': 'Blocco di flash incompleto.',
  'write.disconnected': 'Dispositivo scollegato prima della scrittura.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Sblocco del blocco di avvio non riuscito.',
  'write.notReady': 'Era atteso «ready» prima dell’invio nella flash.',
  'write.notAcknowledged': 'Conferma di scrittura inattesa.',
  'write.uploadCrc':
    '0x{addr}: CRC dell’invio non corrispondente prima della cancellazione. Conferma di nuovo per riprovare.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Scrittura a 0x{addr} non confermata. Controlla il CRC {crc} prima di riprovare. {error}',
  'write.verifyFailed':
    'Verifica della scrittura in flash non riuscita a 0x{addr}: atteso {crc}, ottenuto {actual}. Controlla il blocco e conferma prima di riprovare.',
  'write.bootLayout': 'Struttura inattesa della catena di avvio. Scrittura annullata.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Scegli un’immagine flash grezza di esattamente 4 MB (4.194.304 byte).',
  'restore.incomplete': 'Immagine flash incompleta.',
  'restore.bootLayout': 'Struttura inattesa della catena di avvio.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Interrotto a 0x{addr} dopo {index} blocchi verificati su {total}. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Struttura inattesa della catena di avvio. Backup annullato.',
  'backup.headerBlank': 'L’intestazione del bootloader principale è vuota. Backup annullato.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Byte della patch non validi.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'Modifica del firmware non corrispondente a {offset}. Nessuna scrittura tentata.',
  'patch.decodedMismatch':
    'Il firmware decodificato non corrisponde all’immagine a 0x{addr}. Applicazione delle patch disabilitata.',
  'patch.changed': 'Il firmware è cambiato o non corrisponde. Identificalo di nuovo.',
  'patch.shaFailed':
    'Il risultato della patch non ha superato la verifica SHA-256. Nessuna scrittura tentata.',
  'patch.changedBeforeBackup': 'Il firmware è cambiato prima del backup. Identificalo di nuovo.',
  'patch.changedDuringConfirm':
    'Il firmware è cambiato durante la conferma. Identificalo di nuovo.',
  'patch.verifyFailed':
    'Verifica del firmware non riuscita a 0x{addr}. Controlla il blocco prima di riprovare.',

  /* ---- settings ---- */
  'settings.empty': 'Il blocco delle impostazioni è vuoto. Variante invariata.',
  'settings.layout': 'Struttura delle impostazioni non riconosciuta. Variante invariata.',
  'settings.select': 'Seleziona una variante delle impostazioni.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Lettura del blocco {number} di {total} · 0x{addr}',
  'progress.writingBlock': 'Scrittura del blocco {number} di {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Decodifica {target:gen}…',
  'progress.decodingSettings': 'Decodifica delle impostazioni…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Annullato. Nessun blocco scritto.',
  'result.skippedApp': 'App in esecuzione saltata a 0x{active}.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Tutti gli altri blocchi corrispondono già. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Blocchi scritti e verificati: {count} di {total}. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Impostazioni: {error}',
  'read.plainAdded': 'Immagini per un LPC4330 standard con il firmware {version} aggiunte (plain-lpc4330/ nello ZIP).',
  'read.plainUnknown': 'Nessuna immagine per un LPC4330 standard: firmware sconosciuto.',
  'read.plainFailed': 'Immagini per un LPC4330 standard non create. Vedi notes.txt nello ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Questa variante non è ancora disponibile. Nulla è stato scritto.',
  'patchOption.rate': 'Frequenza fotogrammi',
  'patchOption.tempEvery': 'Fotogramma di temperatura ogni',
  'patchOption.tempFrom': 'Fotogramma di temperatura da',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 acquisizione',
  'patchChoice.captures': '{value} acquisizioni',
  'patchChoice.stock': 'originale: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Firmware originale',
  'patchEffect.rate': 'Un’immagine ogni {ms} ms ({fps} al secondo) tra i fotogrammi di temperatura.',
  'patchEffect.rateOnly': 'Un’immagine ogni {ms} ms ({fps} al secondo).',
  'patchEffect.temperature': 'Un fotogramma di temperatura ogni {seconds} s, da {captures} acquisizioni su {loop}. Non viene mostrato: circa {lost} immagini al secondo in meno.',
  'patchEffect.stockTiming': 'Tempi di acquisizione originali: nessuno scostamento di temperatura.',
  'patchEffect.offset3101': 'Le temperature risultano circa 0,9 °C più alte che con l’originale. Misurato su una HT-201: con una pausa più breve prima di ogni acquisizione, la lettura della temperatura interna della fotocamera risulta più bassa. Non si sa quale lettura sia corretta.',
  'patchEffect.offset141224': 'Le temperature risultano circa 0,4 °C più alte che con l’originale. Misurato su una scheda di prova con la calibrazione di una Seek Scan; non misurato su una HT-18.',
  'patchEffect.shutterLess': 'Le calibrazioni con l’otturatore arrivano un po’ meno spesso (dopo 49/113/177/273 acquisizioni invece di 33/97/161/257; ad es. ogni 4,45 s invece di 3,82 s a 25 fps nei primi minuti).',
  'patchEffect.fetchWindow': 'L’app ha meno tempo per prelevare ogni fotogramma (circa 7 ms invece di circa 15 ms), quindi un telefono o un computer occupato perde qualche fotogramma in più (sul Mac del banco, 5-9 su 800).',
  'patchEffect.oneCapture': 'Un’immagine in più per ogni fotogramma di temperatura; temperature leggermente più rumorose (l’originale usa già una sola acquisizione per la maggior parte dei pixel).',
  'patchNote.sdk1412': 'Su una vera HT-18 l’SDK prende ogni temperatura dai fotogrammi di temperatura (la sua impostazione di fabbrica nella flash a 0x14020440 è 5).',
  'patchStatus.unavailable': 'Non ancora disponibile',
  'patchStatus.both': 'Testato nell’emulatore e su una fotocamera ({camera})',
  'patchStatus.emulator': 'Testato nell’emulatore, non ancora su una fotocamera',
  'patchStatus.camera': 'Testato su una fotocamera ({camera})',
  'patchStatus.untested': 'Non ancora testato',
} as const satisfies Translation<'core', 'it'>;
