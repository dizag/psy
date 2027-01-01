import { useState } from 'react';
import { useLanguage } from '../hooks/useLanguage.js';
import { useText } from '../i18n/useText.js';
import { phrasebookFor } from './phrasebook.js';
import { turnsOf } from './turns.js';
import { useInterview } from './useInterview.js';

/** Въпросите на глас: твърденията от списък се задават едно по едно.
 *  turn е въпросът, beat – поредният му номер в теста; voiceAt(beat) казва с чий глас е. */
export function useTalk({ test, run, active, voiceAt }) {
  const t = useText();
  const [language] = useLanguage();
  const { page, pages, index } = run;
  const [place, setPlace] = useState({ index, item: 0 });
  const item = place.index === index ? place.item : 0;
  const yesNo = { yes: t('voice.yes'), no: t('voice.no') };
  const turns = turnsOf(test, page, yesNo), following = pages[index + 1];
  const turn = turns[item];
  const beat = pages.slice(0, index).reduce((sum, p) => sum + p.qs.length, item);

  const answer = value => {
    if (page.kind !== 'checkgroup') { run.answer(turn.id, value); return; }
    run.mark(turn.id, value === 'yes');
    if (item + 1 < turns.length) setPlace({ index, item: item + 1 });
    else run.next();
  };
  /** false, ако вече е на първия въпрос. */
  const back = () => {
    if (item > 0) setPlace({ index, item: item - 1 });
    else if (index > 0) run.back();
    else return false;
    return true;
  };
  const view = useInterview({
    active, turn, voice: voiceAt(beat), nextVoice: voiceAt(beat + 1), phrases: phrasebookFor(language),
    next: turns[item + 1] ?? (following && turnsOf(test, following, yesNo)[0]),
    onAnswer: answer, onBack: back,
  });
  return { ...view, turn, beat, answer, back };
}
