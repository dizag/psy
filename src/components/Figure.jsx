/** Петте фигури от Тест 37, както са нарисувани в книгата. */
const SHAPES = {
  square: <rect x="14" y="14" width="52" height="52" />,
  triangle: <path d="M40 12 70 66H10z" />,
  rectangle: <rect x="6" y="22" width="68" height="36" />,
  circle: <circle cx="40" cy="40" r="29" />,
  zigzag: <path d="M14 16h52L14 64h52" />,
};

export function Figure({ id }) {
  return (
    <svg className="figure" viewBox="0 0 80 80" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      {SHAPES[id]}
    </svg>
  );
}
