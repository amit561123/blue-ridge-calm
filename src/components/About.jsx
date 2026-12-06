import { useEffect, useRef } from 'react';

/** About panel: what the site is, how to use it, and credits. Also gives search engines real text to index. */
export default function About({ open, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    ref.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="about-backdrop" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className="about" role="dialog" aria-modal="true" aria-labelledby="about-title" tabIndex={-1}>
        <h2 id="about-title">About Blue Ridge Calm</h2>
        <p>
          A quiet window onto the Blue Ridge Mountains for sleep, focus and rest. Twelve animated views follow the
          seasons and the time of day, from spring blossoms and summer haze to fall color, winter snow and moonlit nights.
        </p>
        <p>
          The birds you hear are species that live in these mountains, such as the wood thrush, veery, Carolina wren,
          dark-eyed junco and barred owl. Which ones sing depends on the view’s season and time of day. Their songs are
          generated in your browser from published descriptions of the real songs, so they are imitations, not recordings.
        </p>
        <h3>How to use it</h3>
        <ul>
          <li>Move the mouse or tap the screen to show the controls.</li>
          <li>Turn birds and rain on or off, set their volume, or pick a ready-made mood.</li>
          <li>Set the sleep timer to fade everything out after 15, 30 or 60 minutes.</li>
          <li>Share any view or mood: the link opens straight to it.</li>
        </ul>
        <p className="keys">Keys: Space play/pause · 1 birds · 2 rain · V views · N next view · − + zoom · F fullscreen</p>
        <button type="button" className="about-close" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
