import { useEffect, useRef, useState } from 'react';
import { createScenery, SCENES } from '../engine/scenery.js';
import { SPECIES } from '../engine/birds.js';
import { PRESETS, slug } from '../lib/routes.js';
import { LAYERS } from '../components/Mixer.jsx';
import { LiveIcon, MoonIcon, FocusIcon, ShareIcon, InstallIcon, ViewsIcon } from '../components/Icons.jsx';
import SceneArt from './SceneArt.jsx';

const APP = 'app/';
const EMBED_CODE = `<iframe
  src="https://amit561123.github.io/blue-ridge-calm/app/#fall-embed"
  title="Blue Ridge Calm: Blue Ridge Mountain views and birdsong"
  width="100%" height="420" style="border:0;border-radius:12px"
  allow="autoplay; fullscreen" loading="lazy"></iframe>`;

const SEASON_WORD = { spring: 'Spring', summer: 'Summer', fall: 'Fall', winter: 'Winter' };
const TIME_WORD = { dawn: 'dawn', day: 'day', dusk: 'dusk', night: 'night' };

// when you hear each bird, grouped for the page
const BIRD_GROUPS = [
  { title: 'Dawn and dusk', note: 'the flute-like thrushes', ids: ['woodThrush', 'veery'] },
  { title: 'Spring and summer days', note: 'warblers, vireos and their neighbours', ids: ['redEyedVireo', 'indigoBunting', 'btbWarbler', 'ovenbird', 'pewee', 'towhee'] },
  { title: 'All year', note: 'the residents', ids: ['cardinal', 'carolinaWren', 'chickadee', 'titmouse', 'junco', 'winterWren'] },
  { title: 'Fall and winter', note: 'a visitor from the north', ids: ['whiteThroat'] },
  { title: 'Night', note: 'heard, rarely seen', ids: ['barredOwl', 'whipPoorWill'] },
];
const byId = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

const FEATURES = [
  { Icon: LiveIcon, title: 'Live Blue Ridge', text: 'The view follows the real season, time of day and weather near Asheville. When it rains in the mountains, it rains on your screen.', href: `${APP}#live` },
  { Icon: ViewsIcon, title: 'Moods', text: 'Ready-made scenes with their own sound mix, from a rainy fall afternoon to a summer night on the porch.' },
  { Icon: MoonIcon, title: 'Sleep timer and sleep mode', text: 'Fade everything out after 15, 30 or 60 minutes, and darken the screen while the sound keeps playing.' },
  { Icon: FocusIcon, title: 'Focus timer', text: '25 minutes of focus, then a 5-minute break, marked by a soft chime.' },
  { Icon: ShareIcon, title: 'Share any view', text: 'Every view and mood has its own link that opens straight to it.' },
  { Icon: InstallIcon, title: 'On your phone', text: 'Add it to your home screen like an app. It plays on the lock screen where your phone allows, and works offline.' },
];

function Hero() {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    const canvas = ref.current;
    const scenery = createScenery(canvas, () => ({ rainOn: false, rainV: 0, birdsOn: true }), { zoom: 0.85, scene: 0, onScene: setI });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tour = reduce ? 0 : setInterval(() => scenery.next(), 11000);
    // stop drawing when the hero is scrolled out of view, to save battery
    const io = new IntersectionObserver(([e]) => scenery.setPaused(!e.isIntersecting), { threshold: 0.05 });
    io.observe(canvas);
    return () => { clearInterval(tour); io.disconnect(); scenery.destroy(); };
  }, []);
  const v = SCENES[i];
  return (
    <header className="hero">
      <canvas ref={ref} className="hero-canvas" aria-hidden="true" />
      <div className="hero-shade" />
      <nav className="top">
        <span className="brand">Blue Ridge Calm</span>
        <a className="top-link" href={APP}>Open the app</a>
      </nav>
      <div className="hero-copy">
        <h1>The Blue Ridge Mountains, with the birds that sing there</h1>
        <p className="lead">Animated mountain views and gentle nature sounds for sleep, focus and rest. Free, with no sign-up and no ads.</p>
        <div className="ctas">
          <a className="btn primary" href={APP}>Open Blue Ridge Calm</a>
          <a className="btn ghost" href={`${APP}#live`}><LiveIcon />Try Live Blue Ridge</a>
        </div>
      </div>
      <p className="now-showing" aria-live="polite"><span>Now showing</span> {v.name} · {v.place}</p>
    </header>
  );
}

function Views() {
  return (
    <section className="band views-band" id="views" aria-labelledby="views-title">
      <div className="wrap">
        <h2 id="views-title">Twelve views across the seasons</h2>
        <p className="sub">Each view is inspired by a real place along the Blue Ridge, and the birds you hear change with its season and time of day. Pick one to open it.</p>
        <ul className="view-grid">
          {SCENES.map((s, i) => !s.photo && (
            <li key={s.name}>
              <a href={`${APP}#${slug(s.name)}`} className="view-card">
                <SceneArt scene={s} id={i} className="view-art" />
                <span className="view-meta">
                  <strong>{s.name}</strong>
                  <span>{s.place}</span>
                  <span className="chip">{SEASON_WORD[s.season]} {TIME_WORD[s.time]}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="photo-strip">
          <h3>Or switch to real photographs</h3>
          <p className="fine">Nine public-domain photos of the Blue Ridge Parkway from the National Park Service, with the same rain, birdsong and timers.</p>
          <ul>
            {SCENES.filter((s) => s.photo).map((s) => (
              <li key={s.name}>
                <a href={`${APP}#${slug(s.name)}`} title={`${s.name} · ${s.photo.credit}`}>
                  <img src={`${s.photo.base}/thumbxlarge.png`} alt={`${s.name}, ${s.place}`} loading="lazy" width="200" height="133" />
                  <span>{s.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Sounds() {
  return (
    <section className="band sounds-band" id="sounds" aria-labelledby="sounds-title">
      <div className="wrap two">
        <div>
          <h2 id="sounds-title">Hear 17 birds that live here</h2>
          <p className="sub">The thrushes at dusk, the warblers of a summer morning, the owls at night. Each species has its own song, and the ones you hear depend on the view.</p>
          <div className="bird-groups">
            {BIRD_GROUPS.map((g) => (
              <div key={g.title} className="bird-group">
                <h3>{g.title} <span>{g.note}</span></h3>
                <ul>
                  {g.ids.map((id) => (
                    <li key={id}>
                      <a href={byId[id].url} target="_blank" rel="noopener noreferrer">{byId[id].name}</a>
                      <span className="phrase">{byId[id].phrase}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="fine">The songs are generated in your browser from descriptions of the real songs, so they are imitations. Each name links to the real song on Cornell Lab’s All About Birds.</p>
        </div>
        <div>
          <h2>Mix seven sounds</h2>
          <p className="sub">Layer them however you like. Each one drifts gently, so a long night never sounds like a loop.</p>
          <ul className="sound-list">
            {LAYERS.map(({ key, label, Icon }) => (
              <li key={key}><span className="sound-ico"><Icon /></span>{label}</li>
            ))}
          </ul>
          <h3 className="moods-title">Or start from a mood</h3>
          <ul className="moods">
            {PRESETS.map((p) => (
              <li key={p.id}><a href={`${APP}#${p.id}`}>{p.name}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="band features-band" id="features" aria-labelledby="features-title">
      <div className="wrap">
        <h2 id="features-title">Made for winding down</h2>
        <ul className="feature-grid">
          {FEATURES.map(({ Icon, title, text, href }) => (
            <li key={title}>
              <span className="feat-ico"><Icon /></span>
              <h3>{href ? <a href={href}>{title}</a> : title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Embed() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMBED_CODE); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* select the text instead */ }
  };
  return (
    <section className="band embed-band" id="embed" aria-labelledby="embed-title">
      <div className="wrap two">
        <div>
          <h2 id="embed-title">For cabins, inns and trail guides</h2>
          <p className="sub">Put a calm Blue Ridge view on your own website. Paste this code where you want it; change <code>#fall</code> to any view or mood.</p>
          <p className="fine">For TVs, lobbies and stream backgrounds, add <code>-clean</code> instead of <code>-embed</code> to hide every control.</p>
          <a className="text-link" href="https://github.com/amit561123/blue-ridge-calm/blob/main/EMBED.md" target="_blank" rel="noopener noreferrer">Embedding guide ↗</a>
        </div>
        <div className="code-box">
          <button type="button" className="copy-btn" onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button>
          <pre><code>{EMBED_CODE}</code></pre>
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="band closing-band">
      <SceneArt scene={SCENES[4]} id={99} className="closing-art" />
      <div className="closing-copy">
        <h2>Take a minute on the Parkway</h2>
        <p>Best with headphones. Tap once to start the sound.</p>
        <a className="btn primary" href={APP}>Open Blue Ridge Calm</a>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <>
      <Hero />
      <main>
        <Views />
        <Sounds />
        <Features />
        <Embed />
        <Closing />
      </main>
      <footer className="foot">
        <div className="wrap foot-row">
          <span>Blue Ridge Calm · free, no sign-up, no ads</span>
          <span className="foot-links">
            <a href={APP}>App</a>
            <a href="https://github.com/amit561123/blue-ridge-calm" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Weather: Open-Meteo</a>
            <a href="https://www.allaboutbirds.org/" target="_blank" rel="noopener noreferrer">Birds: All About Birds</a>
          </span>
        </div>
      </footer>
    </>
  );
}
