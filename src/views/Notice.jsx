import './Notice.css';

/** Цял екран с едно съобщение: зареждане или грешка. */
export function Notice({ children }) {
  return <main className="notice" role="status">{children}</main>;
}
