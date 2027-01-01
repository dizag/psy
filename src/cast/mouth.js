/* Размери на рисунките. Без DOM и без React. */
const IN_FRONT = 0.1; // опашката спира пред устата, за да не покрива лицето

export const ratioOf = ({ width, height }) => width / height;

/** Към какво сочи балонът, като дял от рисунката. Всички гледат надясно;
 *  отдясно героят е огледален. */
export const mouthOf = ({ mouth }, side) => {
  const x = mouth.x + IN_FRONT;
  return { x: side === 'right' ? 1 - x : x, y: mouth.y };
};
