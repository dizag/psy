import { useEffect, useRef, useState } from 'react';
import { answeredCount } from '../core.js';
import { hostFor, talkingHostFor, balloonShapeFor } from '../cast/casting.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { useQuizKeys } from '../hooks/useQuizKeys.js';
import { useText } from '../i18n/useText.js';
import { choicesOf, picksOf } from '../lib/choices.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { Button } from '../components/Button.jsx';
import { Checklist } from '../components/Checklist.jsx';
import { Choices } from '../components/Choices.jsx';
import { IconButton } from '../components/IconButton.jsx';
import { ARROW_LEFT, LIST } from '../components/icons.jsx';
import { Ranking } from '../components/Ranking.jsx';
import { Stage } from '../components/Stage.jsx';
import { Tray } from '../components/Tray.jsx';
import { voiceLevel } from '../voice/level.js';
import { phrasebookFor } from '../voice/phrasebook.js';
import { turnsOf } from '../voice/turns.js';
import { useInterview } from '../voice/useInterview.js';
import { useRoom } from '../voice/useRoom.js';
import { VoiceControls } from './VoiceControls.jsx';
import './Quiz.css';

/** Едно твърдение от списъка, зададено като въпрос с „да“ и „не“. */
function StatementChoices({ turn, answers, draft, onAnswer }) {
  const saved = answers[turn.id];
  return <Choices key={`${turn.id} ${draft}`} choices={turn.choices} picks={1} onAnswer={onAnswer}
    value={draft[0] ?? (saved && (saved.length ? 'yes' : 'no'))} />;
}

/** Отговорите според вида на страницата: списък, подреждане или избор.
 *  draft са казаните на глас, но още незаписани отговори. */
function AnswerArea({ test, page, run, draft }) {
  const t = useText();
  if (page.kind === 'checkgroup') {
    return (
      <>
        <Checklist questions={page.qs} answers={run.answers} onToggle={run.toggle} />
        <div className="quiz-next"><Button primary onClick={run.next}>{t('quiz.done')}</Button></div>
      </>
    );
  }
  const question = page.qs[0];
  const props = {
    choices: choicesOf(test, question),
    value: draft.length ? draft : run.answers[question.id],
    onAnswer: value => run.answer(question.id, value),
  };
  return page.kind === 'ranking'
    ? <Ranking key={`${draft}`} {...props} />
    : <Choices key={`${question.id} ${draft}`} picks={picksOf(question)} {...props} />;
}

/** Въпросите на глас: твърденията от списък се задават едно по едно. */
function useTalk({ test, run, active, voice }) {
  const t = useText();
  const [language] = useLanguage();
  const { page, pages, index } = run;
  const [place, setPlace] = useState({ index, item: 0 });
  const item = place.index === index ? place.item : 0;
  const yesNo = { yes: t('voice.yes'), no: t('voice.no') };
  const turns = turnsOf(test, page, yesNo), following = pages[index + 1];
  const turn = turns[item];
  const isCheck = page.kind === 'checkgroup';
  const beat = pages.slice(0, index).reduce((sum, p) => sum + p.qs.length, item);

  const answer = value => {
    if (!isCheck) { run.answer(turn.id, value); return; }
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
    active, turn, beat, voice, phrases: phrasebookFor(language),
    next: turns[item + 1] ?? (following && turnsOf(test, following, yesNo)[0]),
    onAnswer: answer, onBack: back,
  });
  return { ...view, turn, beat, answer, back };
}

export function Quiz({ test, run, onExit }) {
  const t = useText();
  const spoken = useRoom().status === 'on';
  const { page, index, answers } = run;
  const isCheck = page.kind === 'checkgroup';
  const question = page.qs[0];
  const host = spoken ? talkingHostFor(test.number) : hostFor(test.number, index);
  const talk = useTalk({ test, run, active: spoken, voice: host.character.voice });
  const oneByOne = spoken && isCheck; // твърденията от списъка едно по едно
  const line = isCheck && !oneByOne ? page.title || t('quiz.check_title') : talk.turn.text;
  const beat = spoken ? talk.beat : index;
  const back = oneByOne ? talk.back : run.back;
  const heading = useRef(null);

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [beat]);
  useQuizKeys({
    onBack: back,
    onEnter: isCheck && !oneByOne ? run.next : undefined,
  });

  const byPage = isCheck && !oneByOne;
  const done = byPage ? index : oneByOne ? beat : answeredCount(test, answers);
  const total = byPage ? run.pages.length : test.questions.length;
  const step = oneByOne ? { step: beat + 1, total } : { step: index + 1, total: run.pages.length };
  return (
    <main className="wizard">
      <header className="quiz-head">
        <IconButton label={t('nav.all')} icon={LIST} onClick={onExit} />
        <p className="quiz-title">{test.title}</p>
        <IconButton label={t('nav.back')} icon={ARROW_LEFT} onClick={back} disabled={beat === 0} />
        <div className="quiz-progress">
          <progress value={done} max={total} aria-label={t('quiz.progress')} />
          <p className="qnum">{t('quiz.step', step)}</p>
        </div>
      </header>

      <Stage host={host} beat={beat} level={talk.activity === 'speaking' ? voiceLevel : undefined}
        expression={question.mood} shape={balloonShapeFor(line)}>
        <h1 className="qtext" data-long={line.length > 130} ref={heading} tabIndex={-1}>{hyphenateLong(line)}</h1>
        {byPage && <p className="qhint">{test.checklist_prompt ?? t('quiz.check_hint')}</p>}
      </Stage>

      <Tray tone={host.backdrop}>
        {oneByOne
          ? <StatementChoices turn={talk.turn} answers={answers} draft={talk.chosen} onAnswer={talk.answer} />
          : <AnswerArea test={test} page={page} run={run} draft={talk.chosen} />}
      </Tray>
      <VoiceControls talk={talk} canTap />

      {test.instructions && (
        <details className="quiz-help"><summary>{t('quiz.help')}</summary><p>{test.instructions}</p></details>
      )}
    </main>
  );
}
