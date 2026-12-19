import { useLayoutEffect, useState } from 'react';
import { useLanguage } from './hooks/useLanguage.js';
import { useTestFile } from './hooks/useTestFile.js';
import { TextProvider } from './i18n/TextProvider.jsx';
import { useText } from './i18n/useText.js';
import { SiteFooter } from './components/SiteFooter.jsx';
import { Catalog } from './views/Catalog.jsx';
import { Notice } from './views/Notice.jsx';
import { TestSession } from './views/TestSession.jsx';

/** Текущият екран: съобщение, списъкът с тестове или избраният тест. */
function Screen() {
  const t = useText();
  const [language] = useLanguage();
  const [picked, setPicked] = useState(null);
  const manifest = useTestFile('tests.json', language);
  const test = useTestFile(picked?.file ?? null, language);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [picked]);

  const error = manifest.error || test.error;
  if (error) return <Notice>{t('app.error', { file: error })}</Notice>;
  if (!manifest.data || (picked && !test.data)) return <Notice>{t('app.loading')}</Notice>;
  if (!picked) return <Catalog manifest={manifest.data} onPick={setPicked} />;
  return <TestSession key={picked.id} test={test.data} onExit={() => setPicked(null)} />;
}

export default function App() {
  return <TextProvider><Screen /><SiteFooter /></TextProvider>;
}
