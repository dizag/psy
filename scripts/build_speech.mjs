// scripts/build_speech.mjs — прави public/speech/ (гласове и разпознаване за английски и френски)
// и списъка с размерите им src/voice/sources/own.files.json.
// Стартиране: node scripts/build_speech.mjs <гласове> <espeak> <tinyasr> <onnxruntime>
//   гласове:     разархивираните vits-piper-<име>-int8 за всички имена по-долу
//                от https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models
//   espeak:      пакетът @echogarden/espeak-ng-emscripten
//   tinyasr:     tinyasr.wasm от https://github.com/dkaraush/tinyasr и en-ru-uk.tzf.gz, fr-de.tzf.gz, vad.onnx.gz
//                от https://huggingface.co/TelegramMessenger/TinyASR
//   onnxruntime: папка с ort.wasm.min.mjs 1.20.1
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { createPhonemizer } from '../src/voice/piper/phonemizer.js';
import { PiperVoice } from '../src/voice/piper/piperVoice.js';
import { wordsOf } from '../src/voice/matchReply.js';
import { sentencesOf } from '../src/voice/piper/sentences.js';

const [VOICES, ESPEAK, TINY, ORT] = process.argv.slice(2).map(dir => resolve(dir));
const OUT = new URL('../public/speech/', import.meta.url);
const LIST = new URL('../src/voice/sources/own.files.json', import.meta.url);
/** Свалят се и от „Тралала“: onnxruntime, програмата и моделът за отделяне на речта (компресирани). */
const BORROWED_BYTES = 3.0e6 + 4.4e6 + 0.64e6;

/** models: гласовете на водещите (src/voice/sources/own.js); първият се сваля пръв.
 *  leadIn: готовото начало за разпознаването; неговият глас не се чува и не се сваля. */
const LANGUAGES = {
  en: {
    models: { all: 'en_US-libritts_r-medium' }, data: ['en_dict', 'lang/gmw/en', 'lang/gmw/en-US'], ears: 'en-ru-uk',
    leadIn: { voice: 'en_US-ljspeech-medium', text: 'My answer is:', pause: 0.05 },
  },
  fr: {
    models: { woman: 'fr_FR-siwis-medium', man: 'fr_FR-upmc-medium' },
    data: ['fr_dict', 'lang/roa/fr', 'en_dict', 'lang/gmw/en'], // и за английските думи във френски текст
    ears: 'fr-de', leadIn: { voice: 'fr_FR-siwis-medium', text: 'Je vais vous répondre en un mot :', pause: 0.25 },
  },
};
const ALWAYS = ['phontab', 'phonindex', 'phondata', 'intonations'];

const read = (...path) => fs.readFileSync(path.join('/'));
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

/** Записва файла с отпечатък в името: нов модел значи ново име, а старият кеш не пречи. */
function put(name, ending, bytes) {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 8);
  const file = `${name}.${hash}.${ending}`;
  fs.writeFileSync(new URL(file, OUT), bytes);
  return { name: file, bytes: bytes.length };
}
// Окончание .bin: сървърът да не го разопакова сам, както прави понякога с .gz.
const pack = (name, bytes) => put(name, 'bin', gzipSync(bytes, { level: 9 }));

const whole = read(ESPEAK, 'espeak-ng.data');
const places = [...read(ESPEAK, 'espeak-ng.js').toString().matchAll(/filename:"[^"]*espeak-ng-data\/([^"]+)",start:(\d+),end:(\d+)/g)]
  .map(([, path, start, end]) => ({ path, start: Number(start), end: Number(end) }));
function espeakPart(names) {
  const parts = names.map(name => {
    const place = places.find(p => p.path === name);
    if (!place) throw new Error(`няма ${name} в espeak-ng.data`);
    return [place.start, place.end - place.start];
  });
  return { parts, data: Buffer.concat(parts.map(([at, length]) => whole.subarray(at, at + length))) };
}

/** Към 16 kHz със средно от съседните стойности: стига за готовото начало. */
function toInt16At(samples, rate, wanted) {
  const step = rate / wanted, out = new Int16Array(Math.floor(samples.length / step));
  for (let i = 0; i < out.length; i++) {
    const from = Math.floor(i * step), to = Math.max(from + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let k = from; k < to; k++) sum += samples[k];
    out[i] = Math.max(-1, Math.min(1, sum / (to - from))) * 32767;
  }
  return out;
}
/** Без тишината накрая. */
function trimmed(samples) {
  let end = samples.length;
  while (end && Math.abs(samples[end - 1]) < 0.01) end--;
  return samples.subarray(0, end);
}

const ort = await import(pathToFileURL(`${ORT}/ort.wasm.min.mjs`));
ort.env.wasm.numThreads = 1;
const { default: createEspeak } = await import(pathToFileURL(`${ESPEAK}/espeak-ng.js`));

const list = {
  shared: {
    espeak: put('espeak-ng', 'js', read(ESPEAK, 'espeak-ng.js')),
    ears: pack('tinyasr', read(TINY, 'tinyasr.wasm')),
    detector: put('speech-detector', 'bin', read(TINY, 'vad.onnx.gz')),
  },
};
function pieces(voice) {
  const path = `${VOICES}/vits-piper-${voice}-int8/${voice}.onnx`, config = JSON.parse(read(`${path}.json`));
  return {
    weights: read(path), espeakVoice: config.espeak.voice, // с това произношение е обучен гласът
    phonemes: { ids: config.phoneme_id_map, rate: config.audio.sample_rate },
  };
}
for (const [language, { models, data: names, ears, leadIn }] of Object.entries(LANGUAGES)) {
  const { parts, data } = espeakPart([...ALWAYS, ...names]);

  const opening = pieces(leadIn.voice);
  const phonemize = await createPhonemizer({ createEspeak, data, parts, voice: opening.espeakVoice });
  const speaker = new PiperVoice({ ort, session: await ort.InferenceSession.create(opening.weights), phonemes: opening.phonemes, phonemize });
  const { samples, rate } = await speaker.say(sentencesOf(leadIn.text)[0]);

  const voices = Object.entries(models).map(([name, voice]) => ({ name, ...pieces(voice) }));
  const [{ espeakVoice }] = voices;
  if (voices.some(v => v.espeakVoice !== espeakVoice)) throw new Error(`${language}: гласовете са с различно произношение`);
  const model = read(TINY, `${ears}.tzf.gz`);
  gunzipSync(model); // цял ли е
  const own = {
    espeakVoice,
    espeakData: { ...pack(`${language}-espeak`, data), parts },
    models: voices.map(({ name, weights, phonemes }) => ({
      name,
      phonemes: pack(`${language}-${name}-phonemes`, Buffer.from(JSON.stringify(phonemes))),
      weights: pack(`${language}-${name}-voice`, weights),
    })),
    ears: put(`${language}-ears`, 'bin', model),
    leadIn: {
      ...pack(`${language}-lead-in`, Buffer.concat([Buffer.from(toInt16At(trimmed(samples), rate, 16000).buffer), Buffer.alloc(leadIn.pause * 16000 * 2)])),
      lastWord: wordsOf(leadIn.text).at(-1),
    },
  };
  const files = [...Object.values(list.shared), own.espeakData, own.ears, own.leadIn, ...own.models.flatMap(m => [m.phonemes, m.weights])];
  list[language] = { ...own, downloadMb: Math.ceil(files.reduce((sum, f) => sum + f.bytes, BORROWED_BYTES) / 1e6) };
}
fs.writeFileSync(LIST, JSON.stringify(list, null, 1) + '\n');
fs.writeFileSync(new URL('NOTICE.txt', OUT), `Voice and speech recognition files

*-voice: Piper voices (https://github.com/rhasspy/piper), int8 by k2-fsa/sherpa-onnx
  en_US-libritts_r-medium, LibriTTS-R, CC BY 4.0, Koizumi et al., 2023, https://www.openslr.org/141/
  fr_FR-siwis-medium, SIWIS French Speech Synthesis Database, CC BY 4.0
  (https://creativecommons.org/licenses/by/4.0/), Honnet, Lazaridis, Garner, Yamagishi, 2017
  fr_FR-upmc-medium, upmc-pierre-data and upmc-jessica-data, CC BY-SA 4.0
  (https://creativecommons.org/licenses/by-sa/4.0/), UPMC / MaryTTS, https://github.com/marytts/upmc-pierre-data
*-lead-in: spoken by the Piper voices en_US-ljspeech-medium (public domain) and fr_FR-siwis-medium
espeak-ng.js, *-espeak: eSpeak NG, GPL-3.0-or-later
  source: https://github.com/echogarden-project/espeak-ng-emscripten and https://github.com/espeak-ng/espeak-ng
  *-espeak contain unmodified parts of espeak-ng.data
tinyasr, *-ears: TinyASR by Telegram, Apache-2.0
  https://github.com/dkaraush/tinyasr, https://huggingface.co/TelegramMessenger/TinyASR
speech-detector: Silero VAD, MIT, https://github.com/snakers4/silero-vad
`);
fs.copyFileSync(`${ESPEAK}/COPYING`, new URL('LICENSE-espeak-ng.txt', OUT));
fs.copyFileSync(`${TINY}/LICENSE`, new URL('LICENSE-tinyasr.txt', OUT));
console.log(fs.readdirSync(OUT).map(name => `${(fs.statSync(new URL(name, OUT)).size / 1e6).toFixed(2)} MB  ${name}`).join('\n'));
console.log(Object.entries(list).map(([k, v]) => v.downloadMb && `${k}: ${v.downloadMb} MB`).filter(Boolean).join(', '));
