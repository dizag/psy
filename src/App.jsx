import { useLayoutEffect, useState } from 'react';
import { useJson } from './hooks/useJson.js';
import { Catalog } from './views/Catalog.jsx';
import { Notice } from './views/Notice.jsx';
import { TestSession } from './views/TestSession.jsx';

export default function App() {
  const [picked, setPicked] = useState(null);
  const manifest = useJson('tests/tests.json');
  const test = useJson(picked && `tests/${picked.file}`);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [picked]);

  const error = manifest.error || test.error;
  if (error) return <Notice>Не успях да заредя {error}. Презареди страницата.</Notice>;
  if (!manifest.data || (picked && !test.data)) return <Notice>Зареждане…</Notice>;
  if (!picked) return <Catalog manifest={manifest.data} onPick={setPicked} />;
  return <TestSession key={picked.id} test={test.data} onExit={() => setPicked(null)} />;
}
