// scripts/e2e.mjs — попълва всеки тест през реалния UI с Playwright (headless Chromium).
// РЕЛЕН ИЗБОР: редът се намира по номера на бейджа (.tnum), не по hasText —
// hasText("32") firstише реда на T17 („32 въпроса") и T32 изобщо не се тестваше.
// Инварианти: екранът е .result, заглавието съвпада с теста, 0 непопълнени.
// Starтиране: node scripts/e2e.mjs [baseUrl]   (default http://127.0.0.1:4611/)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.argv[2] || 'http://127.0.0.1:4611/';
const SKIP = new Set(['T27', 'T33']); // липсва / не е за попълване
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;

// Кой Chromium да ползваме: default-ът на playwright, после каквото има в кеша.
const CANDIDATES = [
  undefined,
  process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64/chrome-headless-shell',
  process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell',
  '/Users/dizag/.hermes/tools/chromium-1208/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
];
let browser = null;
for (const exe of CANDIDATES) {
  if (exe && !fs.existsSync(exe)) continue;
  try {
    const opts = { headless: true };
    if (exe) opts.executablePath = exe;
    browser = await chromium.launch(opts);
    console.log('browser:', exe ? path.basename(exe) : 'playwright default');
    break;
  } catch (e) { console.log('launch fail:', String(e.message).split('\n')[0]); }
}
if (!browser) { console.log('NO BROWSER — npm i -D playwright && npx playwright install chromium'); process.exit(2); }

const pub = path.join(__dirname, '..', 'public', 'tests');
const manifest = JSON.parse(fs.readFileSync(path.join(pub, 'tests.json'), 'utf8'))
  .filter(m => m.file && !SKIP.has(m.id) && m.playable !== false && (!ONLY || ONLY.has(m.id)));

const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
let fails = 0;

for (const m of manifest) {
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForSelector('.test-row', { timeout: 8000 });
  const numStr = String(m.number).padStart(2, '0');
  const clicked = await page.evaluate((n) => {
    const rows = [...document.querySelectorAll('.test-row')];
    const r = rows.find(x => x.querySelector('.tnum') &&
      x.querySelector('.tnum').textContent.trim() === n);
    if (!r) return 'NO ROW ' + n;
    r.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return 'ok';
  }, numStr);
  if (clicked !== 'ok') { fails++; console.log(`FAIL ${m.id} — ${clicked}`); continue; }
  await page.waitForSelector('.wizard, .result', { timeout: 6000 });

  let guard = 0;
  while (guard++ < 1500) {
    const step = await page.evaluate(() => {
      if (document.querySelector('.result')) return 'done';
      const o = document.querySelector('.opts .opt[aria-pressed="false"]');
      if (o && /^[а-е]\)?$/i.test(o.lastChild.textContent.trim())) return 'bare'; // буква вместо текст
      if (o) { o.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'opt'; }
      const b = document.querySelector('.checklist input:not(:checked)');
      if (b) { b.click(); return 'box'; }
      const go = [...document.querySelectorAll('button')].find(x => x.textContent.includes('Готово'));
      if (go) { go.dispatchEvent(new MouseEvent('click', { bubbles: true })); return 'btn'; }
      return 'stuck';
    });
    if (step === 'done' || step === 'stuck' || step === 'bare') break;
    await page.waitForTimeout(10);
  }
  await page.waitForSelector('.result', { timeout: 8000 }).catch(() => {});
  const ok = await page.locator('.result').count();
  const state = await page.evaluate(() => {
    const li = [...document.querySelectorAll('.review li')];
    return {
      body: document.body.innerText.replaceAll('\u00AD', ''), // без меките тирета
      score: ((document.querySelector('.bigscore') || {}).textContent || '').trim(),
      un: li.filter(x => x.textContent.includes('няма отговор')).length,
      nItems: li.length
    };
  }).catch(() => ({ body: '', score: '', un: -1, nItems: -1 }));
  // екранът трябва да е резултат ОТ ТАЗИ тест (преди hasText бъркаше редове)
  const titleOk = state.body.includes(m.title.slice(0, 24));
  const bad = !ok || state.un !== 0 || !titleOk;
  if (bad) { fails++; console.log(`FAIL ${m.id} ${m.title} — result:${ok} unanswered:${state.un} titleInBody:${titleOk}`); }
  else console.log(`ok   ${m.id} → ${state.score || 'n/a'} (un:0, ${state.nItems} items)`);
}
await browser.close();
console.log(fails ? `${fails} FAILURES` : 'E2E all green');
process.exit(fails ? 1 : 0);
