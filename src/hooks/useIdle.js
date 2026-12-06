import { useEffect, useState } from 'react';

/** True after `ms` without pointer, touch, wheel or key activity. Only runs while `enabled`. */
export function useIdle(ms, enabled) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if (!enabled) { setIdle(false); return undefined; }
    let t = 0;
    const poke = () => { setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), ms); };
    const events = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel'];
    events.forEach((e) => window.addEventListener(e, poke, { passive: true }));
    poke();
    return () => { clearTimeout(t); events.forEach((e) => window.removeEventListener(e, poke)); };
  }, [ms, enabled]);
  return idle;
}
