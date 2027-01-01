import { createEmitter } from '../lib/emitter.js';
import { Listener } from './listener.js';
import { Player } from './player.js';
import { sourceFor } from './sources/index.js';
import { Speaker } from './speaker.js';
import { Synthesizer } from './synthesizer.js';

const KEEP_MS = 120000; // толкова остават моделите в паметта след края на разговора
const RECOGNITION = {
  partials: true, silenceSeconds: 0.7, threshold: 0.3, shortestSeconds: 0.1, // чува и едно „да“
};

/** Разговорът е едно нещо за цялата страница: модели, микрофон и състоянието им.
 *  status: off → loading → on → off. Гласът е малък и се сваля пръв: щом е готов, разговорът започва,
 *  а разпознаването идва след него. progress е напредъкът на гласа, hearing – на разпознаването (0–1). */
let state = { status: 'off', progress: 0, hearing: 0, error: null };
let parts = null, entering = null, leaving = 0;
const { notify, subscribe } = createEmitter();

function set(change) {
  state = { ...state, ...change };
  notify();
}

function dispose() {
  parts?.speaker.dispose();
  parts?.listener?.dispose();
  parts = null;
}

/** Готово е, когато може да се говори. voice е гласът, който ще трябва пръв. */
async function build(source, language, voice, player) {
  const made = parts = { language, speaker: null, listener: null };
  const report = change => { if (parts === made) set(change); };
  const synthesizer = new Synthesizer();
  made.speaker = new Speaker({ synthesizer, player });
  const speech = synthesizer.load({ ...source.speech, first: voice, onProgress: progress => report({ progress }) });
  speech.catch(() => {}); // грешката се посреща долу, дори да дойде преди слушането
  const { engine, createMicrophone, bytes } = await source.loadRecognition(RECOGNITION);
  if (parts !== made) return;
  const listener = made.listener = new Listener({ engine, createMicrophone });
  const opened = listener.open(); // пита за микрофона веднага, докато гласът се сваля
  const refused = opened.then(() => new Promise(() => {})); // не чака разрешението, само отказа
  await Promise.race([speech, refused]);
  if (parts !== made) return;
  opened.then(() => listener.load(loaded => report({ hearing: loaded / bytes })))
    .then(() => report({ hearing: 1 }))
    .catch(error => {
      if (parts !== made) return;
      if (state.status === 'off') dispose(); // никой не чака; следващия път започва отначало
      else failRoom(error);
    });
}

export const currentRoom = () => state;
export const roomParts = () => parts;
export const subscribeRoom = subscribe;

/** Вика се след натискане: иначе браузърът не пуска звук. voice е гласът на първата реплика. */
export async function enterRoom(language, voice) {
  if (state.status === 'loading' || state.status === 'on') return;
  clearTimeout(leaving);
  if (parts && parts.language !== language) dispose(); // моделите са за друг език
  const turn = entering = {};
  set({ status: 'loading', progress: 0, error: null, ...(!parts && { hearing: 0 }) });
  try {
    if (parts) await parts.listener.open();
    else {
      const player = new Player();
      player.open().catch(() => {}); // ако още не може, звукът тръгва с първата реплика
      await build(sourceFor(language), language, voice, player);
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
