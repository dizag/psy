/** Файловете за разпознаване в public/hearing (сваля ги scripts/fetch_hearing.mjs).
 *  Версията е в името на папката: нов модел значи нов адрес, а старият кеш не пречи. */
const SHERPA = 'sherpa-onnx-2.0.4/', ZIPFORMER = 'bulgarian-asr-zipformer-8d2f8f4f/';

/** path е името, под което sherpa-onnx търси файла. */
export const SEGMENTER = { name: 'silero-vad/silero_vad.onnx', path: '/segmenter.onnx', bytes: 643854 };
export const BULGARIAN = [
  { name: ZIPFORMER + 'encoder.int8.onnx', path: '/encoder.onnx', bytes: 72828389 },
  { name: ZIPFORMER + 'decoder.int8.onnx', path: '/decoder.onnx', bytes: 540689 },
  { name: ZIPFORMER + 'joiner.int8.onnx', path: '/joiner.onnx', bytes: 259417 },
  { name: ZIPFORMER + 'tokens.txt', path: '/model-tokens.txt', bytes: 7119 },
  { name: ZIPFORMER + 'bpe.vocab', path: '/bpe.vocab', bytes: 9640 },
];
/** Скриптовете се зареждат в този ред. */
export const PROGRAM = {
  scripts: ['online-stream', 'vad', 'asr', 'wasm-main-vad-asr'].map(name => `${SHERPA}sherpa-onnx-${name}.js`),
  wasm: SHERPA + 'sherpa-onnx-wasm-main-vad-asr.wasm',
};

const addressOf = name => new URL('hearing/' + name, globalThis.document?.baseURI ?? 'http://localhost/').href;

/** Описанието във вида, който чете FileLoader на „Тралала“. */
export const hearingFile = ({ name, path, bytes }) => ({ urls: [addressOf(name)], path, bytes });
export const hearingProgram = () => ({ scripts: PROGRAM.scripts.map(addressOf), wasm: addressOf(PROGRAM.wasm) });
