import './Icon.css';

/** Знак от icons.jsx. Размерът и дебелината на линията са --icon-size и --icon-stroke. */
export function Icon({ children }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{children}</svg>;
}
