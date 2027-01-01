import { Choices } from '../components/Choices.jsx';

/** Едно твърдение от списъка, зададено като въпрос с „да“ и „не“. */
export function StatementChoices({ turn, answers, draft, onAnswer }) {
  const saved = answers[turn.id];
  return <Choices key={`${turn.id} ${draft}`} choices={turn.choices} picks={1} onAnswer={onAnswer}
    value={draft[0] ?? (saved && (saved.length ? 'yes' : 'no'))} />;
}
