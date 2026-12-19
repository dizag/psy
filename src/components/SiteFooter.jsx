import { LanguagePicker } from './LanguagePicker.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';
import './SiteFooter.css';

/** Лентата най-долу на всеки екран: линк към gragra.one, език и тема.
 *  `wide`: широката колона на списъка вместо тази на теста.
 *  Линкът е в нов раздел, за да не се губи започнат тест. */
export function SiteFooter({ wide }) {
  return (
    <footer className="site-footer" data-wide={wide || undefined}>
      <div className="site-footer-row">
        <a href="https://gragra.one" target="_blank" rel="noopener">gragra.one</a>
        <div className="site-footer-tools"><LanguagePicker /><ThemeToggle /></div>
      </div>
    </footer>
  );
}
