// Shareable links: every view and every mood preset has its own #name (letters, digits and hyphens only,
// so the link works on any host, including the Claude artifact viewer).
//   #fall                      a view
//   #mood-rainy-fall-afternoon a mood (view + sound mix)
//   #live                      Live Blue Ridge mode
//   …-clean                    no controls at all (stream backgrounds, TV screensavers)
//   …-embed                    compact mode for embedding in another site
import { SCENES } from '../engine/scenery.js';

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sceneIndex = (name) => SCENES.findIndex((v) => v.name === name);

/** Ready-made moods: a view plus a sound mix. Layers not named keep the visitor's setting. */
const off = { on: false, v: 50 };
export const PRESETS = [
  { name: 'Rainy fall afternoon', view: 'Fall', mix: { birds: { on: true, v: 35 }, rain: { on: true, v: 60 }, creek: off, wind: { on: true, v: 30 }, insects: off, thunder: off, fire: off } },
  { name: 'Summer dawn chorus', view: 'Sea of clouds', mix: { birds: { on: true, v: 80 }, rain: off, creek: { on: true, v: 35 }, wind: off, insects: off, thunder: off, fire: off } },
  { name: 'Spring shower', view: 'Spring', mix: { birds: { on: true, v: 55 }, rain: { on: true, v: 40 }, creek: off, wind: off, insects: off, thunder: off, fire: off } },
  { name: 'Snowy cabin', view: 'Winter snow', mix: { birds: { on: true, v: 25 }, rain: off, creek: off, wind: { on: true, v: 45 }, insects: off, thunder: off, fire: { on: true, v: 60 } } },
  { name: 'Summer night porch', view: 'Moonlit night', mix: { birds: { on: true, v: 55 }, rain: off, creek: { on: true, v: 25 }, wind: off, insects: { on: true, v: 60 }, thunder: off, fire: off } },
  { name: 'Storm on the ridge', view: 'Storm clearing', mix: { birds: { on: true, v: 15 }, rain: { on: true, v: 85 }, creek: off, wind: { on: true, v: 50 }, insects: off, thunder: { on: true, v: 70 }, fire: off } },
  { name: 'Creekside morning', view: 'Misty morning', mix: { birds: { on: true, v: 60 }, rain: off, creek: { on: true, v: 65 }, wind: off, insects: off, thunder: off, fire: off } },
].map((p) => ({ ...p, id: `mood-${slug(p.name)}`, scene: Math.max(0, sceneIndex(p.view)) }));

export const viewHash = (i) => slug(SCENES[i].name);
const MODES = ['clean', 'embed'];

/** Reads location.hash → { scene, preset, live, mode } (any may be null/false). */
export function parseHash(hash) {
  let h = (hash || '').replace(/^#/, '').toLowerCase();
  let mode = null;
  for (const m of MODES) if (h === m || h.endsWith(`-${m}`)) { mode = m; h = h === m ? '' : h.slice(0, -(m.length + 1)); }
  if (h === 'live') return { scene: null, preset: null, live: true, mode };
  const preset = PRESETS.find((p) => p.id === h) || null;
  if (preset) return { scene: preset.scene, preset, live: false, mode };
  const i = SCENES.findIndex((v) => slug(v.name) === h);
  return { scene: i >= 0 ? i : null, preset: null, live: false, mode };
}

let modeSuffix = '';
export function setModeSuffix(mode) { modeSuffix = mode ? `-${mode}` : ''; }

/** Puts a #name in the address bar without adding history entries, keeping any -clean / -embed mode. */
export function setHash(name) {
  try { if (location.hash !== `#${name}${modeSuffix}`) history.replaceState(null, '', `#${name}${modeSuffix}`); } catch { /* sandboxed frame */ }
}
