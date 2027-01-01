/** Общ напредък на няколко сваляния. shares е дялът на всяко (сборът им е 1),
 *  onChange получава общото, 0–1. Връща report(име, напредък); назад не се върви. */
export function sharedProgress(shares, onChange) {
  const done = Object.fromEntries(Object.keys(shares).map(name => [name, 0]));
  return (name, value) => {
    done[name] = Math.max(done[name], Math.min(1, value || 0));
    onChange(Object.entries(shares).reduce((sum, [part, share]) => sum + done[part] * share, 0));
  };
}
