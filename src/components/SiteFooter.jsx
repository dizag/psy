import { ThemeToggle } from './ThemeToggle.jsx';
import './SiteFooter.css';

/** Лентата най-долу на всеки екран: линк към gragra.one и смяна на темата.
 *  Линкът е в нов раздел, за да не се губи започнат тест. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-row">
        <a href="https://gragra.one" target="_blank" rel="noopener">gragra.one</a>
        <ThemeToggle />
      </div>
    </footer>
  );
}
