/**
 * The sentences the page says in its dialogs, notices and status lines that a run of the page cannot all
 * reach (the Electron mock board has no patchable firmware and no encoder), against the English they had
 * before they moved into the dictionaries. A dictionary edit that rewords one fails here.
 */

import { describe, expect, it } from 'vitest';
import { targetNameRef, targetWordsRef } from '@/lib/target-names';
import { t, tEnglish } from './store';

describe('the English of the sentences the page builds', () => {
  it('the unsupported-browser notice', () => {
    expect(t('shared:unsupported.noWebusb')).toBe(
      'WebUSB is unavailable. Try Chrome on Android or Chrome or Edge on desktop.',
    );
    expect(t('shared:unsupported.insecure')).toBe(
      'USB access requires HTTPS or localhost. On Android, open the HTTPS page in Chrome.',
    );
  });

  it('starting the app', () => {
    const params = { connect: t('app:connect.connect'), id: 'cafe:4111' };
    expect(t('bootloader:startApp.detail', { address: '0x143e0000' })).toBe(
      'Run the image installed at 0x143e0000? USB will disconnect. No flash will be written.',
    );
    expect(tEnglish('bootloader:startApp.accepted', params)).toBe(
      'Bootloader accepted the start command. Wait for USB to reconnect, then choose Connect device and select the app (cafe:4111).',
    );
    expect(tEnglish('bootloader:startApp.disconnected', params)).toBe(
      'USB disconnected before startup was confirmed. Wait for USB to reconnect, then choose Connect device and select the app (cafe:4111).',
    );
    expect(t('bootloader:status.app', { commands: 'Commands', reset: 'Reset' })).toBe(
      'The app is running. Use Commands → Reset to return to the bootloader.',
    );
  });

  it('the patch tab', () => {
    const firmware = targetNameRef('firmware');
    const params = { version: '3.10.1.25', variant: 'Frame rate: 18 fps', addr: '14030000', crc: '1234abcd', target: firmware };
    expect(t('patch:apply.confirm', params)).toBe(
      'Write 3.10.1.25 with Frame rate: 18 fps at 0x14030000 (CRC 1234abcd)? Only Firmware 1 will change. A backup will download before writing. Keep power connected.',
    );
    expect(t('patch:restore.confirm', params)).toBe(
      'Write the stock 3.10.1.25 firmware at 0x14030000 (CRC 1234abcd)? Only Firmware 1 will change. A backup will download before writing. Keep power connected.',
    );
    expect(t('patch:result.variant', { version: 'V', variant: 'X' })).toBe('V · Modified firmware verified: X.');
    expect(t('patch:result.stock', { version: 'V' })).toBe('V · Stock firmware verified.');
    expect(t('patch:compare.hint', { compare: 'Compare all variants' })).toBe('To see how each variant uses the sensor’s captures over time, open Compare all variants.');
    expect(t('patch:title', { target: 'Firmware 1' })).toBe('Firmware 1 · <address/>');
  });

  it('the write confirmations', () => {
    const params = {
      source: t('images:write.sourceDevice'),
      file: 'a.bin',
      addr: '14030000',
      crc: 'c0ffee00',
    };
    expect(t('images:write.confirm', params)).toBe(
      'Device-encoded file: “a.bin”. Replace the entire 64 KiB block at 0x14030000 (CRC c0ffee00). A backup of the current block will download before writing. Keep power connected.',
    );
    expect(t('images:write.confirmTrailer', { ...params, trailer: 'CODE' })).toBe(
      'Device-encoded file: “a.bin”. Replace the entire 64 KiB block at 0x14030000 (CRC c0ffee00). The CODE trailer uses reference metadata. A backup of the current block will download before writing. Keep power connected.',
    );
    expect(t('images:write.sourcePre')).toBe('Pre-encoded');
    expect(t('images:write.title', { target: targetWordsRef('bootloader') })).toBe(
      'Write backed-up bootloader',
    );
    expect(
      t('images:write.detail', {
        main: targetNameRef('main-bootloader'),
        backedUp: targetNameRef('bootloader'),
      }),
    ).toBe(
      'Main bootloader replaces the active boot block. A bad write can disable USB recovery. Backed-up bootloader only replaces the backup. Use files for this device and destination, not firmware updates.',
    );
    expect(
      t('images:backup.confirm', { source: '14000000', addr: '143f0000', crc: 'c0ffee00' }),
    ).toBe(
      'Copy all 64 KiB from 0x14000000 to 0x143f0000 (CRC c0ffee00)? This may replace the original factory bootloader backup with a jump stub. The previous backup will download before writing. Keep power connected.',
    );
  });

  it('restoring all flash says "blocks" for one block too, as it always has', () => {
    const params = { file: 'all.bin', active: '143e0000' };
    const rest =
      '“all.bin”? The running app at 0x143e0000 will be preserved. Even blank blocks in the file will replace existing data. A full backup will download before writing. Keep power connected. Changes cannot be rolled back automatically.';
    expect(t('flash:restore.confirm', { count: 1, ...params })).toBe(
      'Replace 1 changed 64 KiB blocks with ' + rest,
    );
    expect(t('flash:restore.confirm', { count: 63, ...params })).toBe(
      'Replace 63 changed 64 KiB blocks with ' + rest,
    );
    expect(t('flash:restore.bootConfirm', { addresses: '0x1, 0x2' })).toBe(
      'This will also replace 0x1, 0x2. A bad image or interrupted write can disable USB recovery and require J-Link.',
    );
  });

  it('a read with problems', () => {
    expect(t('commands:read.partial')).toBe('Partial ZIP download requested. See errors.txt.');
    expect(t('commands:read.partialNotice', { errors: 'a; b' })).toBe('Partial ZIP: a; b');
    expect(tEnglish('settings:result.detected', { variant: '1', size: 128 })).toBe(
      'Detected variant 1 · 128 bytes in flash.',
    );
  });
});
