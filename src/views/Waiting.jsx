import { LoadingDots } from '../components/LoadingDots.jsx';
import './Waiting.css';

/** Цял екран, докато се зареди съдържанието. children казва какво се чака. */
export function Waiting({ atOnce, children }) {
  return (
    <main className="waiting" role="status">
      <div className="waiting-sign">
        <LoadingDots atOnce={atOnce} />
        <p>{children}</p>
      </div>
    </main>
  );
}
