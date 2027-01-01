import { useEffect, useRef } from 'react';
import { balloonShapeFor, hostFor, voiceFor } from '../cast/casting.js';
import { useQuizKeys } from '../hooks/useQuizKeys.js';
import { useText } from '../i18n/useText.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { progressOf } from '../lib/quizProgress.js';
import { Stage } from '../components/Stage.jsx';
import { Tray } from '../components/Tray.jsx';
import { levelDuring } from '../voice/level.js';
import { useRoom } from '../voice/useRoom.js';
import { useTalk } from '../voice/useTalk.js';
import { AnswerArea } from './AnswerArea.jsx';
import { QuizHead } from './QuizHead.jsx';
import { StatementChoices } from './StatementChoices.jsx';
import { VoiceControls } from './VoiceControls.jsx';
import './Quiz.css';

/** Екранът с въпросите: водещият пита, отговорите са под него. */
export function Quiz({ test, run, onExit }) {
  const t = useText();
  const { page, index, answers } = run;
  const spoken = useRoom().status === 'on';
  const talk = useTalk({ test, run, active: spoken, voiceAt: beat => voiceFor(test.number, beat) });
  const isCheck = page.kind === 'checkgroup';
  const byPage = isCheck && !spoken;
  const oneByOne = isCheck && spoken; // твърденията от списъка едно по едно
  const line = byPage ? page.title || t('quiz.check_title') : talk.turn.text;
  const beat = spoken ? talk.beat : index;
  const host = hostFor(test.number, beat);
  const back = oneByOne ? talk.back : run.back;
  const heading = useRef(null);

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [beat]);
  useQuizKeys({ onBack: back, onEnter: byPage ? run.next : undefined });

  const kind = byPage ? 'page' : oneByOne ? 'spoken' : 'question';
  return (
    <main className="wizard">
      <QuizHead title={test.title} progress={progressOf(kind, { test, run, beat })}
        onExit={onExit} onBack={beat > 0 ? back : undefined} />

      <Stage host={host} beat={beat} level={levelDuring(talk.activity)}
        expression={page.qs[0].mood} shape={balloonShapeFor(line)}>
        <h1 className="qtext" data-long={line.length > 130} ref={heading} tabIndex={-1}>{hyphenateLong(line)}</h1>
        {byPage && <p className="qhint">{test.checklist_prompt ?? t('quiz.check_hint')}</p>}
      </Stage>

      <Tray tone={host.backdrop}>
        {oneByOne
          ? <StatementChoices turn={talk.turn} answers={answers} draft={talk.chosen} onAnswer={talk.answer} />
          : <AnswerArea test={test} page={page} run={run} draft={talk.chosen} />}
      </Tray>
      <VoiceControls talk={talk} voice={host.character.voice} canTap />

      {test.instructions && (
        <details className="quiz-help"><summary>{t('quiz.help')}</summary><p>{test.instructions}</p></details>
      )}
    </main>
  );
}
