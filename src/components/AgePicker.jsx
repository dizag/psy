import { useText } from '../i18n/useText.js';
import { Button } from './Button.jsx';
import './AgePicker.css';

/** Избор на възраст, когато тълкуването зависи от нея. ages: [{id, label}]. */
export function AgePicker({ ages, value, onChange }) {
  const t = useText();
  return (
    <div className="agepick" role="group" aria-label={t('result.age')}>
      <span>{t('result.age')}</span>
      {ages.map(({ id, label }) => (
        <Button key={id} aria-pressed={value === id} onClick={() => onChange(id)}>{label}</Button>
      ))}
    </div>
  );
}
