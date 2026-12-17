/**
 * Slovenščina (sl): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed formally (vikanje) with the plural imperative, buttons are in the singular imperative, as in seek's sl; „…“ go around button and tab names inside a sentence; numbers are grouped with a no-break space (65 536) and joined to their unit (KB, MB, B) with one; a one-letter preposition or conjunction is joined to the next word with a no-break space; the ellipsis is attached. Seek's words: vdelana programska oprema, zagonski nalagalnik, slika, varnostna kopija, popravek, bliskovni pomnilnik, ključ; key slots are "shramba" (seek's "reža" is a firmware bank); encode/decode are kodirati/dekodirati (not seek's dešifrirati); USB recovery is "reševanje prek USB" (the flash Restore is "obnovitev", seek's word). Names are declined (nom, gen, dat, acc, ins, loc); a negated verb takes the genitive; the dual has its own plural form.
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

const sl: Dictionary = {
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

export default sl;
