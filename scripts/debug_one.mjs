// debug_one.mjs — попълва един тест и prints какво се обърка
import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:4611/';
const id = process.argv[2] || 'T22';
const browser = await chromium.launch({
  headless: true,
  executablePath: '/Users/dizag/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64/chrome-headless-shell'
});
const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
page.on('pageerror', e => console.log('PAGEERROR:', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE ERR:', m.text().slice(0, 200)); });
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForSelector('.test-row', { timeout: 8000 });
const num = id.slice(1);
const rows = await page.evaluate(() => [...document.querySelectorAll('.test-row')].map(r => r.querySelector('.tnum').textContent));
const target = await page.evaluate((n) => {
  const rows = [...document.querySelectorAll('.test-row')];
  const r = rows.find(x => x.querySelector('.tnum').textContent === n.padStart(2, '0'));
  if (!r) return 'NO ROW ' + n;
  r.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  return 'clicked';
}, num);
console.log('row:', target);
await page.waitForTimeout(1500);
let guard = 0;
while (guard++ < 300) {
  if (await page.locator('.result').count()) break;
  const state = await page.evaluate(() => ({
    cls: document.querySelector('.wizard, .result')?.className || 'NONE',
    opts: document.querySelectorAll('.opts .opt').length,
    picked: document.querySelectorAll('.opts .opt.picked').length,
    boxes: document.querySelectorAll('.checklist input').length,
    checked: document.querySelectorAll('.checklist input:checked').length,
    body: document.body.innerText.slice(0, 120).replace(/\n/g, ' | ')
  }));
  if (guard < 4) console.log(guard, JSON.stringify(state));
  if (state.cls === 'NONE' || (state.opts === 0 && state.boxes === 0)) break;
  if (state.opts) {
    await page.evaluate(() => {
      const o = document.querySelector('.opts .opt');
      o.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await page.waitForTimeout(25);
  } else if (state.boxes > state.checked) {
    await page.evaluate(() => {
      const b = document.querySelector('.checklist input:not(:checked)');
      b.click();
    });
    await page.waitForTimeout(10);
  } else {
    const done = await page.evaluate(() => {
      const go = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Готово'));
      if (go) { go.dispatchEvent(new MouseEvent('click', { bubbles: true })); return true; }
      return false;
    });
    if (!done) break;
    await page.waitForTimeout(60);
  }
}
const fin = await page.evaluate(() => ({
  result: !!document.querySelector('.result'),
  score: (document.querySelector('.bigscore') || {}).textContent,
  un: [...document.querySelectorAll('.review li')].filter(x => x.textContent.includes('няма отговор')).length,
  head: document.body.innerText.slice(0, 200).replace(/\n/g, ' | ')
}));
console.log('FINAL:', JSON.stringify(fin));
await browser.close();