/**
 * Français (fr): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed with "vous", as in seek's fr; buttons are infinitives, « … » (no-break spaces inside) go around button and tab names inside a sentence; a no-break space stands before : ; ? ! and between a number and its unit (Ko, Mo, o). Key slots are "logement" (seek's "emplacement" is a firmware bank); patch is "correctif" as in seek; encode/decode are encoder/décoder (not seek's déchiffrer); USB recovery is "récupération USB", the flash Restore "restauration".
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

const fr: Dictionary = {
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

export default fr;
