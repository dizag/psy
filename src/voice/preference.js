/* Как се попълва тестът: с разговор или само с натискане. Без избор е с разговор,
 * освен ако устройството пести данни. */
const KEY = 'psy-voice';
const listeners = new Set();

function saved() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

const first = saved();
let wanted = first ? first === 'on' : !navigator.connection?.saveData;

export const isVoiceWanted = () => wanted;

export function setVoiceWanted(on) {
  wanted = on;
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* изборът важи до презареждане */ }
  listeners.forEach(listener => listener());
}

export function subscribeVoiceWanted(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
