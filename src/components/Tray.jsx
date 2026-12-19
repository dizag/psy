import { BackdropFade } from './BackdropFade.jsx';
import './Tray.css';

/** Комиксова рамка за съдържание под сцената. tone е името на фона на сцената:
 *  тук той е приглушен и в едър план. Подай всички tones, ако tone се сменя и
 *  трябва да прелива; иначе смяната е рязка, като в нов кадър. */
export function Tray({ tone, tones = [tone], children }) {
  return (
    <div className="tray">
      <BackdropFade names={tones} current={tone} />
      {children}
    </div>
  );
}
