import { useEffect, useState } from 'react';
import { failRoom, roomParts } from './room.js';

/** Прочита текст на глас, щом active. Микрофонът не е нужен и се затваря. */
export function useReading({ active, text, voice }) {
  const [speaking, setSpeaking] = useState(false);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (!active) return;
    const control = new AbortController();
    const start = setTimeout(async () => {
      const { speaker, listener } = roomParts();
      listener.rest();
      setSpeaking(true);
      try { await speaker.say(text, voice, control.signal); }
      catch (error) { failRoom(error); }
      if (!control.signal.aborted) setSpeaking(false);
    });
    return () => { clearTimeout(start); control.abort(); };
  }, [active, text, voice, again]);
  return { activity: active && speaking ? 'speaking' : 'idle', repeat: () => setAgain(n => n + 1) };
}
