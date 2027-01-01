import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ask } from './conversation.js';
import { failRoom, leaveRoom, roomParts } from './room.js';

const SHOWN_MS = 450; // толкова се вижда избраният отговор, преди да дойде следващият въпрос
const AWAITING = ['preparing', 'listening'];
const QUIET = { activity: 'idle', heard: '', chosen: [] };
const pause = ms => new Promise(resolve => { setTimeout(resolve, ms); });

/** Какво казва преди въпроса: поздрав в началото, указание при нов вид отговори. След отговор минава направо нататък. */
function openingFor(script, memory, turn) {
  const kind = script.kindOf(turn);
  return [
    memory.greeted ? memory.returned && script.goingBack() : script.greeting(),
    memory.kind !== kind && script.howTo(turn.choices, turn.picks),
  ].filter(Boolean).join(' ');
}

/** Задава turn на глас, щом active, и съобщава отговора. При смяна на turn започва новия.
 *  next е вероятният следващ въпрос: звукът му се подготвя предварително с гласа nextVoice. phrases са думите на езика. */
export function useInterview({ active, turn, next, voice, nextVoice, phrases, onAnswer, onBack }) {
  const [view, setView] = useState(QUIET);
  const [again, setAgain] = useState(0);
  const memory = useRef({ greeted: false, kind: null, returned: false });
  const answer = useEffectEvent(onAnswer);
  const back = useEffectEvent(onBack);
  const conduct = useEffectEvent(async signal => {
    const { speaker, listener } = roomParts(), { script } = phrases, now = memory.current;
    const opening = openingFor(script, now, turn);
    memory.current = { greeted: true, kind: script.kindOf(turn), returned: false };
    const show = change => {
      if (signal.aborted) return;
      setView(v => ({ ...v, ...change, id: turn.id }));
      if (AWAITING.includes(change.activity) && next) {
        speaker.prepare([openingFor(script, memory.current, next), script.question(next)].filter(Boolean).join(' '), nextVoice);
      }
    };
    const reply = await ask({ turn, phrases, opening, voice, speaker, listener, signal, show });
    if (!reply) return;
    if (reply.kind === 'waiting') { show({ activity: 'waiting', heard: '' }); return; }
    if (reply.name === 'stop') { leaveRoom(); return; }
    if (reply.kind === 'answer') await pause(SHOWN_MS);
    if (signal.aborted) return;
    memory.current.returned = reply.kind !== 'answer';
    if (reply.kind === 'answer') answer(turn.picks === 1 ? reply.ids[0] : reply.ids);
    else if (!back()) setAgain(n => n + 1); // няма накъде назад: задава същия въпрос
  });

  const id = turn.id;
  useEffect(() => {
    if (!active) return;
    const control = new AbortController();
    const start = setTimeout(() => {
      setView({ ...QUIET, id });
      conduct(control.signal).catch(failRoom);
    });
    return () => { clearTimeout(start); control.abort(); };
  }, [active, id, again]);

  return { ...(active && view.id === id ? view : QUIET), repeat: () => setAgain(n => n + 1) };
}
