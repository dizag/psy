import * as bg from './phrases/bg.js';
import * as en from './phrases/en.js';
import * as fr from './phrases/fr.js';
import { createMatcher } from './matchReply.js';
import { createScript } from './script.js';

/** Какво казва и какво разбира водещият на всеки език: {script, matchReply}. */
const BOOKS = Object.fromEntries(Object.entries({ bg, en, fr }).map(([language, { lines, vocabulary }]) =>
  [language, { script: createScript(lines), matchReply: createMatcher(vocabulary) }]));

export const phrasebookFor = language => BOOKS[language];
