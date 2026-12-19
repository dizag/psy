import { balloonPath } from '../lib/balloonPath.js';
import './Balloon.css';

/** Балон, който приема размера на текста. layout = {width, height, target}. */
export function Balloon({ ref, shape = 'speech', layout, children }) {
  return (
    <div className="balloon" ref={ref}>
      {layout && (
        <svg className="balloon-shape" width={layout.width} height={layout.height} aria-hidden="true">
          <path d={balloonPath({ ...layout, shape })} />
        </svg>
      )}
      <div className="balloon-text">{children}</div>
    </div>
  );
}
