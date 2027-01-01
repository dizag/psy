import './Notice.css';

/** Цял екран с едно съобщение. */
export function Notice({ children }) {
  return <main className="notice" role="status">{children}</main>;
}
