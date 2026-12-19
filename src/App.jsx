import { useLayoutEffect, useState } from 'react';
import { useJson } from './hooks/useJson.js';
import { useText } from './i18n/useText.js';
import { SiteFooter } from './components/SiteFooter.jsx';
import { Catalog } from './views/Catalog.jsx';
import { Notice } from './views/Notice.jsx';
import { TestSession } from './views/TestSession.jsx';

/** Текущият екран: съобщение, списъкът с тестове или избраният тест. */
function Screen() {
  const t = useText();
  const [picked, setPicked] = useState(null);
  const manifest = useJson('tests/tests.json');
  const test = useJson(picked && `tests/${picked.file}`);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [picked]);

  const error = manifest.error || test.error;
  if (error) return <Notice>{t('app.error', { file: error })}</Notice>;
  if (!manifest.data || (picked && !test.data)) return <Notice>{t('app.loading')}</Notice>;
  if (!picked) return <Catalog manifest={manifest.data} onPick={setPicked} />;
  return <TestSession key={picked.id} test={test.data} onExit={() => setPicked(null)} />;
}

export default function App() {
  return <><Screen /><SiteFooter /></>;
}
