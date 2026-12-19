import { useEffect, useRef } from 'react';
import { answeredCount } from '../core.js';
import { hostFor, expressionFor, balloonShapeFor } from '../cast/casting.js';
import { useQuizKeys } from '../hooks/useQuizKeys.js';
import { choicesOf, lineOf, picksOf } from '../lib/choices.js';
import { hyphenateLong } from '../lib/hyphenate.js';
import { Button } from '../components/Button.jsx';
import { Choices } from '../components/Choices.jsx';
import { Stage } from '../components/Stage.jsx';
import { Tray } from '../components/Tray.jsx';
import './Quiz.css';

const CHECK_HINT = 'Отбележете всичко, което се отнася за вас.';

function Checklist({ questions, answers, onToggle }) {
  return (
    <div className="checklist">
      {questions.map(q => (
        <label key={q.id}>
          <input type="checkbox" checked={Boolean(answers[q.id]?.length)} onChange={() => onToggle(q.id)} />
          <span>{q.text}</span>
        </label>
      ))}
    </div>
  );
}

export function Quiz({ test, run, onExit }) {
  const { page, index, answers } = run;
  const isCheck = page.kind === 'checkgroup';
  const question = page.qs[0];
  const line = isCheck ? page.title : lineOf(question);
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
        <Button onClick={onExit}>Всички тестове</Button>
        <p className="quiz-title">{test.title}</p>
        <Button onClick={run.back} disabled={index === 0}>Назад</Button>
        <div className="quiz-progress">
          <progress value={done} max={total} aria-label="Напредък" />
          <p className="qnum">{index + 1} от {run.pages.length}</p>
        </div>
      </header>

      <Stage host={host} beat={index}
        expression={expressionFor(line)} shape={balloonShapeFor(line)}>
        <h1 className="qtext" data-long={line.length > 130} ref={heading} tabIndex={-1}>{hyphenateLong(line)}</h1>
        {isCheck && <p className="qhint">{test.checklist_prompt ?? CHECK_HINT}</p>}
      </Stage>

      <Tray tone={host.backdrop}>
        {isCheck ? (
          <>
            <Checklist questions={page.qs} answers={answers} onToggle={run.toggle} />
            <div className="quiz-next"><Button primary onClick={run.next}>Готово</Button></div>
          </>
        ) : (
          <Choices key={question.id} choices={choicesOf(test, question)} picks={picksOf(question)}
            value={answers[question.id]} onAnswer={value => run.answer(question.id, value)} />
        )}
      </Tray>

      {test.instructions && (
        <details className="quiz-help"><summary>Указания към теста</summary><p>{test.instructions}</p></details>
      )}
    </main>
  );
}
