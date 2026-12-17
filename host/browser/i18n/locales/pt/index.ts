/**
 * Portuguese (pt): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". European Portuguese (pt-PT) as in seek's pt: the reader is addressed with the formal imperative (use, escolha); «…» go around button and tab names inside a sentence; numbers are grouped with a no-break space (65 536) and joined to their unit (KB, MB, B) with one; the ellipsis is attached ("A conectar…"). Key slots are "compartimento" (seek's "ranhura" is a firmware bank); the app is "aplicação"; encode/decode are codificar/descodificar (not seek's desencriptar); USB recovery is "recuperação por USB", the flash Restore "restauro".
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

const pt: Dictionary = {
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

export default pt;
