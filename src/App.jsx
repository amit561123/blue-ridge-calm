import { useCallback, useEffect, useRef, useState } from 'react';
import { createScenery, SCENES, ZOOM_MIN, ZOOM_MAX } from './engine/scenery.js';
import { createSoundscape } from './engine/soundscape.js';
import { useStoredState } from './hooks/useStoredState.js';
import { useIdle } from './hooks/useIdle.js';
import StartOverlay from './components/StartOverlay.jsx';
import Mixer, { LAYERS } from './components/Mixer.jsx';
import CornerControls from './components/CornerControls.jsx';
import ViewPicker from './components/ViewPicker.jsx';
import About from './components/About.jsx';
import { PRESETS, parseHash, setHash, viewHash } from './lib/routes.js';

const DEFAULT_MIX = {
  birds: { on: true, v: 60 },
  rain: { on: false, v: 50 },
  master: 80,
  zoom: 0.85,
};
const ZOOM_STEP = 0.1;
const TIMER_STEPS = [0, 15, 30, 60]; // minutes; 0 = off
const SLEEP_FADE_MS = 30000;
const round = (z) => Math.round(z * 100) / 100;

const FIRST_LINK = typeof location !== 'undefined' ? parseHash(location.hash) : { scene: null, preset: null };
const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

export default function App() {
  const canvasRef = useRef(null);
  const sceneryRef = useRef(null);
  const soundRef = useRef(null);

  const [mix, setMix] = useStoredState('brc-mix', DEFAULT_MIX, ['falls']);
  // a shared mood link sets its sound mix once, on arrival
  useEffect(() => { if (FIRST_LINK.preset) setMix((m) => ({ ...m, ...FIRST_LINK.preset.mix })); }, [setMix]);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [timer, setTimer] = useState({ step: 0, end: 0, fading: false });
  const [now, setNow] = useState(Date.now());
  const [scene, setScene] = useState(FIRST_LINK.scene ?? 0);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [viewLabel, setViewLabel] = useState(null);
  const hashName = useRef(FIRST_LINK.preset ? FIRST_LINK.preset.id : null);
  const [viewsOpen, setViewsOpen] = useState(false);
  const [bird, setBird] = useState(null);
  const sceneRef = useRef(0);
  sceneRef.current = scene;
  const idle = useIdle(3000, started);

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
  useEffect(() => { // birds follow the view's season and time of day
    const v = SCENES[scene];
    soundRef.current?.setScene(v.season, v.time);
  }, [scene]);

  /* the address bar always names the current view (or the mood that was just picked) */
  useEffect(() => {
    setHash(hashName.current || viewHash(scene));
    hashName.current = null;
  }, [scene]);
  useEffect(() => {
    const onHash = () => {
      const { scene: i, preset } = parseHash(location.hash);
      if (preset) { setMix((m) => ({ ...m, ...preset.mix })); hashName.current = preset.id; }
      if (i != null) sceneryRef.current?.goTo(i);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [setMix]);

  /* show the view's name briefly whenever it changes */
  useEffect(() => {
    if (!started) return undefined;
    setViewLabel({ name: SCENES[scene].name, at: Date.now() });
    const id = setTimeout(() => setViewLabel(null), 4000);
    return () => clearTimeout(id);
  }, [scene, started]);

  const showToast = useCallback((text, ms = 3000) => {
    setToast({ text, at: Date.now() });
    setTimeout(() => setToast((t) => (t && Date.now() - t.at >= ms - 50 ? null : t)), ms);
  }, []);

  /* first visit: say how to bring the controls back */
  useEffect(() => {
    if (!started) return;
    let seen = false;
    try { seen = localStorage.getItem('brc-seen') === '1'; localStorage.setItem('brc-seen', '1'); } catch { /* no storage */ }
    if (!seen) setTimeout(() => showToast(TOUCH ? 'Tap the screen any time to show the controls' : 'Move the mouse any time to show the controls · press V for views', 7000), 1200);
  }, [started, showToast]);
  useEffect(() => {
    sceneryRef.current?.setPaused(paused);
    soundRef.current?.setPaused(paused);
  }, [paused]);

  /* start: audio has to begin from a user gesture */
  const begin = useCallback(() => {
    if (soundRef.current) return;
    try {
      const sound = createSoundscape();
      sound.apply(mixRef.current);
      const v = SCENES[sceneRef.current];
      sound.setScene(v.season, v.time);
      sound.setOnBird((sp) => setBird({ name: sp.name, phrase: sp.phrase, at: Date.now() }));
      sound.resume();
      soundRef.current = sound;
    } catch { /* Web Audio unavailable: the scene still plays */ }
    setStarted(true);
  }, []);

  /* mix updates */
  const toggleLayer = useCallback((k) => setMix((m) => ({ ...m, [k]: { ...m[k], on: !m[k].on } })), [setMix]);
  const setVolume = useCallback((k, v) => setMix((m) => ({ ...m, [k]: { on: v > 0 ? true : m[k].on, v } })), [setMix]);
  const setMaster = useCallback((v) => setMix((m) => ({ ...m, master: v })), [setMix]);
  const zoomBy = useCallback((d) => setMix((m) => ({ ...m, zoom: round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, m.zoom + d))) })), [setMix]);
  const togglePause = useCallback(() => setPaused((p) => !p), []);
  const next = useCallback(() => sceneryRef.current?.next(), []);
  const pickView = useCallback((i) => sceneryRef.current?.goTo(i), []);
  const pickPreset = useCallback((p) => {
    setMix((m) => ({ ...m, ...p.mix }));
    if (p.scene === sceneRef.current) setHash(p.id); else { hashName.current = p.id; sceneryRef.current?.goTo(p.scene); }
  }, [setMix]);
  const share = useCallback(async () => {
    const url = location.href;
    try {
      if (navigator.share && TOUCH) { await navigator.share({ title: 'Blue Ridge Calm', text: `${SCENES[sceneRef.current].name} in the Blue Ridge Mountains`, url }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); showToast('Link copied'); }
    catch { showToast(`Copy this link: ${url}`, 8000); }
  }, [showToast]);
  const closeAbout = useCallback(() => setAboutOpen(false), []);
  const closeViews = useCallback(() => setViewsOpen(false), []);
  const toggleViews = useCallback(() => setViewsOpen((o) => !o), []);
  const fsEnabled = typeof document !== 'undefined' && !!document.fullscreenEnabled;
  const toggleFullscreen = useCallback(() => {
    try {
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      p?.catch?.(() => {});
    } catch { /* refused by the browser or frame */ }
  }, []);

  /* sleep timer */
  const cycleTimer = useCallback(() => {
    soundRef.current?.cancelSleep();
    setTimer((t) => {
      const step = (t.step + 1) % TIMER_STEPS.length;
      return { step, end: TIMER_STEPS[step] ? Date.now() + TIMER_STEPS[step] * 60000 : 0, fading: false };
    });
  }, []);
  useEffect(() => {
    if (!timer.end) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timer.end]);
  useEffect(() => {
    if (!timer.end || timer.fading || now < timer.end) return undefined;
    soundRef.current?.fadeToSleep();
    setTimer((t) => ({ ...t, fading: true }));
    return undefined;
  }, [now, timer.end, timer.fading]);
  useEffect(() => {
    if (!timer.fading) return undefined;
    const id = setTimeout(() => { setPaused(true); setTimer({ step: 0, end: 0, fading: false }); }, SLEEP_FADE_MS);
    return () => clearTimeout(id);
  }, [timer.fading]);
  const minsLeft = timer.end ? Math.max(0, Math.ceil((timer.end - now) / 60000)) : 0;
  const timerLabel = timer.end ? (timer.fading ? 'fading' : `${minsLeft}m`) : '';

  /* keyboard shortcuts */
  const keys = useRef({});
  keys.current = { begin, togglePause, toggleLayer, toggleFullscreen, next, zoomBy, toggleViews, share, started };
  useEffect(() => {
    const onKey = (e) => {
      const k = keys.current;
      if (!k.started) {
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); k.begin(); }
        return;
      }
      const tag = e.target.tagName;
      if (e.key === ' ') { if (tag === 'BUTTON') return; e.preventDefault(); k.togglePause(); }
      else if (e.key >= '1' && e.key <= String(LAYERS.length)) k.toggleLayer(LAYERS[+e.key - 1].key);
      else if (e.key === 'f' || e.key === 'F') k.toggleFullscreen();
      else if (e.key === 'n' || e.key === 'N') k.next();
      else if (e.key === 'v' || e.key === 'V') k.toggleViews();
      else if (e.key === 's' || e.key === 'S') k.share();
      else if (e.key === '-' || e.key === '_') k.zoomBy(-ZOOM_STEP);
      else if (e.key === '=' || e.key === '+') k.zoomBy(ZOOM_STEP);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`app${started ? ' started' : ''}${idle ? ' idle' : ''}`}>
      <canvas ref={canvasRef} className="scene" aria-hidden="true" />
      <StartOverlay hidden={started} onBegin={begin} />
      {bird && mix.birds.on && !paused && (
        <div key={bird.at} className="bird-caption ui" aria-hidden="true">
          <strong>{bird.name}</strong> <span>{bird.phrase}</span>
        </div>
      )}
      <Mixer
        mix={mix}
        paused={paused}
        onToggle={toggleLayer}
        onVolume={setVolume}
        onMaster={setMaster}
        onTogglePause={togglePause}
      />
      <CornerControls
        timerLabel={timerLabel}
        timerOn={!!timer.end}
        timerAria={`Sleep timer: ${timer.end ? `${minsLeft} minutes left` : 'off'}`}
        onTimer={cycleTimer}
        canZoomOut={mix.zoom > ZOOM_MIN + 0.001}
        canZoomIn={mix.zoom < ZOOM_MAX - 0.001}
        onZoomOut={() => zoomBy(-ZOOM_STEP)}
        onZoomIn={() => zoomBy(ZOOM_STEP)}
        onNext={next}
        fsEnabled={fsEnabled}
        onFullscreen={toggleFullscreen}
        viewName={SCENES[scene].name}
        viewsOpen={viewsOpen}
        onViews={toggleViews}
        onShare={share}
        onAbout={() => setAboutOpen(true)}
      />
      <ViewPicker open={viewsOpen && !idle} views={SCENES} current={scene} onPick={pickView} onClose={closeViews} presets={PRESETS} onPreset={pickPreset} />
      <About open={aboutOpen} onClose={closeAbout} />
      {viewLabel && <div key={viewLabel.at} className="view-label" aria-live="polite">{viewLabel.name}</div>}
      {toast && <div key={toast.at} className="toast" role="status">{toast.text}</div>}
    </div>
  );
}
