import './backdrops.css';
import './BackdropFade.css';

/** Няколко фона един върху друг; current прелива над предишния. */
export function BackdropFade({ names, current }) {
  return (
    <div className="backdrop-fade" aria-hidden="true">
      {names.map(name => <div key={name} data-backdrop={name} data-current={name === current} />)}
    </div>
  );
}
