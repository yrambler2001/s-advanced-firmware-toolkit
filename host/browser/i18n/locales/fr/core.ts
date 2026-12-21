/**
 * Namespace `core`, Français (fr), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Saisissez un offset ou une adresse flash en hexadécimal.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Utilisez un offset aligné sur 64 Ko, de 0x000000 à 0x3f0000, ou son adresse flash.',
  'flash.crcReply': 'Réponse CRC de la flash inattendue.',
  'flash.mapUnexpected': 'Carte de la flash inattendue.',
  'flash.mapInvalid': 'Carte de la flash non valide.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Réponse de version du bootloader attendue.',
  'bootloader.startUnconfirmed':
    'Réponse inattendue. Le démarrage de l’application n’a pas été confirmé.',
  'app.versionReply': 'Réponse de version de l’application attendue.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Pour {target:acc}, il faut un bloc de 64 Ko avec {size} o encodés et un remplissage 0xff.',
  'image.headerBlank': 'L’en-tête de l’image encodée est vide.',
  'image.metadataMissing': 'Métadonnées de l’image manquantes.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Un marqueur de fin {magic} était attendu pour cette image. Vérifiez la destination et le fichier.',
  'image.encodedExpected': 'Une image encodée ou un bloc complet de 64 Ko était attendu.',
  'image.destination': 'Sélectionnez une destination d’écriture.',
  'image.backupRequired': 'Une écriture d’image exige une sauvegarde.',
  'image.fileSize': 'Sélectionnez un fichier de 1 à 65 536 octets.',
  'image.format': 'Sélectionnez un format d’entrée.',
  'image.type': 'Sélectionnez un type d’image.',
  'image.encodeSize': 'Choisissez une image de 1 à 65 024 octets.',
  'image.variantSize': 'La variante {variant} exige exactement {size} o.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Appareil USB déconnecté.',
  'usb.timeout': 'Le transfert USB a expiré.',
  'usb.headerTooLong': 'En-tête USB trop long.',
  'usb.lineEnding': 'Fin de ligne CRLF attendue.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Interface vendor 0 avec points de terminaison bulk 01 et 81 attendue.',
  'usb.sessionStart': 'Impossible de démarrer la session USB.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Échec de la synchronisation de la session USB.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Échec de la lecture USB : {status}.',
  'usb.uploadCancelled': 'Envoi USB annulé.',
  'usb.writeFailed': 'Échec de l’écriture USB : {written} sur {length} o ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command} : délai dépassé après {received} sur {size} o.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Utilisez une seule ligne de 127 octets UTF-8 au maximum.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'CRC32 du transfert manquant. Mettez l’application de l’appareil à jour en version 0.5 ou plus récente.',
  'download.header': 'Taille de téléchargement ou en-tête CRC32 inattendus.',
  'download.crcAt': 'CRC différent à 0x{addr}.',
  'download.crcFor': 'CRC différent pour {command}.',
  'download.readCommand': 'Commande de lecture attendue.',
  'upload.command': 'Commande d’encodage attendue.',
  'upload.size': 'Taille d’envoi inattendue.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Choisissez un fichier d’exactement 65 536 octets.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Le bloc de l’application en cours est en lecture seule.',
  'write.incomplete': 'Bloc de flash incomplet.',
  'write.disconnected': 'Appareil déconnecté avant l’écriture.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Échec du déverrouillage du bloc de démarrage.',
  'write.notReady': 'État « ready » attendu avant l’envoi dans la flash.',
  'write.notAcknowledged': 'Accusé d’écriture inattendu.',
  'write.uploadCrc':
    '0x{addr} : CRC de l’envoi différent avant l’effacement. Confirmez de nouveau pour réessayer.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Écriture à 0x{addr} non confirmée. Vérifiez le CRC {crc} avant de réessayer. {error}',
  'write.verifyFailed':
    'La vérification de l’écriture en flash a échoué à 0x{addr} : attendu {crc}, obtenu {actual}. Vérifiez le bloc et confirmez avant de réessayer.',
  'write.bootLayout': 'Organisation inattendue de la chaîne de démarrage. Écriture annulée.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Choisissez une image flash brute d’exactement 4 Mo (4 194 304 octets).',
  'restore.incomplete': 'Image flash incomplète.',
  'restore.bootLayout': 'Organisation inattendue de la chaîne de démarrage.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Arrêt à 0x{addr} après {index} blocs vérifiés sur {total}. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Organisation inattendue de la chaîne de démarrage. Sauvegarde annulée.',
  'backup.headerBlank': 'L’en-tête du bootloader principal est vide. Sauvegarde annulée.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Octets de correctif non valides.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'La modification du firmware ne correspond pas à {offset}. Aucune écriture tentée.',
  'patch.decodedMismatch':
    'Le firmware décodé ne correspond pas à l’image à 0x{addr}. Correctifs désactivés.',
  'patch.changed': 'Le firmware a changé ou ne correspond pas. Identifiez-le de nouveau.',
  'patch.shaFailed':
    'Le résultat du correctif a échoué à la vérification SHA-256. Aucune écriture tentée.',
  'patch.changedBeforeBackup':
    'Le firmware a changé avant la sauvegarde. Identifiez-le de nouveau.',
  'patch.changedDuringConfirm':
    'Le firmware a changé pendant la confirmation. Identifiez-le de nouveau.',
  'patch.verifyFailed':
    'La vérification du firmware a échoué à 0x{addr}. Vérifiez le bloc avant de réessayer.',

  /* ---- settings ---- */
  'settings.empty': 'Le bloc de paramètres est vide. Variante inchangée.',
  'settings.layout': 'Organisation des paramètres non reconnue. Variante inchangée.',
  'settings.select': 'Sélectionnez une variante de paramètres.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Lecture du bloc {number} sur {total} · 0x{addr}',
  'progress.writingBlock': 'Écriture du bloc {number} sur {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Décodage {target:gen}…',
  'progress.decodingSettings': 'Décodage des paramètres…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Annulé. Aucun bloc écrit.',
  'result.skippedApp': 'Application en cours ignorée à 0x{active}.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Tous les autres blocs correspondent déjà. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Blocs écrits et vérifiés : {count} sur {total}. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target} : {error}',
  'read.settingsFailed': 'Paramètres : {error}',
  'read.plainAdded': 'Images pour un LPC4330 standard avec le firmware {version} ajoutées (plain-lpc4330/ dans le ZIP).',
  'read.plainUnknown': 'Aucune image pour un LPC4330 standard : firmware inconnu.',
  'read.plainFailed': 'Images pour un LPC4330 standard non créées. Voir notes.txt dans le ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Cette variante n’est pas encore disponible. Rien n’a été écrit.',
  'patchOption.rate': 'Fréquence d’images',
  'patchOption.tempEvery': 'Image de température toutes les',
  'patchOption.tempFrom': 'Image de température à partir de',
  'patchChoice.fps': '{value} i/s',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 capture',
  'patchChoice.captures': '{value} captures',
  'patchChoice.stock': 'd’origine : {choice}',
  'patchVariant.pick': '{option} : {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Firmware d’origine',
  'patchEffect.rate': 'Une image toutes les {ms} ms ({fps} par seconde) entre les images de température.',
  'patchEffect.rateOnly': 'Une image toutes les {ms} ms ({fps} par seconde).',
  'patchEffect.temperature': 'Une image de température toutes les {seconds} s, à partir de {captures} captures sur {loop}. Elle n’est pas affichée : environ {lost} images par seconde en moins.',
  'patchEffect.stockTiming': 'Cadence de capture d’origine : pas de décalage de température.',
  'patchEffect.offset3101': 'Les températures sont lues environ 0,9 °C plus haut qu’avec l’origine. Mesuré sur une HT-201 : avec une pause plus courte avant chaque capture, la mesure de la température propre de la caméra sort plus basse. On ne sait pas quelle mesure est la bonne.',
  'patchEffect.offset141224': 'Les températures sont lues environ 0,4 °C plus haut qu’avec l’origine. Mesuré sur une carte de test avec l’étalonnage d’une Seek Scan ; pas mesuré sur une HT-18.',
  'patchEffect.shutterLess': 'Les étalonnages à l’obturateur viennent un peu moins souvent (après 49/113/177/273 captures au lieu de 33/97/161/257 ; par ex. toutes les 4,45 s au lieu de 3,82 s à 25 i/s dans les premières minutes).',
  'patchEffect.fetchWindow': 'L’application a moins de temps pour récupérer chaque image (environ 7 ms au lieu d’environ 15 ms) : un téléphone ou un ordinateur occupé perd donc quelques images de plus (sur le Mac du banc, 5 à 9 sur 800).',
  'patchEffect.oneCapture': 'Une image de plus par image de température ; températures un peu plus bruitées (l’origine utilise déjà une seule capture pour la plupart des pixels).',
  'patchNote.sdk1412': 'Sur une vraie HT-18, le SDK prend toutes les températures dans les images de température (son réglage d’usine en flash à 0x14020440 vaut 5).',
  'patchStatus.unavailable': 'Pas encore disponible',
  'patchStatus.both': 'Testé dans l’émulateur et sur une caméra ({camera})',
  'patchStatus.emulator': 'Testé dans l’émulateur, pas encore sur une caméra',
  'patchStatus.camera': 'Testé sur une caméra ({camera})',
  'patchStatus.untested': 'Pas encore testé',
} as const satisfies Translation<'core', 'fr'>;
