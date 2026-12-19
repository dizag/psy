import { useEffect } from 'react';

/** Зарежда картинките предварително, за да не мига сцената при смяна. */
export function usePreload(sources) {
  useEffect(() => {
    for (const src of sources) new Image().src = src;
  }, [sources]);
}
