/** Частите, които всички езици взимат от „Тралала“ на същия домейн: микрофонът
 *  и частите, които сглобяват разпознаването. Те са в неговия гит и не се копират тук. */
export const TALKBG = new URL('/ChromeAddonTalkBG/', globalThis.location?.href ?? 'http://localhost/').href;
export const DICTATION = TALKBG + 'dictation/';

export const part = name => import(/* @vite-ignore */ DICTATION + name);

export async function createMicrophoneFactory() {
  const { MicrophoneSource } = await part('audio/microphone-source.js');
  return () => new MicrophoneSource();
}
