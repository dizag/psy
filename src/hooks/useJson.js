import { useEffect, useState } from 'react';

const LOADING = { url: null, data: null, error: null };

/** Зарежда JSON; резултат от стар адрес никога не се показва за новия. */
export function useJson(url) {
  const [state, setState] = useState(LOADING);
  useEffect(() => {
    if (!url) return undefined;
    const ctrl = new AbortController();
    fetch(url, { signal: ctrl.signal })
      .then(r => { if (!r.ok) throw new Error(`${url} (${r.status})`); return r.json(); })
      .then(data => setState({ url, data, error: null }))
      .catch(e => { if (e.name !== 'AbortError') setState({ url, data: null, error: e.message }); });
    return () => ctrl.abort();
  }, [url]);
  return state.url === url ? state : LOADING;
}
