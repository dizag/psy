import './Button.css';

/** Обикновен бутон за навигация; primary е основното действие на екрана. */
export function Button({ primary = false, ...props }) {
  return <button type="button" className={primary ? 'btn btn-primary' : 'btn'} {...props} />;
}
