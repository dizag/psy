import { useEffect, useEffectEvent } from 'react';

const isControl = el => el instanceof Element && el.closest('input, button, a, summary');

/** 0–9 избира отговор, Backspace връща, Enter продължава. */
export function useQuizKeys({ onDigit, onBack, onEnter }) {
  const handle = useEffectEvent(e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (/^[0-9]$/.test(e.key)) onDigit?.(Number(e.key));
    else if (e.key === 'Backspace') onBack?.();
    else if (e.key === 'Enter' && !isControl(e.target)) onEnter?.();
  });
  useEffect(() => {
    const listener = e => handle(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}
