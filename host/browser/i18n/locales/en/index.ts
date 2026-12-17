/**
 * English: the source language, bundled with the page. Every other language
 * is checked against this one (see ../../types.ts) and falls back to it key by
 * key. One file per namespace, so the agents filling different areas never
 * edit the same file.
 */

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

export const en = {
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
} as const;

export default en;
