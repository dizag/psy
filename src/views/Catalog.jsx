import { useState } from 'react';
import { SHOW_BACKDROPS, useTestShow } from '../hooks/useTestShow.js';
import { TestBanner } from '../components/TestBanner.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { Tray } from '../components/Tray.jsx';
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
  const show = useTestShow(manifest.filter(isPlayable));
  const list = manifest.filter(m => matches(m, query.trim().toLowerCase()));
  return (
    <main className="catalog">
      <TestBanner show={show} onPick={onPick} />
      <h1>Тестове</h1>
      <div className="catalog-bar">
        <input type="search" aria-label="Търсене по номер или име" placeholder="Номер или име"
          value={query} onChange={e => setQuery(e.target.value)} />
        <ThemeToggle />
      </div>
      <Tray tone={show.cover.backdrop} tones={SHOW_BACKDROPS}>
        {list.length > 0
          ? <ul className="tests">{list.map(m => <TestRow key={m.id} test={m} onPick={onPick} />)}</ul>
          : <p className="catalog-empty">Няма тест с „{query}“. Опитайте с друга дума.</p>}
      </Tray>
    </main>
  );
}
