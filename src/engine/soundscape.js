// Live-synthesized nature sounds with the Web Audio API: rain and Blue Ridge birdsong (see birds.js).
// No audio files: every layer is generated, so loops are seamless and nothing needs downloading.

import { speciesFor } from './birds.js';

const LAYER_SCALE = { birds: 1, rain: 0.85 };
const rand = (a, b) => a + Math.random() * (b - a);

export function createSoundscape() {
  const A = new (window.AudioContext || window.webkitAudioContext)();
  let paused = false;
  let sleeping = false;
  let mix = null;

  const comp = A.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  comp.connect(A.destination);
  const master = A.createGain();
  master.gain.value = 0;
  master.connect(comp);
  const bus = () => { const n = A.createGain(); n.gain.value = 0; n.connect(master); return n; };
  const nodes = { birds: bus(), rain: bus() };

  /* noise buffers with a crossfaded seam so they loop without a click */
  function noise(type, sec) {
    const sr = A.sampleRate, n = Math.floor(sr * sec), m = Math.floor(sr * 0.25), b = A.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) {
      const tmp = new Float32Array(n + m);
      let l = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < n + m; i++) {
        const w = Math.random() * 2 - 1;
        if (type === 'brown') { l = (l + 0.02 * w) / 1.02; tmp[i] = l * 3.5; }
        else if (type === 'pink') {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          tmp[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        } else tmp[i] = w;
      }
      const d = b.getChannelData(ch);
      for (let i = 0; i < n; i++) d[i] = i < m ? tmp[i] * (i / m) + tmp[n + i] * (1 - i / m) : tmp[i];
    }
    return b;
  }
  const biq = (type, f, Q = 0.7) => { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = Q; return b; };
  function chain(buffer, filters, gain, dest) {
    const s = A.createBufferSource(); s.buffer = buffer; s.loop = true;
    const g = A.createGain(); g.gain.value = gain;
    let n = s; for (const f of filters) { n.connect(f); n = f; }
    n.connect(g); g.connect(dest); s.start(A.currentTime + rand(0, 0.05));
  }
  const pink = noise('pink', 9), white = noise('white', 7);

  /* rain: hiss bed plus scheduled droplets */
  chain(white, [biq('highpass', 1200), biq('lowpass', 9000)], 0.13, nodes.rain);
  chain(pink, [biq('bandpass', 900, 0.5)], 0.32, nodes.rain);
  const dn = Math.floor(A.sampleRate * 0.04), dropBuf = A.createBuffer(1, dn, A.sampleRate), dd = dropBuf.getChannelData(0);
  for (let i = 0; i < dn; i++) dd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (A.sampleRate * 0.005));
  function drop(t) {
    const s = A.createBufferSource(), f = biq('bandpass', Math.random() < 0.15 ? rand(600, 1100) : rand(1600, 6500), rand(2, 6));
    const g = A.createGain(), p = A.createStereoPanner();
    s.buffer = dropBuf; g.gain.value = rand(0.05, 0.35); p.pan.value = rand(-1, 1);
    s.connect(f); f.connect(g); g.connect(p); p.connect(nodes.rain); s.start(t);
  }

  /* birds: dry plus a small forest reverb */
  const birdBus = A.createGain(); birdBus.connect(nodes.birds);
  const conv = A.createConvolver(), il = Math.floor(A.sampleRate * 2.2), ir = A.createBuffer(2, il, A.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < il; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / il, 3); }
  conv.buffer = ir;
  const wet = A.createGain(); wet.gain.value = 0.35; birdBus.connect(conv); conv.connect(wet); wet.connect(nodes.birds);

  /** One bird note: frequencies glide through `freqs` over `dur`. Options: vib [rateHz, depth], buzz (AM rate, Hz),
   *  harm/harmAmp (a second voice at a frequency ratio, used for thrushes and owls), attack (seconds). */
  function note(t, dur, freqs, amp, pan, o = {}) {
    const end = t + dur, atk = o.attack ?? Math.min(0.02, dur * 0.3);
    const g = A.createGain(), pn = A.createStereoPanner();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + atk); g.gain.setValueAtTime(amp, Math.max(t + atk, end - dur * 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    pn.pan.value = pan; g.connect(pn); pn.connect(birdBus);
    let out = g;
    if (o.buzz) { // buzzy timbre: amplitude-modulate the note
      const am = A.createGain(), lfo = A.createOscillator(), depth = A.createGain();
      am.gain.value = 0.5; lfo.frequency.value = o.buzz; depth.gain.value = 0.5;
      lfo.connect(depth); depth.connect(am.gain); am.connect(g); lfo.start(t); lfo.stop(end + 0.05); out = am;
    }
    const voice = (ratio, level) => {
      const osc = A.createOscillator(), vg = A.createGain(); vg.gain.value = level;
      osc.frequency.setValueAtTime(freqs[0] * ratio, t);
      for (let i = 1; i < freqs.length; i++) osc.frequency.exponentialRampToValueAtTime(freqs[i] * ratio, t + dur * i / (freqs.length - 1));
      if (o.vib) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = freqs[0] * ratio * o.vib[1]; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(end + 0.05); }
      osc.connect(vg); vg.connect(out); osc.start(t); osc.stop(end + 0.05);
    };
    voice(1, 1);
    if (o.harm) voice(o.harm, o.harmAmp ?? 0.2);
  }

  /* a small chorus of individual birds; each sings its species' song a few times, then another takes over */
  let pool = speciesFor('summer', 'dawn'), time = 'dawn', onBird = null;
  const pick = () => { const tot = pool.reduce((s, x) => s + x.w, 0); let q = Math.random() * tot; for (const x of pool) { q -= x.w; if (q <= 0) return x.s; } return pool[0]?.s; };
  const newSinger = (start) => { const sp = pick(); return sp && { sp, pan: rand(-0.85, 0.85), amp: rand(0.05, 0.14), left: Math.floor(rand(sp.reps[0], sp.reps[1] + 1)), next: start, state: {} }; };
  let singers = [];
  function fillChorus(now) {
    const size = time === 'night' ? 1 : 2;
    singers = singers.filter((x) => x && x.left > 0 && pool.some((p) => p.s === x.sp));
    while (singers.length < size && pool.length) { const s = newSinger(now + rand(0.3, 3)); if (!s) break; singers.push(s); }
  }

  let nextDrop = A.currentTime;
  const scheduler = setInterval(() => {
    if (!mix || paused || A.state !== 'running') return;
    const now = A.currentTime;
    if (mix.birds.on && mix.birds.v > 0) {
      fillChorus(now);
      for (const b of singers) {
        if (b.next > now + 0.3) continue;
        const t = Math.max(b.next, now + 0.05), dur = b.sp.sing(note, t, b.amp, b.pan, b.state);
        b.left -= 1; b.next = t + dur + rand(b.sp.gap[0], b.sp.gap[1]);
        if (onBird) { const sp = b.sp; setTimeout(() => onBird(sp), (t - now) * 1000); }
        if (b.left <= 0) b.next = Infinity;
      }
    }
    if (mix.rain.on && mix.rain.v > 0) {
      const rate = 10 + 30 * mix.rain.v / 100;
      while (nextDrop < now + 0.2) { if (nextDrop < now) nextDrop = now + 0.01; drop(nextDrop); nextDrop += -Math.log(1 - Math.random()) / rate; }
    }
  }, 100);

  function apply(next) {
    if (next) mix = next;
    if (!mix) return;
    const t = A.currentTime;
    for (const k in nodes) nodes[k].gain.setTargetAtTime(mix[k].on ? Math.pow(mix[k].v / 100, 1.6) * LAYER_SCALE[k] : 0, t, 0.5);
    if (!paused && !sleeping) master.gain.setTargetAtTime(Math.pow(mix.master / 100, 1.4), t, 0.6);
  }

  return {
    resume: () => A.resume().catch(() => {}),
    apply,
    setPaused(p) {
      paused = p;
      if (p) { master.gain.setTargetAtTime(0, A.currentTime, 0.12); setTimeout(() => { if (paused) A.suspend().catch(() => {}); }, 600); }
      else { sleeping = false; A.resume().then(() => apply()).catch(() => {}); }
    },
    /** Fade everything to silence over about 30 seconds (sleep timer). */
    fadeToSleep() { sleeping = true; master.gain.setTargetAtTime(0, A.currentTime, 7); },
    /** Which birds sing depends on the view's season and time of day. */
    setScene(season, t) { pool = speciesFor(season, t); time = t; singers = []; fillChorus(A.currentTime); },
    /** Called with the species each time a song starts. */
    setOnBird(fn) { onBird = fn; },
    cancelSleep() { if (sleeping) { sleeping = false; apply(); } },
    destroy() { clearInterval(scheduler); A.close().catch(() => {}); },
  };
}
