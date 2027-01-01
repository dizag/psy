import './LoadingDots.css';

/** Балонче с три точки: „чакай малко“. Показва се чак ако чакането се проточи,
 *  освен при atOnce. Същото е и в index.html, преди приложението да тръгне. */
export function LoadingDots({ atOnce = false }) {
  return <span className="loading-dots" data-at-once={atOnce || undefined} aria-hidden="true"><i /><i /><i /></span>;
}
