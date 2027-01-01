import { readPacked } from '../packedFile.js';
import { LeadIn } from './leadIn.js';
import { withSecondTry } from './secondTry.js';
import { TinyRecognizer } from './tinyRecognizer.js';

const RATE = 16000;

/** Видовете разпознаване: (описание, {baseUrl, module, loader, onBytes}) → {recognize(samples)}. */
export const RECOGNIZERS = {
  async sherpa({ files, ...settings }, { baseUrl, module, loader, onBytes }) {
    const [{ SherpaRecognizer }, sherpa, ...loaded] = await Promise.all([
      import(/* @vite-ignore */ `${baseUrl}speech/sherpa-recognizer.js`), module,
      ...files.map(async file => ({ path: file.path, bytes: await loader.read(file, onBytes) })),
    ]);
    return new SherpaRecognizer(sherpa, loaded, settings);
  },

  async tiny({ language, files }, { onBytes }) {
    const names = Object.keys(files);
    const loaded = await Promise.all(names.map(name => readPacked(files[name], onBytes)));
    const { leadIn, ...parts } = Object.fromEntries(names.map((name, i) => [name, loaded[i]]));
    const sound = Float32Array.from(new Int16Array(leadIn.buffer), v => v / 32768);
    return withSecondTry(new TinyRecognizer({ ...parts, language, leadIn: new LeadIn(sound, RATE, files.leadIn.lastWord) }), RATE);
  },
};
