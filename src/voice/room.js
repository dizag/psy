import { Listener } from './listener.js';
import { Player } from './player.js';
import { sourceFor } from './sources/index.js';
import { Speaker } from './speaker.js';
import { Synthesizer } from './synthesizer.js';

const KEEP_MS = 120000; // толкова остават моделите в паметта след края на разговора
const RECOGNITION = {
  partials: true, silenceSeconds: 0.7, threshold: 0.3, shortestSeconds: 0.1, // чува и едно „да“
};
const VOICE_SHARE = 0.35; // дялът на гласа в общото сваляне

/** Разговорът е едно нещо за цялата страница: модели, микрофон и състоянието им.
 *  status: off → loading → on → off. */
let state = { status: 'off', progress: 0, error: null };
let parts = null, entering = null, leaving = 0;
const subscribers = new Set();

function set(change) {
  state = { ...state, ...change };
  for (const notify of subscribers) notify();
}

function dispose() {
  parts?.speaker.dispose();
  parts?.listener?.dispose();
  parts = null;
}

async function build(source, language, player) {
  const made = parts = { language, speaker: null, listener: null };
  const synthesizer = new Synthesizer();
  made.speaker = new Speaker({ synthesizer, player });
  const { engine, createMicrophone, bytes } = await source.loadRecognition(RECOGNITION);
  if (parts !== made) return;
  const listener = made.listener = new Listener({ engine, createMicrophone });
  await listener.open(); // първо разрешението: отказът да се разбере преди свалянето
  if (parts !== made) return;
  const share = { voice: 0, hearing: 0 };
  const progress = (name, value) => {
    share[name] = Math.max(share[name], Math.min(1, value || 0));
    if (parts === made) set({ progress: share.voice * VOICE_SHARE + share.hearing * (1 - VOICE_SHARE) });
  };
  await Promise.all([
    synthesizer.load({ ...source.speech, onProgress: f => progress('voice', f) }),
    listener.load(loaded => progress('hearing', loaded / bytes)),
  ]);
}

export const currentRoom = () => state;
export const roomParts = () => parts;
export function subscribeRoom(notify) {
  subscribers.add(notify);
  return () => subscribers.delete(notify);
}

/** Вика се след натискане: иначе браузърът не пуска звук. */
export async function enterRoom(language) {
  if (state.status === 'loading' || state.status === 'on') return;
  clearTimeout(leaving);
  if (parts && parts.language !== language) dispose(); // моделите са за друг език
  const turn = entering = {};
  set({ status: 'loading', progress: 0, error: null });
  try {
    if (parts) await parts.listener.open();
    else {
      const player = new Player();
      player.open().catch(() => {}); // ако още не може, звукът тръгва с първата реплика
      await build(sourceFor(language), language, player);
    }
    if (entering === turn) set({ status: 'on' });
  } catch (error) {
    if (entering === turn) failRoom(error);
  }
}

export function failRoom(error) {
  entering = null;
  dispose();
  set({ status: 'off', error });
}

/** Затваря микрофона веднага; готовите модели се пазят малко за следващия тест. */
export function leaveRoom() {
  if (state.status === 'off') { if (state.error) set({ error: null }); return; }
  entering = null;
  if (state.status === 'loading') dispose();
  else {
    parts.listener.rest();
    leaving = setTimeout(dispose, KEEP_MS);
  }
  set({ status: 'off', error: null });
}
