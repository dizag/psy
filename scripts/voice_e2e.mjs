// scripts/voice_e2e.mjs — цял разговор с истинските модели: вместо микрофон страницата получава
// отговори, изговорени от друг синтезиран глас.
// Стартиране при пуснат preview: TEST=18 REPLIES='да|не|#1' SHOTS=папка node scripts/voice_e2e.mjs [baseUrl]
// LANGUAGE_ID=en REPLIES='yes|no' VOICE=Daniel: отговорите се изговарят с гласовете на macOS (say).
// SLOW=8000: моделите за разпознаване идват с толкова милисекунди закъснение; разговорът трябва да започне преди тях.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { launchWithProfile } from './browser.mjs';

const BASE = process.argv[2] || 'http://localhost:4174/';
const { TEST = '18', REPLIES = 'да|не', SHOTS, LANGUAGE_ID = 'bg', WIDTH = '900' } = process.env;
const VOICE = process.env.VOICE ?? { bg: 'man2', en: 'Daniel', fr: 'Thomas' }[LANGUAGE_ID];
const RATE = 24000; // на отговорите
const LIMIT = Number(process.env.LIMIT ?? Infinity);
const replies = REPLIES.split('|');

/** Отговорите като звук, изговорени от гласовете на macOS. */
function recorded(texts) {
  const dir = fs.mkdtempSync(`${os.tmpdir()}/replies-`);
  const wavs = Object.fromEntries(texts.map((text, i) => {
    const file = `${dir}/${i}.wav`;
    execFileSync('say', ['-v', VOICE, '-o', file, `--data-format=LEI16@${RATE}`, text]);
    const bytes = fs.readFileSync(file), at = bytes.indexOf('data') + 8;
    return [text, Array.from(new Int16Array(bytes.buffer.slice(bytes.byteOffset + at)), v => v / 32768)];
  }));
  fs.rmSync(dir, { recursive: true });
  return wavs;
}

const PROFILE = process.env.PROFILE ?? ''; // папка, в която моделите остават за следващото пускане
const browser = await launchWithProfile(PROFILE, {
  viewport: { width: Number(WIDTH), height: 820 },
  colorScheme: process.env.THEME ?? 'light',
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const page = await browser.newPage();
const problems = [];
page.on('pageerror', e => problems.push(e.message));
page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
await page.addInitScript(([language, rate]) => {
  localStorage.setItem('psy-language', language);
  const mic = { context: null, out: null };
  navigator.mediaDevices.getUserMedia = async () => {
    mic.context = new AudioContext();
    mic.out = mic.context.createMediaStreamDestination();
    return mic.out.stream;
  };
  window.person = {
    async learn(texts, voice) {
      const worker = new Worker(new URL('/ChromeAddonTalkBG/js/worker.js', location.href), { type: 'module' });
      const wavs = {};
      await new Promise((resolve, reject) => {
        worker.onmessage = ({ data }) => {
          if (data.type === 'ready') texts.forEach((text, id) => worker.postMessage({ type: 'synth', id: id + 1, text, voice, speed: 1, useStress: true }));
          else if (data.type === 'chunk') wavs[texts[data.id - 1]] = [...(wavs[texts[data.id - 1]] ?? []), ...data.wav];
          else if (data.type === 'done' && data.id === texts.length) resolve();
          else if (data.type === 'error') reject(new Error(data.msg));
        };
        worker.postMessage({ type: 'init', threads: 1, model: 'small', tts: 'bgmtts2q' });
      });
      worker.terminate();
      this.wavs = wavs;
    },
    say(text) {
      const wav = Float32Array.from(this.wavs[text]), { context, out } = mic;
      const buffer = context.createBuffer(1, wav.length, rate), source = context.createBufferSource();
      buffer.copyToChannel(wav, 0);
      source.buffer = buffer; source.connect(out); source.start(context.currentTime + 0.3);
    },
  };
}, [LANGUAGE_ID, RATE]);

const SLOW = Number(process.env.SLOW ?? 0);
if (SLOW) await browser.route(/\/hearing\/|-ears\./, async route => { await new Promise(done => { setTimeout(done, SLOW); }); await route.continue(); });
await page.goto(BASE);
const spoken = [...new Set(replies)].filter(text => text && !text.startsWith('#'));
if (LANGUAGE_ID === 'bg' && spoken.length) await page.evaluate(([texts, voice]) => window.person.learn(texts, voice), [spoken, VOICE]);
else await page.evaluate(wavs => { window.person.wavs = wavs; }, recorded(spoken));
await page.locator('.test-row', { has: page.locator('.tnum', { hasText: new RegExp(`^${TEST}$`) }) }).click();
const shot = name => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png` });
await shot('0-start');
const began = Date.now();
await page.waitForSelector('.voice-bar[data-state=speaking]', { timeout: 240000 });
console.log(`готово за ${((Date.now() - began) / 1000).toFixed(1)} s`);

const state = () => page.evaluate(() => {
  const text = s => document.querySelector(s)?.textContent.replaceAll('\u00AD', '') ?? '';
  return {
    done: Boolean(document.querySelector('.result')), activity: document.querySelector('.voice-bar')?.dataset.state,
    question: text('.qtext'), host: `${document.querySelector('.host-still')?.src.split('/').pop().replace('.webp', '')} ${document.querySelector('.stage')?.dataset.side ?? ''}`, heard: text('.voice-heard'), picked: text('.opt[aria-pressed=true]'),
  };
});
let last = '', turn = 0, since = Date.now(), faces = new Set(), heard = '', picked = '';
while (turn <= LIMIT && Date.now() - began < 900000) {
  const s = await state();
  if (s.activity === 'speaking') faces.add(s.question + s.host);
  if (s.heard) heard = s.heard;
  if (s.activity === 'thinking' && s.picked && s.picked !== picked) { console.log(`    избрано „${s.picked}“`); await shot(`${turn}-picked`); }
  picked = s.activity === 'thinking' ? s.picked : '';
  if (s.activity !== last) {
    const ms = Date.now() - since; since = Date.now(); last = s.activity;
    if (s.activity === 'preparing') { console.log(`    чака слушането от ${((since - began) / 1000).toFixed(1)} s`); await shot(`${turn}-preparing`); }
    if (s.activity === 'speaking') await shot(`${turn}-speaking`);
    if (s.done) { console.log(`    чуто „${heard}“`); break; }
    if (s.activity === 'listening') {
      const reply = replies[turn++ % replies.length];
      if (turn > 1) console.log(`    чуто „${heard}“`);
      heard = '';
      console.log(`${turn}. [говори ${ms} ms, ${s.host}] ${s.question.slice(0, 60)} ← „${reply}“`);
      if (faces.size > 1) problems.push(`лицето се смени по време на въпрос ${turn}`);
      faces.clear();
      if (reply.startsWith('#')) await page.locator('.tray .opt').nth(reply.slice(1) - 1).click(); // #2: натиска втория отговор
      else if (reply) await page.evaluate(text => window.person.say(text), reply);
    }
    if (s.activity === 'waiting') { console.log('    изчаква'); await shot('waiting'); break; }
    if (s.activity === 'off') { console.log('    край на разговора'); break; }
  }
  await page.waitForTimeout(25);
}
const { done } = await state();
if (done) {
  await shot('result');
  await page.waitForSelector('.voice-bar[data-state=idle]', { timeout: Number(process.env.READING ?? 120000) }).catch(() => problems.push('резултатът не беше прочетен докрай'));
  console.log(await page.locator('.review li').allTextContents());
}
console.log(problems.length ? problems : 'без грешки в конзолата');
await browser.close();
process.exit(problems.length ? 1 : 0);
