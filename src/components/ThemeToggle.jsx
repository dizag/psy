import { useTheme } from '../hooks/useTheme.js';
import { useText } from '../i18n/useText.js';
import { IconButton } from './IconButton.jsx';
import './ThemeToggle.css';

const MOON = <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />;
const SUN = (
  <>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </>
);
/** Бутонът показва темата, към която ще премине. */
const SWITCH_FROM = {
  light: { to: 'dark', label: 'theme.dark', icon: MOON },
  dark: { to: 'light', label: 'theme.light', icon: SUN },
};

export function ThemeToggle() {
  const t = useText();
  const [theme, setTheme] = useTheme();
  const { to, label, icon } = SWITCH_FROM[theme];
  return (
    <IconButton className="theme-toggle" label={t(label)} icon={icon} onClick={() => setTheme(to)} />
  );
}
