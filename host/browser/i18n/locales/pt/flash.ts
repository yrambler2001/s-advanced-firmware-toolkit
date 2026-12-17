/**
 * Namespace `flash`, Portuguese (pt), translated from the English source: the Flash tab.
 *
 * Owner: phase 2. Covers `Flash` in flash.tsx.
 *
 * For translators: see the header of common.ts for the words used all over the page. This tab works on the
 * device's whole flash memory (4 MiB = 64 blocks of 64 KiB): "block" is always a 64 KiB flash block. The
 * "running app" is the app the device is running now: its block is never written. Write sizes in KB/MB.
 */

import type { Translation } from '../../types';

export default {
  /* ---- read all ---- */
  /** Button: reads the whole flash into one file. Length-sensitive. */
  'readAll.button': 'Ler toda a flash (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Guarda os 64 blocos, incluindo a aplicação em execução, num único ficheiro verificado por CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Restaurar uma imagem em bruto de 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Ignora a aplicação em execução e os blocos que já correspondem. Tudo o resto, incluindo as definições e os blocos de arranque, pode ser substituído. Use uma cópia de segurança deste dispositivo.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Escrever toda a flash (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Comparação concluída. A aguardar confirmação.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Restauro interrompido. Consulte o erro para mais detalhes.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Escrever toda a flash',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Substituir {count} bloco alterado de 64 KB por «{file}»? A aplicação em execução em 0x{active} será preservada. Até os blocos em branco do ficheiro substituirão os dados existentes. Antes da escrita, será transferida uma cópia de segurança completa. Mantenha a alimentação ligada. As alterações não podem ser revertidas automaticamente.',
    many: 'Substituir {count} de blocos alterados de 64 KB por «{file}»? A aplicação em execução em 0x{active} será preservada. Até os blocos em branco do ficheiro substituirão os dados existentes. Antes da escrita, será transferida uma cópia de segurança completa. Mantenha a alimentação ligada. As alterações não podem ser revertidas automaticamente.',
    other:
      'Substituir {count} blocos alterados de 64 KB por «{file}»? A aplicação em execução em 0x{active} será preservada. Até os blocos em branco do ficheiro substituirão os dados existentes. Antes da escrita, será transferida uma cópia de segurança completa. Mantenha a alimentação ligada. As alterações não podem ser revertidas automaticamente.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Desbloquear blocos de arranque',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Isto também substituirá {addresses}. Uma imagem incorreta ou uma escrita interrompida pode desativar a recuperação por USB e exigir o J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Bloco de 64 KB · deslocamento / endereço da CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Escolha um bloco da flash',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Ler bloco',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Verificar CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'O bloco atual é transferido antes da escrita. O bloco da aplicação em execução é só de leitura.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Substituir o bloco inteiro',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Exige exatamente 65 536 bytes. Mantenha a alimentação ligada até a verificação terminar.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Rever escrita',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Escrever bloco',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Será apagado: {block}. Todos os 65 536 bytes serão substituídos por «{file}» (CRC {crc}). Antes da escrita, será transferida uma cópia de segurança do bloco atual. Mantenha a alimentação ligada.',
} as const satisfies Translation<'flash', 'pt'>;
