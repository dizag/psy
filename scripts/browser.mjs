// scripts/browser.mjs — Chromium за проверките: този на Playwright, а ако го няма,
// най-новият свален в кеша му.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const CACHE = process.env.HOME + '/Library/Caches/ms-playwright';
const INSIDE = 'chrome-headless-shell-mac-arm64/chrome-headless-shell';

function cached() {
  if (!fs.existsSync(CACHE)) return undefined;
  return fs.readdirSync(CACHE)
    .filter(name => name.startsWith('chromium_headless_shell-'))
    .sort((a, b) => b.split('-')[1] - a.split('-')[1])
    .map(name => path.join(CACHE, name, INSIDE))
    .find(file => fs.existsSync(file));
}

/** Къде е браузърът, за опциите на Playwright. */
function location() {
  const executablePath = cached();
  return !fs.existsSync(chromium.executablePath()) && executablePath ? { executablePath } : {};
}

export const launch = (options = {}) => chromium.launch({ ...location(), ...options });
/** С папка за профила: свалените модели остават в нея. */
export const launchWithProfile = (folder, options = {}) => (
  chromium.launchPersistentContext(folder, { ...location(), ...options }));
