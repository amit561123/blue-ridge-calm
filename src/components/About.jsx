import { useEffect, useRef } from 'react';

/** About panel: what the site is, how to use it, and credits. Also gives search engines real text to index. */
export default function About({ open, onClose, credits = [] }) {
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
          A quiet window onto the Blue Ridge Mountains for sleep, focus and rest. Fifteen animated views follow the
          seasons and the time of day, from spring blossoms and summer haze to fall color, winter snow and moonlit
          nights, including three slow walks along forest trails. Each view is inspired by a real place, from Grandfather Mountain to Mount Mitchell; they are
          paintings of a mood, not exact drawings of the spot.
        </p>
        <p>
          The birds you hear are species that live in these mountains, such as the wood thrush, veery, Carolina wren,
          dark-eyed junco and barred owl. Which ones sing depends on the view’s season and time of day. Tap the bird’s
          name when it appears to learn more about it.
        </p>
        <h3>How to use it</h3>
        <ul>
          <li>Move the mouse or tap the screen to show the controls.</li>
          <li>Mix birds, rain, a creek, wind, night insects, distant thunder and a campfire, or pick a ready-made mood.</li>
          <li><strong>Live Blue Ridge</strong> matches the view to the real time, season and weather near Asheville.</li>
          <li>The sleep timer fades everything out after 15, 30 or 60 minutes; sleep mode darkens the screen.</li>
          <li>The focus timer runs 25-minute sessions with 5-minute breaks.</li>
          <li>Share any view or mood: the link opens straight to it. Add “-clean” to a link for a version with no controls.</li>
          <li>On a phone, use your browser’s “Add to Home Screen” to install it like an app.</li>
        </ul>
        <p className="keys">Keys: Space play/pause · 1–7 sounds · V views · N next view · S share · C clean mode · − + zoom · F fullscreen</p>
        <h3>Sounds</h3>
        <p className="small">
          {credits.length
            ? 'Some sounds are real field recordings, used under their licenses:'
            : 'Every sound is generated live in your browser. Bird songs are modelled on published descriptions of the real songs, so they are imitations, not recordings.'}
        </p>
        {credits.length > 0 && <ul className="credits">{credits.map((c) => <li key={c}>{c}</li>)}</ul>}
        <p className="small">Weather for Live mode from <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>. Bird facts link to Cornell Lab’s All About Birds.</p>
        <button type="button" className="about-close" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
