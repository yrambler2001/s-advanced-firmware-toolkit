/**
 * Eesti (et): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed with the polite plural imperative ("Kasutage", as in seek's et) in sentences and the singular imperative on buttons (Ühenda seade, Loobu); „…“ go around button and tab names inside a sentence; numbers are grouped with a no-break space (65 536) and joined to their unit (KB, MB, B) with one; the ellipsis is attached. Names are declined with the Estonian case suffixes (gen, par, ill, ine, ela, all, ade, abl, tra, ter, ess, abe, com), lower case in a sentence; the attribute of "peamine alglaadur" stays in the genitive before ter, ess, abe, com. Seek's words: püsivara, alglaadur, varukoopia, kujutis, paik, välkmälu, rakendus, plokk; key slots are "hoidla" (seek's "pesa" is a firmware bank); encode/decode are kodeerida/dekodeerida (not seek's dekrüptida); USB recovery is "päästerežiim" (the flash Restore is "taastamine").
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

const et: Dictionary = {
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

export default et;
