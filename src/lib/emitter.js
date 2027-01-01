/** Известява слушателите за промяна; subscribe връща отписването. */
export function createEmitter() {
  const listeners = new Set();
  return {
    notify: () => { for (const listener of listeners) listener(); },
    subscribe: listener => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
