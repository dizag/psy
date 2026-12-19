import { useEffect, useRef } from 'react';
import { answeredCount } from '../core.js';
import { hostFor, balloonShapeFor } from '../cast/casting.js';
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
import './Quiz.css';

/** Отговорите според вида на страницата: списък, подреждане или избор. */
function AnswerArea({ test, page, run }) {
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
    value: run.answers[question.id],
    onAnswer: value => run.answer(question.id, value),
  };
  return page.kind === 'ranking'
    ? <Ranking {...props} />
    : <Choices key={question.id} picks={picksOf(question)} {...props} />;
}

export function Quiz({ test, run, onExit }) {
  const t = useText();
  const { page, index, answers } = run;
  const isCheck = page.kind === 'checkgroup';
  const question = page.qs[0];
  const line = isCheck ? page.title || t('quiz.check_title') : question.text;
  const host = hostFor(test.number, index);
  const heading = useRef(null);

  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [index]);
  useQuizKeys({
    onBack: run.back,
    onEnter: isCheck ? run.next : undefined,
  });

  const done = isCheck ? index : answeredCount(test, answers);
  const total = isCheck ? run.pages.length : test.questions.length;
  return (
    <main className="wizard">
      <header className="quiz-head">
        <IconButton label={t('nav.all')} icon={LIST} onClick={onExit} />
        <p className="quiz-title">{test.title}</p>
        <IconButton label={t('nav.back')} icon={ARROW_LEFT} onClick={run.back} disabled={index === 0} />
        <div className="quiz-progress">
          <progress value={done} max={total} aria-label={t('quiz.progress')} />
          <p className="qnum">{t('quiz.step', { step: index + 1, total: run.pages.length })}</p>
        </div>
      </header>

      <Stage host={host} beat={index}
        expression={question.mood} shape={balloonShapeFor(line)}>
        <h1 className="qtext" data-long={line.length > 130} ref={heading} tabIndex={-1}>{hyphenateLong(line)}</h1>
        {isCheck && <p className="qhint">{test.checklist_prompt ?? t('quiz.check_hint')}</p>}
      </Stage>

      <Tray tone={host.backdrop}>
        <AnswerArea test={test} page={page} run={run} />
      </Tray>

      {test.instructions && (
        <details className="quiz-help"><summary>{t('quiz.help')}</summary><p>{test.instructions}</p></details>
      )}
    </main>
  );
}
