/** Думи → знаци за произношение (IPA) чрез espeak-ng. data е само нужната за езика част от данните му:
 *  parts са местата [начало, дължина] на файловете в пълния пакет. */
export async function createPhonemizer({ createEspeak, data, parts, voice }) {
  const program = await createEspeak({
    getPreloadedPackage(name, size) {
      const whole = new Uint8Array(size);
      let from = 0;
      for (const [at, length] of parts) { whole.set(data.subarray(from, from + length), at); from += length; }
      return whole.buffer;
    },
  });
  const espeak = new program.eSpeakNGWorker();
  espeak.set_voice(voice);
  return words => espeak.synthesize_ipa(words).ipa
    .replace(/\([a-z-]+\)/g, '') // смяна на езика насред думите
    .replace(/[_-]/g, '').replace(/\s+/g, ' ').trim();
}
