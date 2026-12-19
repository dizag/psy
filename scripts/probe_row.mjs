// probe_row.mjs — отваря ред по номер и принтва какво се вижда (без попълване)
import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:4611/';
const num = process.argv[2] || '32';
const browser = await chromium.launch({
  headless: true,
  executablePath: '/Users/dizag/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64/chrome-headless-shell'
});
const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForSelector('.test-row', { timeout: 8000 });
const rows = await page.evaluate(() =>
  [...document.querySelectorAll('.test-row')].map(r => r.innerText.replace(/\n/g, ' | ')));
console.log('rows matching "' + num + '":');
rows.filter(r => r.includes(num)).forEach(r => console.log('  *', r.slice(0, 100)));
const row = page.locator('.test-row').filter({ hasText: num }).first();
await row.click();
await page.waitForTimeout(2500);
const state = await page.evaluate(() => ({
  cls: document.querySelector('.wizard, .result')?.className,
  score: document.querySelector('.bigscore')?.textContent,
  head: document.body.innerText.slice(0, 220).replace(/\n/g, ' | ')
}));
console.log('AFTER CLICK ROW:', JSON.stringify(state));
await browser.close();
