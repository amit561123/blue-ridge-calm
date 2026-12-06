import { useEffect, useState } from 'react';

/** useState that remembers its value in localStorage, and works when storage is unavailable. */
export function useStoredState(key, initial, dropKeys = []) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return initial;
      const saved = JSON.parse(raw);
      dropKeys.forEach((k) => delete saved[k]); // settings that no longer exist
      return { ...initial, ...saved };
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked: keep it in memory */ }
  }, [key, value]);
  return [value, setValue];
}
