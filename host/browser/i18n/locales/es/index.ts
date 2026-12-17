/**
 * Español (es): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed with "tú" and the imperative, as in seek's es; «…» go around button and tab names inside a sentence; questions have the opening ¿; numbers are grouped with a no-break space (65 536) and joined to their unit (KB, MB, B) with one. Key slots are "alojamiento" (seek's "ranura" is a firmware bank); the app is "aplicación"; encode/decode are codificar/decodificar (not seek's descifrar); USB recovery is "recuperación por USB", the flash Restore "restauración".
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

const es: Dictionary = {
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

export default es;
