/* Един въпрос като разговор: казва го, слуша, разбира, пита пак. Говоренето и слушането са портове. */

const TRIES = 3; // толкова пъти пита, преди да изчака човека

/** Новите отговори към вече казаните. При подреждане последният неназован се подразбира. */
function collect(chosen, ids, { choices, picks }) {
  const all = [...new Set([...chosen, ...ids])];
  const rest = choices.filter(c => !all.includes(c.id));
  return picks === choices.length && rest.length === 1 ? [...all, rest[0].id] : all;
}

/** turn: {text, choices, picks, shared}; phrases: {script, matchReply} на езика; opening: какво да каже преди въпроса.
 *  show({activity, heard, chosen}) описва какво става.
 *  → {kind: 'answer', ids} · {kind: 'command', name: 'back' | 'stop'} · {kind: 'waiting'} · null при отказ */
export async function ask({ turn, phrases: { script, matchReply }, opening = '', voice, speaker, listener, signal, show }) {
  const say = async text => {
    show({ activity: 'speaking' });
    await speaker.say(text, voice, signal);
  };
  let chosen = [], failed = 0;
  let line = [opening, script.question(turn)].filter(Boolean).join(' ');
  while (!signal.aborted) {
    await say(line);
    if (signal.aborted) break;
    const heard = await listener.hear({
      signal,
      onPreparing: () => show({ activity: 'preparing', heard: '' }),
      onListening: () => show({ activity: 'listening', heard: '' }),
      onPartial: text => show({ heard: text }),
    });
    if (signal.aborted) break;
    show({ activity: 'thinking', heard });
    const reply = heard ? matchReply(heard, turn.choices, turn.picks) : { kind: 'silence' };

    if (reply.kind === 'answer') {
      const all = collect(chosen, reply.ids, turn);
      if (all.length <= turn.picks) {
        chosen = all;
        failed = 0;
        show({ chosen });
        if (chosen.length === turn.picks) return { kind: 'answer', ids: chosen };
        line = script.more(turn.picks - chosen.length);
        continue;
      }
    }
    if (reply.kind === 'command' && reply.name !== 'repeat') return reply;
    if (reply.kind === 'command') { line = script.question(turn); failed = 0; continue; }
    if (++failed === TRIES) {
      await say(script.waiting());
      return signal.aborted ? null : { kind: 'waiting' };
    }
    line = reply.kind === 'silence' ? script.silence(turn) : script.unclear(turn);
  }
  return null;
}
