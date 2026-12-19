import './Checklist.css';

/** Списък с отметки за една страница твърдения. */
export function Checklist({ questions, answers, onToggle }) {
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
