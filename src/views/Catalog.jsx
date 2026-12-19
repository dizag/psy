import { useState } from 'react';
import { TestBanner } from '../components/TestBanner.jsx';
import './Catalog.css';

const matches = (m, s) => !s || `${m.id} ${m.number} ${m.title}`.toLowerCase().includes(s);
const isPlayable = m => m.status === 'ok';
const UNAVAILABLE = { missing: 'Липсва в книгата', partial: 'Непълен, не се попълва' };

function TestRow({ test, onPick }) {
  const playable = isPlayable(test);
  return (
    <li>
      <button type="button" className="test-row" disabled={!playable} onClick={() => onPick(test)}>
        <span className="tnum">{String(test.number).padStart(2, '0')}</span>
        <span className="tmain">
          <strong>{test.title}</strong>
          <span className="tmeta">
            {playable ? `${test.count} въпроса` : UNAVAILABLE[test.status] ?? 'Не се попълва'}
          </span>
        </span>
      </button>
    </li>
  );
}

export function Catalog({ manifest, onPick }) {
  const [query, setQuery] = useState('');
  const list = manifest.filter(m => matches(m, query.trim().toLowerCase()));
  return (
    <main className="catalog">
      <h1 className="catalog-name">Пси-Тест</h1>
      <TestBanner tests={manifest.filter(isPlayable)} onPick={onPick} />
      <div className="catalog-bar">
        <h2>Тестове</h2>
        <input type="search" aria-label="Търсене по номер или име" placeholder="Номер или име"
          value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <ul className="tests">
        {list.map(m => <TestRow key={m.id} test={m} onPick={onPick} />)}
      </ul>
      {list.length === 0 && <p className="catalog-empty">Няма тест с „{query}“. Опитай с друга дума.</p>}
    </main>
  );
}
