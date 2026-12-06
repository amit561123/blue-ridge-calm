// Nature sounds with the Web Audio API: Blue Ridge birdsong (see birds.js), rain, creek, wind,
// night insects, distant thunder and a campfire. Everything is synthesized live, so it works with no files.
// If real recordings are added to public/audio (see AUDIO.md), they are used in place of the synthesized
// versions automatically, and their credits are listed in the About panel.

import { speciesFor } from './birds.js';

export const LAYER_KEYS = ['birds', 'rain', 'creek', 'wind', 'insects', 'thunder', 'fire'];
const LAYER_SCALE = { birds: 1, rain: 0.85, creek: 0.8, wind: 0.75, insects: 0.6, thunder: 1, fire: 0.8 };
const rand = (a, b) => a + Math.random() * (b - a);

export function createSoundscape({ audioBase = './audio/' } = {}) {
  const A = new (window.AudioContext || window.webkitAudioContext)();
  let paused = false, sleeping = false, mix = null;
  let onBird = null, onThunder = null;

  const comp = A.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  const master = A.createGain();
  master.gain.value = 0;
  master.connect(comp);

  /* Output. Where possible the sound plays through an <audio> element, so phones treat it as media:
     it can keep playing with the screen locked and shows play/pause on the lock screen. */
  let mediaEl = null;
  function routeOutput() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'; // Safari: behave like a music player
    } catch { /* not supported */ }
    try {
      if (!A.createMediaStreamDestination) throw new Error('no stream output');
      const dest = A.createMediaStreamDestination();
      comp.connect(dest);
      mediaEl = new Audio();
      mediaEl.srcObject = dest.stream;
      mediaEl.setAttribute('playsinline', '');
      const p = mediaEl.play();
      if (p && p.catch) p.catch(() => { comp.disconnect(); comp.connect(A.destination); mediaEl = null; });
    } catch {
      comp.connect(A.destination);
      mediaEl = null;
    }
  }
  routeOutput();

  const bus = () => { const n = A.createGain(); n.gain.value = 0; n.connect(master); return n; };
  const nodes = Object.fromEntries(LAYER_KEYS.map((k) => [k, bus()]));
  // Each layer has a synthesized path and a recording path; only one is heard.
  const synth = {}, rec = {};
  for (const k of LAYER_KEYS) {
    synth[k] = A.createGain(); synth[k].gain.value = 1; synth[k].connect(nodes[k]);
    rec[k] = A.createGain(); rec[k].gain.value = 0; rec[k].connect(nodes[k]);
  }

  /* gentle variation: continuous layers swell and settle slowly so long sessions never sound like a loop */
  function meander(dest, depth, minRate, maxRate) {
    const g = A.createGain(); g.gain.value = 1; g.connect(dest);
    const lfo = A.createOscillator(), d = A.createGain();
    lfo.frequency.value = rand(minRate, maxRate); d.gain.value = depth;
    lfo.connect(d); d.connect(g.gain); lfo.start(A.currentTime + rand(0, 5));
    return g;
  }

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
    return { src: s, gain: g, filters };
  }
  /** a short burst of noise through a band-pass filter: rain drops, fire crackles, insect pulses */
  const clickBuf = (ms, decayMs) => {
    const n = Math.floor(A.sampleRate * ms / 1000), b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (A.sampleRate * decayMs / 1000));
    return b;
  };
  function burst(buf, t, f, Q, gain, pan, dest) {
    const s = A.createBufferSource(), fl = biq('bandpass', f, Q), g = A.createGain(), p = A.createStereoPanner();
    s.buffer = buf; g.gain.value = gain; p.pan.value = pan;
    s.connect(fl); fl.connect(g); g.connect(p); p.connect(dest); s.start(t);
  }

  const pink = noise('pink', 9), white = noise('white', 7), brown = noise('brown', 11);

  /* rain: hiss bed plus scheduled droplets, slowly varying */
  const rainOut = meander(synth.rain, 0.22, 0.008, 0.02);
  chain(white, [biq('highpass', 1200), biq('lowpass', 9000)], 0.13, rainOut);
  chain(pink, [biq('bandpass', 900, 0.5)], 0.32, rainOut);
  const dropBuf = clickBuf(40, 5);

  /* creek: a burbling water bed plus small bubbles */
  const creekOut = meander(synth.creek, 0.18, 0.01, 0.03);
  chain(pink, [biq('bandpass', 1100, 0.45)], 0.45, creekOut);
  const babble = chain(white, [biq('bandpass', 2600, 1.4)], 0.12, creekOut);
  { const l = A.createOscillator(), d = A.createGain(); l.frequency.value = 0.7; d.gain.value = 900; l.connect(d); d.connect(babble.filters[0].frequency); l.start(); }
  function bubble(t) {
    const o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(), f = rand(380, 900), d = rand(0.02, 0.05);
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * rand(1.6, 2.6), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(rand(0.015, 0.05), t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    p.pan.value = rand(-0.7, 0.7); o.connect(g); g.connect(p); p.connect(synth.creek); o.start(t); o.stop(t + d + 0.02);
  }

  /* wind: noise through a slowly sweeping band, with gusts */
  const windOut = meander(synth.wind, 0.45, 0.02, 0.05);
  const gust = chain(brown, [biq('bandpass', 500, 0.6)], 0.9, windOut);
  const whistle = chain(pink, [biq('bandpass', 900, 2.5)], 0.18, windOut);
  for (const [f, depth, rate] of [[gust.filters[0], 260, 0.045], [whistle.filters[0], 420, 0.031]]) {
    const l = A.createOscillator(), d = A.createGain(); l.frequency.value = rate; d.gain.value = depth; l.connect(d); d.connect(f.frequency); l.start();
  }

  /* night insects: common true katydids ("ka-ty-did", raspy pulses peaking near 4 kHz, like the
     northern populations of the eastern US) and crickets (pure trilled chirps) */
  const raspBuf = clickBuf(35, 12);
  const katydids = [0, 1, 2].map(() => ({ pan: rand(-0.9, 0.9), f: rand(3600, 4500), next: 0, gain: rand(0.08, 0.18) }));
  function katydid(k, t) {
    const n = Math.random() < 0.5 ? 2 : 3;
    for (let i = 0; i < n; i++) burst(raspBuf, t + i * 0.11, k.f, 3, k.gain, k.pan, synth.insects);
    return n * 0.11;
  }
  const crickets = [0, 1].map(() => ({ pan: rand(-0.8, 0.8), f: rand(4300, 4900), next: 0, gain: rand(0.012, 0.03) }));
  function cricket(c, t) {
    for (let i = 0; i < 3; i++) {
      const o = A.createOscillator(), g = A.createGain(), p = A.createStereoPanner(), s = t + i * 0.035;
      o.frequency.value = c.f; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(c.gain, s + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.025);
      p.pan.value = c.pan; o.connect(g); g.connect(p); p.connect(synth.insects); o.start(s); o.stop(s + 0.04);
    }
  }

  /* distant thunder: a low, rolling rumble every so often */
  let nextThunder = A.currentTime + rand(6, 14);
  function thunder(t) {
    const s = A.createBufferSource(), lp = biq('lowpass', rand(260, 420), 0.8), g = A.createGain(), p = A.createStereoPanner(), len = rand(5, 9), peak = rand(0.5, 1);
    s.buffer = brown; lp.frequency.setValueAtTime(lp.frequency.value * 1.6, t); lp.frequency.exponentialRampToValueAtTime(120, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + rand(0.3, 0.9));
    let x = t + 1; while (x < t + len - 1) { g.gain.setTargetAtTime(peak * rand(0.35, 0.95), x, 0.25); x += rand(0.4, 1.1); }
    g.gain.setTargetAtTime(0.0001, t + len - 1.2, 0.6);
    p.pan.value = rand(-0.6, 0.6); s.connect(lp); lp.connect(g); g.connect(p); p.connect(synth.thunder);
    s.start(t, rand(0, 5)); s.stop(t + len + 2);
    if (onThunder) setTimeout(() => onThunder(peak), Math.max(0, (t - A.currentTime) * 1000 - rand(400, 1600))); // the flash comes first
  }

  /* campfire: warm low roar plus crackles and the odd pop */
  const fireOut = meander(synth.fire, 0.15, 0.03, 0.08);
  chain(brown, [biq('lowpass', 320)], 0.5, fireOut);
  const crackBuf = clickBuf(8, 1.2);
  function crackle(t) {
    const pop = Math.random() < 0.08;
    burst(crackBuf, t, pop ? rand(900, 1600) : rand(2200, 6500), pop ? 1 : rand(1.5, 4), pop ? rand(0.5, 0.9) : rand(0.08, 0.35), rand(-0.4, 0.4), synth.fire);
  }

  /* birds: dry plus a small forest reverb */
  const birdBus = A.createGain(); birdBus.connect(synth.birds);
  const recBirdBus = A.createGain(); recBirdBus.connect(nodes.birds);
  const conv = A.createConvolver(), il = Math.floor(A.sampleRate * 2.2), ir = A.createBuffer(2, il, A.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < il; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / il, 3); }
  conv.buffer = ir;
  const wet = A.createGain(); wet.gain.value = 0.35; birdBus.connect(conv); conv.connect(wet); wet.connect(synth.birds);

  /** One bird note: frequencies glide through `freqs` over `dur`. Options: vib [rateHz, depth], buzz (AM rate, Hz),
   *  harm/harmAmp (a second voice at a frequency ratio, used for thrushes and owls), attack (seconds). */
  function note(t, dur, freqs, amp, pan, o = {}) {
    const end = t + dur, atk = o.attack ?? Math.min(0.02, dur * 0.3);
    const g = A.createGain(), pn = A.createStereoPanner();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + atk); g.gain.setValueAtTime(amp, Math.max(t + atk, end - dur * 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    pn.pan.value = pan; g.connect(pn); pn.connect(birdBus);
    let out = g;
    if (o.buzz) {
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

  /* optional real recordings (public/audio/sounds.json) */
  const recordings = { loops: {}, birds: {}, credits: [] };
  async function loadRecordings() {
    try {
      const res = await fetch(`${audioBase}sounds.json`, { cache: 'no-cache' });
      if (!res.ok) return;
      const m = await res.json();
      const load = async (file) => A.decodeAudioData(await (await fetch(audioBase + file)).arrayBuffer());
      for (const [k, item] of Object.entries(m.loops || {})) {
        if (!LAYER_KEYS.includes(k)) continue;
        try {
          const buf = await load(item.file);
          const s = A.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(rec[k]); s.start();
          rec[k].gain.setTargetAtTime(item.gain ?? 1, A.currentTime, 1); synth[k].gain.setTargetAtTime(0, A.currentTime, 1);
          recordings.loops[k] = true; if (item.credit) recordings.credits.push(item.credit);
        } catch { /* keep the synthesized layer */ }
      }
      for (const [id, list] of Object.entries(m.birds || {})) {
        for (const item of list) {
          try { (recordings.birds[id] ||= []).push({ buf: await load(item.file), gain: item.gain ?? 1 }); if (item.credit) recordings.credits.push(item.credit); }
          catch { /* keep the synthesized song */ }
        }
      }
    } catch { /* no recordings: everything stays synthesized */ }
  }
  loadRecordings();
  function playRecording(id, t, amp, pan) {
    const list = recordings.birds[id];
    if (!list || !list.length) return null;
    const r = list[(Math.random() * list.length) | 0], s = A.createBufferSource(), g = A.createGain(), p = A.createStereoPanner();
    s.buffer = r.buf; g.gain.value = amp * 4 * r.gain; p.pan.value = pan;
    s.connect(g); g.connect(p); p.connect(recBirdBus); s.start(t);
    return r.buf.duration;
  }

  /* a small chorus of individual birds; each sings its species' song a few times, then another takes over */
  let pool = speciesFor('summer', 'dawn'), time = 'dawn';
  const pick = () => { const tot = pool.reduce((s, x) => s + x.w, 0); let q = Math.random() * tot; for (const x of pool) { q -= x.w; if (q <= 0) return x.s; } return pool[0]?.s; };
  const newSinger = (start) => { const sp = pick(); return sp && { sp, pan: rand(-0.85, 0.85), amp: rand(0.05, 0.14), left: Math.floor(rand(sp.reps[0], sp.reps[1] + 1)), next: start, state: {} }; };
  let singers = [];
  function fillChorus(now) {
    const size = time === 'night' ? 1 : 2;
    singers = singers.filter((x) => x && x.left > 0 && pool.some((p) => p.s === x.sp));
    while (singers.length < size && pool.length) { const s = newSinger(now + rand(0.3, 3)); if (!s) break; singers.push(s); }
  }

  let nextDrop = A.currentTime, nextBubble = A.currentTime, nextCrackle = A.currentTime;
  const on = (k) => mix && mix[k] && mix[k].on && mix[k].v > 0;
  const poisson = (rate) => -Math.log(1 - Math.random()) / rate;
  const scheduler = setInterval(() => {
    if (!mix || paused || A.state !== 'running') return;
    const now = A.currentTime;
    if (on('birds')) {
      fillChorus(now);
      // activity drifts over a few minutes: busier spells and quieter ones
      const lull = 1 + 0.6 * (0.5 + 0.5 * Math.sin(now / 47));
      for (const b of singers) {
        if (b.next > now + 0.3) continue;
        const t = Math.max(b.next, now + 0.05);
        const dur = recordings.birds[b.sp.id] ? playRecording(b.sp.id, t, b.amp, b.pan) : b.sp.sing(note, t, b.amp, b.pan, b.state);
        b.left -= 1; b.next = t + dur + rand(b.sp.gap[0], b.sp.gap[1]) * lull;
        if (onBird) { const sp = b.sp; setTimeout(() => onBird(sp), (t - now) * 1000); }
        if (b.left <= 0) b.next = Infinity;
      }
    }
    if (on('rain') && !recordings.loops.rain) {
      const rate = 10 + 30 * mix.rain.v / 100;
      while (nextDrop < now + 0.2) { if (nextDrop < now) nextDrop = now + 0.01; burst(dropBuf, nextDrop, Math.random() < 0.15 ? rand(600, 1100) : rand(1600, 6500), rand(2, 6), rand(0.05, 0.35), rand(-1, 1), synth.rain); nextDrop += poisson(rate); }
    }
    if (on('creek') && !recordings.loops.creek) {
      while (nextBubble < now + 0.2) { if (nextBubble < now) nextBubble = now + 0.01; bubble(nextBubble); nextBubble += poisson(14); }
    }
    if (on('insects') && !recordings.loops.insects) {
      for (const k of katydids) if (k.next < now + 0.2) { const t = Math.max(k.next, now + 0.02); k.next = t + katydid(k, t) + rand(0.6, 1.3); }
      for (const c of crickets) if (c.next < now + 0.2) { const t = Math.max(c.next, now + 0.02); cricket(c, t); c.next = t + rand(0.42, 0.55); }
    }
    if (on('thunder') && !recordings.loops.thunder && nextThunder < now + 0.3) { thunder(Math.max(nextThunder, now + 0.05)); nextThunder = now + rand(18, 45); }
    if (on('fire') && !recordings.loops.fire) {
      while (nextCrackle < now + 0.2) { if (nextCrackle < now) nextCrackle = now + 0.01; crackle(nextCrackle); nextCrackle += Math.random() < 0.15 ? rand(0.01, 0.04) : poisson(7); }
    }
  }, 100);

  function apply(next) {
    if (next) mix = next;
    if (!mix) return;
    const t = A.currentTime;
    for (const k of LAYER_KEYS) nodes[k].gain.setTargetAtTime(mix[k] && mix[k].on ? Math.pow(mix[k].v / 100, 1.6) * LAYER_SCALE[k] : 0, t, 0.5);
    if (!paused && !sleeping) master.gain.setTargetAtTime(Math.pow(mix.master / 100, 1.4), t, 0.6);
  }

  /** a soft two-note bell for the focus timer */
  function chime() {
    const t = A.currentTime + 0.05;
    [[880, 0], [1318.5, 0.35]].forEach(([f, d]) => {
      for (const [ratio, lvl] of [[1, 0.18], [2.76, 0.05]]) {
        const o = A.createOscillator(), g = A.createGain();
        o.frequency.value = f * ratio; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(lvl, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 2.4);
        o.connect(g); g.connect(comp); o.start(t + d); o.stop(t + d + 2.5);
      }
    });
  }

  return {
    resume: () => { const p = A.resume().catch(() => {}); if (mediaEl) mediaEl.play().catch(() => {}); return p; },
    apply,
    setPaused(p) {
      paused = p;
      if (p) { master.gain.setTargetAtTime(0, A.currentTime, 0.12); setTimeout(() => { if (paused) { A.suspend().catch(() => {}); mediaEl?.pause(); } }, 600); }
      else { sleeping = false; mediaEl?.play().catch(() => {}); A.resume().then(() => apply()).catch(() => {}); }
    },
    /** Fade everything to silence over about 30 seconds (sleep timer). */
    fadeToSleep() { sleeping = true; master.gain.setTargetAtTime(0, A.currentTime, 7); },
    cancelSleep() { if (sleeping) { sleeping = false; apply(); } },
    /** Which birds sing depends on the view's season and time of day. */
    setScene(season, t) { pool = speciesFor(season, t); time = t; singers = []; fillChorus(A.currentTime); },
    setOnBird(fn) { onBird = fn; },
    setOnThunder(fn) { onThunder = fn; },
    chime,
    credits: () => [...new Set(recordings.credits)],
    destroy() { clearInterval(scheduler); mediaEl?.pause(); A.close().catch(() => {}); },
  };
}
