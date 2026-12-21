/**
 * Namespace `core`, Portuguese (pt), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Introduza um deslocamento ou um endereço hexadecimal da flash.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Use um deslocamento alinhado a 64 KB, de 0x000000 a 0x3f0000, ou o respetivo endereço na flash.',
  'flash.crcReply': 'Resposta de CRC da flash inesperada.',
  'flash.mapUnexpected': 'Mapa da flash inesperado.',
  'flash.mapInvalid': 'Mapa da flash inválido.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Era esperada uma resposta com a versão do bootloader.',
  'bootloader.startUnconfirmed': 'Resposta inesperada. O arranque da aplicação não foi confirmado.',
  'app.versionReply': 'Era esperada uma resposta com a versão da aplicação.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target:ins} exige um bloco de 64 KB com {size} B codificados e preenchimento 0xff.',
  'image.headerBlank': 'O cabeçalho da imagem codificada está em branco.',
  'image.metadataMissing': 'Faltam os metadados da imagem.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Era esperado um marcador final {magic} nesta imagem. Verifique o destino e o ficheiro.',
  'image.encodedExpected': 'Era esperada uma imagem codificada ou um bloco completo de 64 KB.',
  'image.destination': 'Selecione um destino de escrita.',
  'image.backupRequired': 'A escrita de uma imagem exige uma cópia de segurança.',
  'image.fileSize': 'Selecione um ficheiro de 1 a 65 536 bytes.',
  'image.format': 'Selecione um formato de entrada.',
  'image.type': 'Selecione um tipo de imagem.',
  'image.encodeSize': 'Escolha uma imagem de 1 a 65 024 bytes.',
  'image.variantSize': 'A variante {variant} exige exatamente {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Dispositivo USB desconectado.',
  'usb.timeout': 'A transferência USB excedeu o tempo limite.',
  'usb.headerTooLong': 'Cabeçalho USB demasiado longo.',
  'usb.lineEnding': 'Era esperado um fim de linha CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Era esperada a interface vendor 0 com os endpoints bulk 01 e 81.',
  'usb.sessionStart': 'Não foi possível iniciar a sessão USB.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Falha na sincronização da sessão USB.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Falha na leitura USB: {status}.',
  'usb.uploadCancelled': 'Envio USB cancelado.',
  'usb.writeFailed': 'Falha na escrita USB: {written} de {length} bytes ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: tempo limite excedido após {received} de {size} bytes.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Use uma única linha com, no máximo, 127 bytes UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Falta o CRC32 da transferência. Atualize a aplicação do dispositivo para a versão 0.5 ou posterior.',
  'download.header': 'Tamanho da transferência ou cabeçalho CRC32 inesperado.',
  'download.crcAt': 'CRC divergente em 0x{addr}.',
  'download.crcFor': 'CRC divergente em {command}.',
  'download.readCommand': 'Era esperado um comando de leitura.',
  'upload.command': 'Era esperado um comando de codificação.',
  'upload.size': 'Tamanho do envio inesperado.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Escolha um ficheiro com exatamente 65 536 bytes.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'O bloco da aplicação em execução é só de leitura.',
  'write.incomplete': 'Bloco de flash incompleto.',
  'write.disconnected': 'Dispositivo desconectado antes da escrita.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Falha ao desbloquear o bloco de arranque.',
  'write.notReady': 'Era esperado o estado «pronto» antes do envio para a flash.',
  'write.notAcknowledged': 'Confirmação de escrita inesperada.',
  'write.uploadCrc':
    '0x{addr}: CRC do envio divergente antes de apagar. Confirme de novo para tentar outra vez.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Escrita em 0x{addr} não confirmada. Verifique o CRC {crc} antes de tentar de novo. {error}',
  'write.verifyFailed':
    'Falha na verificação da escrita na flash em 0x{addr}: esperado {crc}, obtido {actual}. Verifique o bloco e confirme antes de tentar de novo.',
  'write.bootLayout': 'Estrutura da cadeia de arranque inesperada. Escrita cancelada.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Escolha uma imagem em bruto da flash com exatamente 4 MB (4 194 304 bytes).',
  'restore.incomplete': 'Imagem da flash incompleta.',
  'restore.bootLayout': 'Estrutura da cadeia de arranque inesperada.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Interrompido em 0x{addr} após {index} de {total} blocos verificados. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Estrutura da cadeia de arranque inesperada. Cópia de segurança cancelada.',
  'backup.headerBlank':
    'O cabeçalho do bootloader principal está em branco. Cópia de segurança cancelada.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Bytes do patch inválidos.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'A alteração do firmware não corresponde em {offset}. Não foi tentada nenhuma escrita.',
  'patch.decodedMismatch':
    'O firmware descodificado não corresponde à imagem em 0x{addr}. Aplicação de patches desativada.',
  'patch.changed': 'O firmware foi alterado ou não corresponde. Identifique-o de novo.',
  'patch.shaFailed':
    'O resultado do patch falhou a verificação SHA-256. Não foi tentada nenhuma escrita.',
  'patch.changedBeforeBackup':
    'O firmware foi alterado antes da cópia de segurança. Identifique-o de novo.',
  'patch.changedDuringConfirm':
    'O firmware foi alterado durante a confirmação. Identifique-o de novo.',
  'patch.verifyFailed':
    'Falha na verificação do firmware em 0x{addr}. Verifique o bloco antes de tentar de novo.',

  /* ---- settings ---- */
  'settings.empty': 'O bloco de definições está vazio. Variante inalterada.',
  'settings.layout': 'Estrutura de definições não reconhecida. Variante inalterada.',
  'settings.select': 'Selecione uma variante das definições.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'A ler o bloco {number} de {total} · 0x{addr}',
  'progress.writingBlock': 'A escrever o bloco {number} de {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'A descodificar {target:acc}…',
  'progress.decodingSettings': 'A descodificar as definições…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Cancelado. Nenhum bloco foi escrito.',
  'result.skippedApp': 'Aplicação em execução ignorada em 0x{active}.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Todos os outros blocos já correspondem. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Escritos e verificados: {count} de {total} blocos. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Definições: {error}',
  'read.plainAdded': 'Imagens para um LPC4330 normal com o firmware {version} adicionadas (plain-lpc4330/ no ZIP).',
  'read.plainUnknown': 'Sem imagens para um LPC4330 normal: firmware desconhecido.',
  'read.plainFailed': 'As imagens para um LPC4330 normal não foram criadas. Veja notes.txt no ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Essa variante ainda não está disponível. Nada foi gravado.',
  'patchOption.rate': 'Taxa de quadros',
  'patchOption.tempEvery': 'Quadro de temperatura a cada',
  'patchOption.tempFrom': 'Quadro de temperatura a partir de',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 captura',
  'patchChoice.captures': '{value} capturas',
  'patchChoice.stock': 'original: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Firmware original',
  'patchEffect.rate': 'Uma imagem a cada {ms} ms ({fps} por segundo) entre quadros de temperatura.',
  'patchEffect.rateOnly': 'Uma imagem a cada {ms} ms ({fps} por segundo).',
  'patchEffect.temperature': 'Um quadro de temperatura a cada {seconds} s, a partir de {captures} de cada {loop} capturas. Não é mostrado: cerca de {lost} imagens por segundo a menos.',
  'patchEffect.stockTiming': 'Tempo de captura original: sem desvio de temperatura.',
  'patchEffect.offset3101': 'As temperaturas leem cerca de 0,9 °C acima do original. Medido em uma HT-201: com uma pausa mais curta antes de cada captura, a leitura da temperatura da própria câmera sai mais baixa. Não se sabe qual leitura está correta.',
  'patchEffect.offset141224': 'As temperaturas leem cerca de 0,4 °C acima do original. Medido em uma placa de teste com a calibração de uma Seek Scan; não medido em uma HT-18.',
  'patchEffect.shutterLess': 'As calibrações com o obturador acontecem um pouco menos vezes (após 49/113/177/273 capturas em vez de 33/97/161/257; p. ex., a cada 4,45 s em vez de 3,82 s a 25 fps nos primeiros minutos).',
  'patchEffect.fetchWindow': 'O app tem menos tempo para buscar cada quadro (cerca de 7 ms em vez de cerca de 15 ms), então um celular ou computador ocupado perde alguns quadros a mais (no Mac de testes, 5-9 em 800).',
  'patchEffect.oneCapture': 'Uma imagem a mais por quadro de temperatura; temperaturas um pouco mais ruidosas (o original já usa uma única captura para a maioria dos pixels).',
  'patchNote.sdk1412': 'Numa HT-18 real, o SDK tira todas as temperaturas dos quadros de temperatura (a sua configuração de fábrica na flash em 0x14020440 é 5).',
  'patchStatus.unavailable': 'Ainda não disponível',
  'patchStatus.both': 'Testado no emulador e em uma câmera ({camera})',
  'patchStatus.emulator': 'Testado no emulador, ainda não em uma câmera',
  'patchStatus.camera': 'Testado em uma câmera ({camera})',
  'patchStatus.untested': 'Ainda não testado',
} as const satisfies Translation<'core', 'pt'>;
