import './backdrops.css';
import './Panel.css';

/** Комиксовата рамка с фон; каквото е в нея, се реже по ръба ѝ. */
export function Panel({ ref, backdrop, children }) {
  return <div className="panel" data-backdrop={backdrop} ref={ref}>{children}</div>;
}
