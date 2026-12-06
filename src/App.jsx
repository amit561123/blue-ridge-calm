import { useCallback, useEffect, useRef, useState } from 'react';
import { createScenery, SCENES, ZOOM_MIN, ZOOM_MAX } from './engine/scenery.js';
import { createSoundscape } from './engine/soundscape.js';
import { useStoredState } from './hooks/useStoredState.js';
import { useIdle } from './hooks/useIdle.js';
import StartOverlay from './components/StartOverlay.jsx';
import Mixer, { LAYERS, SoundPanel } from './components/Mixer.jsx';
import CornerControls from './components/CornerControls.jsx';
import ViewPicker from './components/ViewPicker.jsx';
import About from './components/About.jsx';
import { BirdCard, FocusPill, SleepScreen } from './components/Extras.jsx';
import { PRESETS, parseHash, setHash, setModeSuffix, viewHash } from './lib/routes.js';
import { fetchWeather, liveState } from './lib/live.js';
import { track } from './lib/analytics.js';

const off = (v = 50) => ({ on: false, v });
const DEFAULT_MIX = {
  birds: { on: true, v: 60 },
  rain: off(),
  creek: off(40),
  wind: off(40),
  insects: off(45),
  thunder: off(50),
  fire: off(50),
  master: 80,
  zoom: 0.85,
};
const ZOOM_STEP = 0.1;
const TIMER_STEPS = [0, 15, 30, 60]; // sleep timer, minutes; 0 = off
const SLEEP_FADE_MS = 30000;
const FOCUS_MS = 25 * 60000, BREAK_MS = 5 * 60000;
const LIVE_REFRESH_MS = 10 * 60000;
const SITE = 'https://amit561123.github.io/blue-ridge-calm/app/';
const round = (z) => Math.round(z * 100) / 100;

const FIRST_LINK = typeof location !== 'undefined' ? parseHash(location.hash) : { scene: null, preset: null, live: false, mode: null };
const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
setModeSuffix(FIRST_LINK.mode);

export default function App() {
  const canvasRef = useRef(null);
  const sceneryRef = useRef(null);
  const soundRef = useRef(null);

  const [mix, setMix] = useStoredState('brc-mix', DEFAULT_MIX, ['falls']);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [timer, setTimer] = useState({ step: 0, end: 0, fading: false });
  const [focus, setFocus] = useState(null); // { phase: 'focus' | 'break', end }
  const [now, setNow] = useState(Date.now());
  const [scene, setScene] = useState(FIRST_LINK.scene ?? 0);
  const [live, setLive] = useState(FIRST_LINK.live);
  const [liveLabel, setLiveLabel] = useState('');
  const [mode, setMode] = useState(FIRST_LINK.mode); // null | 'clean' | 'embed'
  const [sleepMode, setSleepMode] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [viewsOpen, setViewsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [soundsOpen, setSoundsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [viewLabel, setViewLabel] = useState(null);
  const [bird, setBird] = useState(null);
  const [birdCard, setBirdCard] = useState(null);
  const [credits, setCredits] = useState([]);
  const [installEvt, setInstallEvt] = useState(null);
  const hashName = useRef(FIRST_LINK.preset ? FIRST_LINK.preset.id : FIRST_LINK.live ? 'live' : null);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const idle = useIdle(3000, started);

  // A shared mood link sets its sound mix once, on arrival.
  useEffect(() => { if (FIRST_LINK.preset) setMix((m) => ({ ...m, ...FIRST_LINK.preset.mix })); }, [setMix]);

  // The canvas engine reads the live mix every frame (rain intensity, whether birds fly).
  const mixRef = useRef(mix);
  mixRef.current = mix;

  /* scenery: mount once */
  useEffect(() => {
    const scenery = createScenery(
      canvasRef.current,
      () => ({ rainOn: mixRef.current.rain.on, rainV: mixRef.current.rain.v, birdsOn: mixRef.current.birds.on }),
      { zoom: mixRef.current.zoom, scene: sceneRef.current, onScene: setScene },
    );
    sceneryRef.current = scenery;
    return () => { scenery.destroy(); sceneryRef.current = null; };
  }, []);
  useEffect(() => () => soundRef.current?.destroy(), []);

  /* push state into the engines */
  useEffect(() => { soundRef.current?.apply(mix); }, [mix]);
  useEffect(() => { sceneryRef.current?.setZoom(mix.zoom); }, [mix.zoom]);
  useEffect(() => { const v = SCENES[scene]; soundRef.current?.setScene(v.season, v.time); }, [scene]); // birds follow the view
  useEffect(() => { sceneryRef.current?.setPaused(paused); soundRef.current?.setPaused(paused); }, [paused]);
  useEffect(() => { sceneryRef.current?.setLowPower(sleepMode); }, [sleepMode]);
  useEffect(() => { sceneryRef.current?.setAutoRotate(!live); }, [live]);

  /* address bar: names the current view, mood or live mode */
  useEffect(() => {
    setHash(hashName.current || (live ? 'live' : viewHash(scene)));
    hashName.current = null;
  }, [scene, live]);
  useEffect(() => {
    const onHash = () => {
      const h = parseHash(location.hash);
      setModeSuffix(h.mode); setMode(h.mode);
      if (h.live) { setLive(true); return; }
      if (h.preset) { setMix((m) => ({ ...m, ...h.preset.mix })); hashName.current = h.preset.id; }
      if (h.scene != null) { setLive(false); sceneryRef.current?.goTo(h.scene); }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [setMix]);

  /* show the view's name and place briefly whenever it changes */
  useEffect(() => {
    if (!started) return undefined;
    const v = SCENES[scene];
    setViewLabel({ name: v.name, place: v.place, credit: v.photo ? `Photo: ${v.photo.credit} · public domain` : '', at: Date.now() });
    track('View', { name: v.name });
    const id = setTimeout(() => setViewLabel(null), 4500);
    return () => clearTimeout(id);
  }, [scene, started]);

  const showToast = useCallback((text, ms = 3000) => {
    const at = Date.now();
    setToast({ text, at });
    setTimeout(() => setToast((t) => (t && t.at === at ? null : t)), ms);
  }, []);

  /* first visit: say how to bring the controls back */
  useEffect(() => {
    if (!started || mode) return;
    let seen = false;
    try { seen = localStorage.getItem('brc-seen') === '1'; localStorage.setItem('brc-seen', '1'); } catch { /* no storage */ }
    if (!seen) setTimeout(() => showToast(TOUCH ? 'Tap the screen any time to show the controls' : 'Move the mouse any time to show the controls · press V for views', 7000), 1200);
  }, [started, mode, showToast]);

  /* lock screen / media keys */
  useEffect(() => {
    if (!started || !('mediaSession' in navigator)) return;
    const v = SCENES[scene];
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${v.name} · ${v.place}`,
        artist: 'Blue Ridge Calm',
        artwork: [{ src: '../icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '../icon-512.png', sizes: '512x512', type: 'image/png' }],
      });
      navigator.mediaSession.playbackState = paused ? 'paused' : 'playing';
    } catch { /* not supported */ }
  }, [started, scene, paused]);
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => setPaused(false));
      navigator.mediaSession.setActionHandler('pause', () => setPaused(true));
      navigator.mediaSession.setActionHandler('nexttrack', () => sceneryRef.current?.next());
    } catch { /* not supported */ }
  }, []);

  /* install as an app */
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallEvt(e); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);
  const install = useCallback(async () => {
    if (!installEvt) return;
    installEvt.prompt();
    try { const r = await installEvt.userChoice; track('Install', { outcome: r.outcome }); } catch { /* ignore */ }
    setInstallEvt(null);
  }, [installEvt]);

  /* start: audio has to begin from a user gesture */
  const begin = useCallback(() => {
    if (soundRef.current) return;
    try {
      const sound = createSoundscape();
      sound.apply(mixRef.current);
      const v = SCENES[sceneRef.current];
      sound.setScene(v.season, v.time);
      sound.setOnBird((sp) => setBird({ sp, at: Date.now() }));
      sound.setOnThunder((s) => sceneryRef.current?.flash(s));
      sound.resume();
      soundRef.current = sound;
    } catch { /* Web Audio unavailable: the scene still plays */ }
    setStarted(true);
    track('Start', { view: SCENES[sceneRef.current].name });
  }, []);

  /* Live Blue Ridge: real season, time of day and Asheville weather, refreshed every 10 minutes */
  useEffect(() => {
    if (!live) { setLiveLabel(''); return undefined; }
    let stop = false, ctrl = null;
    const update = async () => {
      let weather = null;
      ctrl = new AbortController();
      try { weather = await fetchWeather(ctrl.signal); } catch { /* offline or blocked: time and season only */ }
      if (stop) return;
      const st = liveState(weather);
      setLiveLabel(st.label);
      if (st.scene >= 0 && st.scene !== sceneRef.current) { hashName.current = 'live'; sceneryRef.current?.goTo(st.scene); }
      setMix((m) => ({
        ...m,
        insects: { ...m.insects, on: st.insects },
        ...(weather ? { rain: { on: st.rain > 0, v: st.rain || m.rain.v }, thunder: { ...m.thunder, on: st.thunder } } : {}),
      }));
    };
    update();
    const id = setInterval(update, LIVE_REFRESH_MS);
    return () => { stop = true; ctrl?.abort(); clearInterval(id); };
  }, [live, setMix]);
  const toggleLive = useCallback(() => {
    setLive((l) => { if (!l) track('Live'); showToast(l ? 'Live mode off' : 'Live mode: the view follows the real time and weather in the Blue Ridge', 4000); return !l; });
  }, [showToast]);

  /* mix updates */
  const toggleLayer = useCallback((k) => setMix((m) => ({ ...m, [k]: { ...m[k], on: !m[k].on } })), [setMix]);
  const setVolume = useCallback((k, v) => setMix((m) => ({ ...m, [k]: { on: v > 0 ? true : m[k].on, v } })), [setMix]);
  const setMaster = useCallback((v) => setMix((m) => ({ ...m, master: v })), [setMix]);
  const zoomBy = useCallback((d) => setMix((m) => ({ ...m, zoom: round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, m.zoom + d))) })), [setMix]);
  const togglePause = useCallback(() => setPaused((p) => !p), []);
  const next = useCallback(() => { setLive(false); sceneryRef.current?.next(); }, []);
  const pickView = useCallback((i) => { setLive(false); sceneryRef.current?.goTo(i); }, []);
  const pickPreset = useCallback((p) => {
    setLive(false);
    setMix((m) => ({ ...m, ...p.mix }));
    track('Mood', { name: p.name });
    if (p.scene === sceneRef.current) setHash(p.id); else { hashName.current = p.id; sceneryRef.current?.goTo(p.scene); }
  }, [setMix]);
  const share = useCallback(async () => {
    const url = location.href;
    track('Share', { view: SCENES[sceneRef.current].name });
    try {
      if (navigator.share && TOUCH) { await navigator.share({ title: 'Blue Ridge Calm', text: `${SCENES[sceneRef.current].name} in the Blue Ridge Mountains`, url }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); showToast('Link copied'); }
    catch { showToast(`Copy this link: ${url}`, 8000); }
  }, [showToast]);
  const fsEnabled = typeof document !== 'undefined' && !!document.fullscreenEnabled;
  const toggleFullscreen = useCallback(() => {
    try {
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      p?.catch?.(() => {});
    } catch { /* refused by the browser or frame */ }
  }, []);
  const setModeAndLink = useCallback((m) => {
    setMode(m); setModeSuffix(m);
    setHash(live ? 'live' : viewHash(sceneRef.current));
    if (m === 'clean') showToast(TOUCH ? 'Clean mode · tap, then “Exit” to leave' : 'Clean mode · press Esc or C to leave', 4000);
  }, [live, showToast]);
  const toggleClean = useCallback(() => setModeAndLink(mode === 'clean' ? null : 'clean'), [mode, setModeAndLink]);
  const closeAbout = useCallback(() => setAboutOpen(false), []);
  const closeViews = useCallback(() => setViewsOpen(false), []);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  const closeBird = useCallback(() => setBirdCard(null), []);
  const wake = useCallback(() => setSleepMode(false), []);
  const openAbout = useCallback(() => { setCredits(soundRef.current?.credits() || []); setAboutOpen(true); }, []);

  /* sleep timer */
  const cycleTimer = useCallback(() => {
    soundRef.current?.cancelSleep();
    setTimer((t) => {
      const step = (t.step + 1) % TIMER_STEPS.length;
      return { step, end: TIMER_STEPS[step] ? Date.now() + TIMER_STEPS[step] * 60000 : 0, fading: false };
    });
  }, []);
  useEffect(() => {
    if (!timer.end && !focus) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timer.end, focus]);
  useEffect(() => {
    if (!timer.end || timer.fading || now < timer.end) return;
    soundRef.current?.fadeToSleep();
    setTimer((t) => ({ ...t, fading: true }));
  }, [now, timer.end, timer.fading]);
  useEffect(() => {
    if (!timer.fading) return undefined;
    const id = setTimeout(() => { setPaused(true); setTimer({ step: 0, end: 0, fading: false }); }, SLEEP_FADE_MS);
    return () => clearTimeout(id);
  }, [timer.fading]);
  const minsLeft = timer.end ? Math.max(0, Math.ceil((timer.end - now) / 60000)) : 0;
  const timerLabel = timer.end ? (timer.fading ? 'fading' : `${minsLeft}m`) : '';

  /* focus timer: 25 minutes of focus, then a 5-minute break, with a soft chime at each change */
  const toggleFocus = useCallback(() => {
    setFocus((f) => { if (f) return null; track('Focus'); return { phase: 'focus', end: Date.now() + FOCUS_MS }; });
    setNow(Date.now());
  }, []);
  useEffect(() => {
    if (!focus || now < focus.end) return;
    soundRef.current?.chime();
    const toBreak = focus.phase === 'focus';
    showToast(toBreak ? 'Focus session done · take a 5-minute break' : 'Break over · back to focus', 6000);
    setFocus({ phase: toBreak ? 'break' : 'focus', end: Date.now() + (toBreak ? BREAK_MS : FOCUS_MS) });
  }, [now, focus, showToast]);

  /* keyboard shortcuts */
  const keys = useRef({});
  keys.current = { begin, togglePause, toggleLayer, toggleFullscreen, next, zoomBy, share, toggleClean, started, mode, setModeAndLink };
  useEffect(() => {
    const onKey = (e) => {
      const k = keys.current;
      if (!k.started) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); k.begin(); }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target.tagName;
      if (e.key === 'Escape' && k.mode === 'clean') k.setModeAndLink(null);
      else if (e.key === ' ') { if (tag === 'BUTTON') return; e.preventDefault(); k.togglePause(); }
      else if (e.key >= '1' && e.key <= String(LAYERS.length)) k.toggleLayer(LAYERS[+e.key - 1].key);
      else if (e.key === 'f' || e.key === 'F') k.toggleFullscreen();
      else if (e.key === 'n' || e.key === 'N') k.next();
      else if (e.key === 'v' || e.key === 'V') setViewsOpen((o) => !o);
      else if (e.key === 's' || e.key === 'S') k.share();
      else if (e.key === 'c' || e.key === 'C') k.toggleClean();
      else if (e.key === '-' || e.key === '_') k.zoomBy(-ZOOM_STEP);
      else if (e.key === '=' || e.key === '+') k.zoomBy(ZOOM_STEP);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const clean = mode === 'clean', embed = mode === 'embed';
  const fullSiteLink = `${SITE}#${live ? 'live' : viewHash(scene)}`;
  return (
    <div className={`app${started ? ' started' : ''}${idle ? ' idle' : ''}${clean ? ' clean' : ''}${embed ? ' embed' : ''}`}>
      <canvas ref={canvasRef} className="scene" aria-hidden="true" />
      <StartOverlay hidden={started} onBegin={begin} compact={embed} />

      {!clean && bird && mix.birds.on && !paused && (
        <button type="button" key={bird.at} className="bird-caption ui" onClick={() => setBirdCard(bird.sp)} title="About this bird">
          <strong>{bird.sp.name}</strong> <span>{bird.sp.phrase}</span>
        </button>
      )}
      {!clean && (
        <Mixer
          mix={mix} paused={paused} compact={embed}
          onToggle={toggleLayer} onVolume={setVolume} onMaster={setMaster} onTogglePause={togglePause}
          soundsOpen={soundsOpen} onSounds={() => setSoundsOpen((o) => !o)}
        />
      )}
      <SoundPanel open={soundsOpen && !idle && !clean} mix={mix} onToggle={toggleLayer} onVolume={setVolume} onClose={() => setSoundsOpen(false)} />

      {!clean && !embed && (
        <CornerControls
          timerLabel={timerLabel} timerOn={!!timer.end}
          timerAria={`Sleep timer: ${timer.end ? `${minsLeft} minutes left` : 'off'}`} onTimer={cycleTimer}
          viewName={SCENES[scene].name} viewsOpen={viewsOpen} onViews={() => setViewsOpen((o) => !o)}
          onNext={next} onShare={share}
          moreOpen={moreOpen && !idle} onMore={() => setMoreOpen((o) => !o)}
          menu={{
            onClose: closeMore, live, onLive: toggleLive, focus, onFocus: toggleFocus,
            onSleep: () => setSleepMode(true), onClean: toggleClean,
            canZoomOut: mix.zoom > ZOOM_MIN + 0.001, canZoomIn: mix.zoom < ZOOM_MAX - 0.001,
            onZoomOut: () => zoomBy(-ZOOM_STEP), onZoomIn: () => zoomBy(ZOOM_STEP),
            fsEnabled, onFullscreen: toggleFullscreen, canInstall: !!installEvt, onInstall: install, onAbout: openAbout,
          }}
        />
      )}
      {embed && (
        <a className="embed-link ui" href={fullSiteLink} target="_blank" rel="noopener noreferrer">Blue Ridge Calm ↗</a>
      )}
      {clean && started && !idle && (
        <button type="button" className="clean-exit" onClick={() => setModeAndLink(null)}>Exit clean mode</button>
      )}

      <ViewPicker
        open={viewsOpen && !idle && !clean} views={SCENES} current={scene} onPick={pickView} onClose={closeViews}
        presets={PRESETS} onPreset={pickPreset} live={live} onLive={toggleLive}
      />
      <About open={aboutOpen} onClose={closeAbout} credits={credits} />
      <BirdCard bird={birdCard} onClose={closeBird} />
      {!clean && <FocusPill focus={focus} now={now} onStop={toggleFocus} />}
      <SleepScreen on={sleepMode} onWake={wake} />

      {!clean && viewLabel && (
        <div key={viewLabel.at} className="view-label" aria-live="polite">
          {viewLabel.name}<span>{live && liveLabel ? liveLabel : viewLabel.place}</span>{viewLabel.credit && <span className="credit">{viewLabel.credit}</span>}
        </div>
      )}
      {toast && <div key={toast.at} className="toast" role="status">{toast.text}</div>}
    </div>
  );
}
