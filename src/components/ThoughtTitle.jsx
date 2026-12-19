import './ThoughtTitle.css';

/** Заглавие като неизказана мисъл. Стои от страната на героя над него (side: left
 *  или right), а кръгчетата намаляват нагоре към него. */
export function ThoughtTitle({ side = 'left', children }) {
  return (
    <h2 className="thought-title" data-side={side}>
      <svg viewBox="0 0 40 32" aria-hidden="true">
        <circle cx="4" cy="4" r="3" /><circle cx="14" cy="11" r="5" /><circle cx="29" cy="21" r="8" />
      </svg>
      {children}
    </h2>
  );
}
