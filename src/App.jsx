import { useLayoutEffect, useState } from 'react';
import { useLanguage } from './hooks/useLanguage.js';
import { useTestFile } from './hooks/useTestFile.js';
import { TextProvider } from './i18n/TextProvider.jsx';
import { useText } from './i18n/useText.js';
import { SiteFooter } from './components/SiteFooter.jsx';
import { Catalog } from './views/Catalog.jsx';
import { Notice } from './views/Notice.jsx';
import { Waiting } from './views/Waiting.jsx';
import { TestSession } from './views/TestSession.jsx';

/** Текущият екран: чакане, съобщение, списъкът с тестове или избраният тест. */
function Screen({ picked, setPicked }) {
  const t = useText();
  const [language] = useLanguage();
  const manifest = useTestFile('tests.json', language);
  const test = useTestFile(picked?.file ?? null, language);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [picked]);

  const error = manifest.error || test.error;
  if (error) return <Notice>{t('app.error', { file: error })}</Notice>;
  if (!manifest.data || (picked && !test.data)) return <Waiting atOnce={!picked}>{t('app.loading')}</Waiting>;
  if (!picked) return <Catalog manifest={manifest.data} onPick={setPicked} />;
  return <TestSession key={picked.id} test={test.data} onExit={() => setPicked(null)} />;
}

export default function App() {
  const [picked, setPicked] = useState(null);
  return (
    <TextProvider>
      <Screen picked={picked} setPicked={setPicked} />
      <SiteFooter wide={!picked} />
    </TextProvider>
  );
}
