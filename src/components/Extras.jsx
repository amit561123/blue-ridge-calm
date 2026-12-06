import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons.jsx';

const SEASONS = { spring: 'spring', summer: 'summer', fall: 'fall', winter: 'winter' };

/** Card about the bird that is singing, opened from the caption. */
export function BirdCard({ bird, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!bird) return undefined;
    ref.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [bird, onClose]);
  if (!bird) return null;
  const seasons = bird.seasons.length === 4 ? 'all year' : bird.seasons.map((s) => SEASONS[s]).join(', ');
  return (
    <div ref={ref} className="bird-card ui" role="dialog" aria-label={bird.name} tabIndex={-1}>
      <button type="button" className="card-close" aria-label="Close" onClick={onClose}><CloseIcon /></button>
      <h2>{bird.name}</h2>
      <p className="phrase">“{bird.phrase}”</p>
      <p>{bird.fact}</p>
      <p className="meta">Heard here: {seasons}</p>
      <a href={bird.url} target="_blank" rel="noopener noreferrer">Hear the real song on All About Birds ↗</a>
    </div>
  );
}

/** Small focus-timer readout. */
export function FocusPill({ focus, now, onStop }) {
  if (!focus) return null;
  const left = Math.max(0, focus.end - now), m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  return (
    <div className="focus-pill" role="timer" aria-live="off">
      <span>{focus.phase === 'focus' ? 'Focus' : 'Break'}</span>
      <strong>{m}:{String(s).padStart(2, '0')}</strong>
      <button type="button" className="text-btn" onClick={onStop} aria-label="Stop focus timer">Stop</button>
    </div>
  );
}

/** Sleep mode: a dark screen over a slowed scene; any tap or key wakes it. */
export function SleepScreen({ on, onWake }) {
  useEffect(() => {
    if (!on) return undefined;
    const wake = (e) => { if (e.type === 'keydown' && e.key !== 'Escape' && e.key !== ' ') return; onWake(); };
    const t = setTimeout(() => { window.addEventListener('pointerdown', wake); window.addEventListener('keydown', wake); }, 300);
    return () => { clearTimeout(t); window.removeEventListener('pointerdown', wake); window.removeEventListener('keydown', wake); };
  }, [on, onWake]);
  if (!on) return null;
  return (
    <div className="sleep-screen" role="dialog" aria-label="Sleep mode">
      <p>Sleep mode · tap to wake</p>
    </div>
  );
}
