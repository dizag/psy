import { useLanguage } from '../hooks/useLanguage.js';
import { LANGUAGES } from '../i18n/languages.js';
import { useText } from '../i18n/useText.js';
import './LanguagePicker.css';

export function LanguagePicker() {
  const t = useText();
  const [language, setLanguage] = useLanguage();
  return (
    <div className="language-picker" role="group" aria-label={t('language.pick')}>
      {LANGUAGES.map(({ id, name }) => (
        <button key={id} type="button" lang={id} title={name} aria-label={name} aria-pressed={id === language}
          onClick={() => setLanguage(id)}>{id.toUpperCase()}</button>
      ))}
    </div>
  );
}
