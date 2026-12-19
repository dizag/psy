import './IconButton.css';

/** Бутон само с иконка; името му остава за екранните четци и при посочване. */
export function IconButton({ label, icon, className = '', ...props }) {
  return (
    <button type="button" className={`icon-btn ${className}`.trim()} aria-label={label} title={label} {...props}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
    </button>
  );
}
