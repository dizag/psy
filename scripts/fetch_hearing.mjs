// scripts/fetch_hearing.mjs — прави public/hearing/: моделите и програмата за разпознаване, които не са в гита
// на „Тралала“ (тя ги тегли при всяко сглобяване). Останалото от „Тралала“ не се копира.
// Стартиране: node scripts/fetch_hearing.mjs [адрес на папката dictation]
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { PROGRAM, SEGMENTER, BULGARIAN } from '../src/voice/sources/hearing.js';

const FROM = process.argv[2] ?? 'https://dizag.github.io/ChromeAddonTalkBG/dictation/';
const OUT = new URL('../public/hearing/', import.meta.url);
const NOTICES = new URL('./hearing_notices/', import.meta.url);

const SHA256 = {
  'encoder.int8.onnx': '60f331e122d6ed3b5845e151a608eee8e94bf12f0bd86130007b4a482221b7cc',
  'decoder.int8.onnx': '6b5af659e54db0b1b42d046c8255ad9e7c0e13dc7a9eccd4a38e9eb9a4f69a85',
  'joiner.int8.onnx': 'a9c0f45365455b236e67cf29e5a53231c035700a22551212f930f1ff2ea0c8ab',
  'tokens.txt': '863ff314c172148a74301a4579eda890e1c957ae797ffffafd295473d9f0f3f5',
  'bpe.vocab': 'aea4a677152b0c3585f8534e4abe27a127ccf21758130380d0d8b9b976b209ad',
  'silero_vad.onnx': '9e2449e1087496d8d4caba907f23e0bd3f78d91fa552479bb9c23ac09cbb1fd6',
  'sherpa-onnx-asr.js': 'b95d619a9f857e412c964c1c3184d341f926a6d2afa1879f0bd627dcbd6f62bc',
  'sherpa-onnx-online-stream.js': '2f219beb16223593d38935695fdc1a16afcdc82a1dae3985c62666f413d9848f',
  'sherpa-onnx-vad.js': '9d10fe4987bddfb04b6f00f1205c1fbb6ba3df00bea94b48bfcf20e55b19878a',
  'sherpa-onnx-wasm-main-vad-asr.js': '13d937870158994d10b3ea12db52c946433ce5680f467f1e31c3d1cfe8eff514',
  'sherpa-onnx-wasm-main-vad-asr.wasm': 'bcdb4f39353785f1848cd8cf4a5cd6ada6cb017ed6a142b442f34d16fe0b32ad',
};

async function fetchChecked(name, folder) {
  const response = await fetch(new URL(folder + name, FROM));
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (createHash('sha256').update(data).digest('hex') !== SHA256[name]) throw new Error(`${name}: друг отпечатък`);
  return data;
}

async function save({ name, bytes }, folder) {
  const file = new URL(name, OUT), data = await fetchChecked(name.split('/').at(-1), folder);
  if (bytes && data.length !== bytes) throw new Error(`${name}: ${data.length} / ${bytes}`);
  fs.mkdirSync(new URL('./', file), { recursive: true });
  fs.writeFileSync(file, data);
  console.log((data.length / 1e6).toFixed(2), 'MB', name);
}

await Promise.all([
  ...[SEGMENTER, ...BULGARIAN].map(file => save(file, 'models/')),
  ...[...PROGRAM.scripts, PROGRAM.wasm].map(name => save({ name }, 'vendor/sherpa-onnx-2.0.4/')),
]);
fs.cpSync(NOTICES, OUT, { recursive: true });
