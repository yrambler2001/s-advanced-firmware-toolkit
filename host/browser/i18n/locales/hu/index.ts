/**
 * Magyar (hu): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed formally in the third person ("Használja", "Válassza") in sentences; buttons are nouns (Eszköz csatlakoztatása, Mégse); „…” go around button and tab names inside a sentence; numbers are grouped with a no-break space (65 536) and joined to their unit (KB, MB, B) with one ("64 KB-os"); the ellipsis is attached. Names carry their article and suffix in the case forms (nom, acc, dat, ins, ine, ill, ela, sup, sub, del, ade, all, abl, tra, ter, ess, cau), with per-number forms: az 1-es firmware, a 2-es firmware, a 3-as firmware, az 1-es beállításváltozat, a 2-es beállításváltozat. No template writes "a"/"az" before a name, a button name, a file name or a patch name. Button names inside guide.step3 and guide.step4 carry their article (az Eszköz csatlakoztatása, az Alkalmazás indítása, a Bootloader(Dev)) because the labels are fixed in this file. Seek's words: firmware, bootloader, mentés, lemezkép, patch, flash, visszaállítás (flash Restore); key slots are "kulcstár" (seek's "slot" is a firmware bank); encode/decode are kódolás/dekódolás (not seek's titkosítás/visszafejtés); USB recovery is "USB-helyreállítás" against the flash "visszaállítás".
 */

import type { Dictionary } from '../../types';
import app from './app';
import bootloader from './bootloader';
import commands from './commands';
import common from './common';
import core from './core';
import flash from './flash';
import images from './images';
import patch from './patch';
import settings from './settings';
import shared from './shared';

const hu: Dictionary = {
  common,
  app,
  core,
  shared,
  commands,
  images,
  settings,
  flash,
  patch,
  bootloader,
};

export default hu;
