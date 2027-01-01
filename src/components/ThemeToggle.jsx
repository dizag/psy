import { useTheme } from '../hooks/useTheme.js';
import { useText } from '../i18n/useText.js';
import { IconButton } from './IconButton.jsx';
import { MOON, SUN } from './icons.jsx';
import './ThemeToggle.css';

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
    <IconButton quiet className="theme-toggle" label={t(label)} icon={icon} onClick={() => setTheme(to)} />
  );
}
