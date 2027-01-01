// scripts/build_talk.mjs — прави кадъра „говори“ на тъмнокосата жена от спокойния ѝ кадър:
// долната устна слиза надолу, а между устните се отваря уста. Координатите са в пиксели на рисунката.
// Стартиране при пуснат preview: node scripts/build_talk.mjs [baseUrl]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VISUALS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'visuals');
const CACHED = process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64/chrome-headless-shell';

const browser = await chromium.launch(fs.existsSync(CACHED) ? { executablePath: CACHED } : {});
const page = await browser.newPage();
await page.goto(process.argv[2] || 'http://localhost:4174/');
const url = await page.evaluate(async () => {
  const OPEN = 24, LEFT = 680, WIDE = 730, EDGE = 768; // най-голямо отваряне; ъгъл, пълна ширина и профил на устата
  const LIP_END = 668, CHIN = 742;                      // до LIP_END всичко слиза заедно, към CHIN се успокоява
  const img = new Image(); img.src = 'visuals/calm_woman.webp'; await img.decode();
  const { naturalWidth: w, naturalHeight: h } = img;
  const canvas = new OffscreenCanvas(w, h), ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const from = ctx.getImageData(0, 0, w, h), to = ctx.createImageData(w, h);
  to.data.set(from.data);
  const lipAt = x => 620 - 7 * Math.max(0, x - LEFT) / (EDGE - LEFT);
  const ease = v => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c); };
  for (let x = LEFT; x < w; x++) {
    const lip = lipAt(x), open = OPEN * ease((x - LEFT) / (WIDE - LEFT));
    for (let y = Math.ceil(lip); y < CHIN; y++) {
      const at = (y * w + x) * 4, down = y - lip;
      if (down < open) {
        if (x > EDGE - down * 0.1) { to.data.fill(0, at, at + 4); continue; }
        const teeth = x > 708 && x < EDGE - 6 && down > 2 && down < open * 0.5 * ease((x - 704) / 34) * Math.sqrt(Math.min(1, (EDGE - 6 - x) / 9));
        to.data.set(teeth ? [255, 255, 255, 255] : [20, 12, 14, 255], at);
        continue;
      }
      const end = LIP_END + open;
      const source = y < end ? y - open : LIP_END + (y - end) * (CHIN - LIP_END) / (CHIN - end);
      const near = (Math.round(source) * w + x) * 4;
      to.data.set(from.data.subarray(near, near + 4), at);
    }
  }
  ctx.putImageData(to, 0, 0);
  const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.9 });
  return new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); });
});
fs.writeFileSync(path.join(VISUALS, 'calm_woman_talk.webp'), Buffer.from(url.split(',')[1], 'base64'));
await browser.close();
