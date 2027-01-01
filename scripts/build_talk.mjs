// scripts/build_talk.mjs — прави кадрите „говори“ от спокойните: същата рисунка с отворена уста.
// Координатите са в пиксели на рисунката. Всяка функция open работи в страницата и рисува върху ctx.
// Стартиране при пуснат preview: node scripts/build_talk.mjs [baseUrl]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';

const VISUALS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'visuals');

/** Долната устна слиза надолу, а между устните се отваря уста. */
function lowerTheLip(ctx, w, h) {
  const OPEN = 24, LEFT = 680, WIDE = 730, EDGE = 768; // най-голямо отваряне; ъгъл, пълна ширина и профил на устата
  const LIP_END = 668, CHIN = 742;                      // до LIP_END всичко слиза заедно, към CHIN се успокоява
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
}

/** Усмивката се отваря под линията си; брадичката лежи на ръцете и не мърда. */
function openTheSmile(ctx) {
  const INK = '#140c0e';
  const upper = path => path.bezierCurveTo(640, 676, 690, 702, 757, 711);
  const mouth = new Path2D('M606 642');
  upper(mouth);
  mouth.bezierCurveTo(756, 724, 752, 731, 742, 734);
  mouth.bezierCurveTo(690, 742, 640, 712, 606, 642);
  ctx.fillStyle = INK;
  ctx.fill(mouth);
  ctx.save();
  ctx.clip(mouth);
  const teeth = new Path2D('M628 660');
  teeth.bezierCurveTo(655, 683, 695, 701, 750, 710);
  teeth.lineTo(748, 721);
  teeth.bezierCurveTo(700, 717, 655, 700, 628, 660);
  ctx.fillStyle = '#fff';
  ctx.fill(teeth);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.stroke(mouth);
}

const FRAMES = [
  { from: 'calm_woman', to: 'calm_woman_talk', open: lowerTheLip },
  { from: 'humph_man', to: 'humph_man_talk', open: openTheSmile },
];

const browser = await launch();
const page = await browser.newPage();
await page.goto(process.argv[2] || 'http://localhost:4174/');
for (const { from, to, open } of FRAMES) {
  const url = await page.evaluate(async ([name, source]) => {
    const img = new Image(); img.src = `visuals/${name}.webp`; await img.decode();
    const { naturalWidth: w, naturalHeight: h } = img;
    const canvas = new OffscreenCanvas(w, h), ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    new Function(`return ${source}`)()(ctx, w, h);
    const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.9 });
    return new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); });
  }, [from, open.toString()]);
  fs.writeFileSync(path.join(VISUALS, `${to}.webp`), Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
