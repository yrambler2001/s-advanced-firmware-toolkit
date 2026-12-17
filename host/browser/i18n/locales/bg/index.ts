/**
 * Български (bg): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed formally with the plural imperative, buttons are verbal nouns, as in seek's bg; „…“ go around button and tab names inside a sentence; numbers are grouped with a no-break space (65 536) and joined to their unit (КБ, МБ, Б) with one; the ellipsis is attached. Seek's words: фърмуер, буутлоудър, образ, резервно копие, пач, флаш памет, ключ, раздел, журнал; key slots are "хранилище" (seek's "слот" is a firmware bank); encode/decode are кодиране/декодиране (not seek's дешифриране); USB recovery is "аварийно възстановяване през USB" against the flash Restore "възстановяване" (seek's word). Names carry the article: nom the full article (subject), acc the short article (object, after a preposition), ins the nom with a capital.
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

const bg: Dictionary = {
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

export default bg;
