/* Как се попълва тестът: с разговор или само с натискане. Без избор е с разговор,
 * освен ако устройството пести данни. */
import { createEmitter } from '../lib/emitter.js';
import { remembered } from '../lib/remembered.js';

const saved = remembered('psy-voice');
const { notify, subscribe } = createEmitter();

const first = saved.read();
let wanted = first ? first === 'on' : !navigator.connection?.saveData;

export const isVoiceWanted = () => wanted;
export const subscribeVoiceWanted = subscribe;

export function setVoiceWanted(on) {
  wanted = on;
  saved.write(on ? 'on' : 'off');
  notify();
}
