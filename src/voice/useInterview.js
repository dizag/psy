import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { ask } from './conversation.js';
import { failRoom, leaveRoom, roomParts } from './room.js';

const SHOWN_MS = 450; // толкова се вижда избраният отговор, преди да дойде следващият въпрос
const QUIET = { activity: 'idle', heard: '', chosen: [] };
const pause = ms => new Promise(resolve => { setTimeout(resolve, ms); });

/** Какво казва преди въпроса: поздрав, връзка с отговора и указание, когато е нужно. */
function openingFor(script, memory, turn, beat) {
  const kind = script.kindOf(turn);
  return [
    memory.greeted ? memory.link && (memory.link === 'back' ? script.goingBack() : script.acknowledge(beat)) : script.greeting(),
    memory.kind !== kind && script.howTo(turn.choices, turn.picks),
  ].filter(Boolean).join(' ');
}

/** Задава turn на глас, щом active, и съобщава отговора. При смяна на turn започва новия.
 *  next е вероятният следващ въпрос: звукът му се подготвя предварително. phrases са думите на езика. */
export function useInterview({ active, turn, next, beat, voice, phrases, onAnswer, onBack }) {
  const [view, setView] = useState(QUIET);
  const [again, setAgain] = useState(0);
  const memory = useRef({ greeted: false, kind: null, link: null });
  const answer = useEffectEvent(onAnswer);
  const back = useEffectEvent(onBack);
  const conduct = useEffectEvent(async signal => {
    const { speaker, listener } = roomParts(), { script } = phrases, now = memory.current;
    const opening = openingFor(script, now, turn, beat);
    memory.current = { greeted: true, kind: script.kindOf(turn), link: null };
    const show = change => {
      if (signal.aborted) return;
      setView(v => ({ ...v, ...change, id: turn.id }));
      if (change.activity === 'listening' && next) {
        const before = { ...memory.current, link: 'answer' };
        speaker.prepare([openingFor(script, before, next, beat + 1), script.question(next)].filter(Boolean).join(' '), voice);
      }
    };
    const reply = await ask({ turn, phrases, opening, voice, speaker, listener, signal, show });
    if (!reply) return;
    if (reply.kind === 'waiting') { show({ activity: 'waiting', heard: '' }); return; }
    if (reply.name === 'stop') { leaveRoom(); return; }
    if (reply.kind === 'answer') await pause(SHOWN_MS);
    if (signal.aborted) return;
    memory.current.link = reply.kind === 'answer' ? 'answer' : 'back';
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
