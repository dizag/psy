import { useState } from 'react';
import { SHOW_BACKDROPS, useTestShow } from '../hooks/useTestShow.js';
import { useText } from '../i18n/useText.js';
import { TestBanner } from '../components/TestBanner.jsx';
import { Tray } from '../components/Tray.jsx';
import { VoiceChoice } from './VoiceChoice.jsx';
import './Catalog.css';

const matches = (m, s) => !s || `${m.id} ${m.number} ${m.title}`.toLowerCase().includes(s);
const isPlayable = m => m.status === 'ok';
function metaOf(test, t) {
  if (!isPlayable(test)) return t(`catalog.${test.status}`);
  return test.count === 1 ? t('catalog.count_one') : t('catalog.count', { count: test.count });
}

function TestRow({ test, onPick }) {
  const t = useText();
  return (
    <li>
      <button type="button" className="test-row" disabled={!isPlayable(test)} onClick={() => onPick(test)}>
        <span className="tnum">{String(test.number).padStart(2, '0')}</span>
        <span className="tmain">
          <strong>{test.title}</strong>
          <span className="tmeta">{metaOf(test, t)}</span>
        </span>
      </button>
    </li>
  );
}

export function Catalog({ manifest, onPick }) {
  const t = useText();
  const [query, setQuery] = useState('');
  const show = useTestShow(manifest.filter(isPlayable));
  const list = manifest.filter(m => matches(m, query.trim().toLowerCase()));
  return (
    <main className="catalog">
      <TestBanner show={show} onPick={onPick} />
      <h1>{t('catalog.title')}</h1>
      <input type="search" aria-label={t('catalog.search')} placeholder={t('catalog.placeholder')}
        value={query} onChange={e => setQuery(e.target.value)} />
      <VoiceChoice />
      <Tray tone={show.cover.backdrop} tones={SHOW_BACKDROPS}>
        {list.length > 0
          ? <ul className="tests">{list.map(m => <TestRow key={m.id} test={m} onPick={onPick} />)}</ul>
          : <p className="catalog-empty">{t('catalog.empty', { query })}</p>}
      </Tray>
    </main>
  );
}
