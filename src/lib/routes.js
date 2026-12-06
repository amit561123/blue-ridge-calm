// Shareable links: every view and every mood preset has its own #name (letters, digits and hyphens only,
// so the link works on any host, including the Claude artifact viewer).
import { SCENES } from '../engine/scenery.js';

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sceneIndex = (name) => SCENES.findIndex((v) => v.name === name);

/** Ready-made moods: a view plus a sound mix. */
export const PRESETS = [
  { name: 'Rainy fall afternoon', view: 'Fall', mix: { birds: { on: true, v: 35 }, rain: { on: true, v: 60 } } },
  { name: 'Summer dawn chorus', view: 'Sea of clouds', mix: { birds: { on: true, v: 80 }, rain: { on: false, v: 50 } } },
  { name: 'Spring shower', view: 'Spring', mix: { birds: { on: true, v: 55 }, rain: { on: true, v: 40 } } },
  { name: 'Snowy morning', view: 'Winter snow', mix: { birds: { on: true, v: 35 }, rain: { on: false, v: 50 } } },
  { name: 'Moonlit owls', view: 'Moonlit night', mix: { birds: { on: true, v: 65 }, rain: { on: false, v: 50 } } },
  { name: 'Storm on the ridge', view: 'Storm clearing', mix: { birds: { on: true, v: 15 }, rain: { on: true, v: 85 } } },
].map((p) => ({ ...p, id: `mood-${slug(p.name)}`, scene: Math.max(0, sceneIndex(p.view)) }));

export const viewHash = (i) => slug(SCENES[i].name);

/** Reads location.hash → { scene, preset } (either may be null). */
export function parseHash(hash) {
  const h = (hash || '').replace(/^#/, '').toLowerCase();
  if (!h) return { scene: null, preset: null };
  const preset = PRESETS.find((p) => p.id === h) || null;
  if (preset) return { scene: preset.scene, preset };
  const i = SCENES.findIndex((v) => slug(v.name) === h);
  return { scene: i >= 0 ? i : null, preset: null };
}

/** Puts a #name in the address bar without adding history entries. */
export function setHash(name) {
  try { if (location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`); } catch { /* sandboxed frame */ }
}
