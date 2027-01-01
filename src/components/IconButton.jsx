import { Icon } from './Icon.jsx';
import './IconButton.css';

/** Бутон само с иконка; името му остава за екранните четци и при посочване.
 *  quiet е без кутия, за навигация върху картинка. */
export function IconButton({ label, icon, quiet = false, className = '', ...props }) {
  return (
    <button type="button" className={`icon-btn ${className}`.trim()} data-quiet={quiet || undefined}
      aria-label={label} title={label} {...props}>
      <Icon>{icon}</Icon>
    </button>
  );
}
