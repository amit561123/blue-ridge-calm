// Forest trail views: a slow first-person walk along a winding trail through Blue Ridge woods.
// Trees and shrubs are pre-painted sprites (smooth gradients, no dot textures), placed in a simple 3D world
// and projected onto the screen. The camera walks forward, the trail curves, and nearer trees pass by faster.
// Rain, snow, falling leaves, fog, light rays and lightning come from the shared scenery engine.

const VIEW_DEPTH = 80;  // how far ahead (world units) trees are kept
const WALK = 1.1;       // walking speed, world units per second

/** Centre line of the trail: a gentle meander. */
const trailX = (z) => 2.2 * Math.sin(z * 0.045) + 1.1 * Math.sin(z * 0.11 + 1);

function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ---------- sprites ---------- */
function deciduous(pal, trunk, rand, snow) {
  const c = mk(256, 512), g = c.getContext('2d');
  // trunk, slightly tapered, lit on one side
  const tg = g.createLinearGradient(110, 0, 146, 0);
  tg.addColorStop(0, trunk[1]); tg.addColorStop(0.55, trunk[0]); tg.addColorStop(1, trunk[1]);
  g.fillStyle = tg; g.beginPath(); g.moveTo(114, 512); g.lineTo(121, 230); g.lineTo(135, 230); g.lineTo(142, 512); g.closePath(); g.fill();
  g.strokeStyle = trunk[1]; g.lineWidth = 6; g.lineCap = 'round';
  for (const [x2, y2] of [[78, 250], [182, 238], [96, 200], [165, 196]]) { g.beginPath(); g.moveTo(128, 300); g.lineTo(x2, y2); g.stroke(); }
  // canopy: overlapping soft lobes sharing one gradient, light at the crown, deep underneath
  const cg = g.createLinearGradient(0, 30, 0, 330);
  cg.addColorStop(0, pal[0]); cg.addColorStop(0.55, pal[1]); cg.addColorStop(1, pal[2]);
  g.fillStyle = cg;
  const lobes = Array.from({ length: 6 }, () => [128 + rand(-70, 70), 175 + rand(-90, 70), rand(55, 92), rand(48, 78)]);
  for (const [x, y, rx, ry] of lobes) { g.beginPath(); g.ellipse(x, y, rx, ry, rand(-0.4, 0.4), 0, 7); g.fill(); }
  // shade the underside so the crown reads as round
  g.globalCompositeOperation = 'source-atop';
  const sh = g.createLinearGradient(0, 180, 0, 330); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)');
  g.fillStyle = sh; g.fillRect(0, 0, 256, 512);
  if (snow) { g.fillStyle = 'rgba(250,252,255,.85)'; for (const [x, y, rx, ry] of lobes) { g.beginPath(); g.ellipse(x, y - ry * 0.55, rx * 0.8, ry * 0.32, 0, Math.PI, 0); g.fill(); } }
  g.globalCompositeOperation = 'source-over';
  return { cv: c, aspect: 0.5 };
}

function conifer(pal, trunk, rand, snow) {
  const c = mk(256, 512), g = c.getContext('2d');
  g.fillStyle = trunk[1]; g.fillRect(120, 440, 16, 72);
  const tiers = 7, top = rand(20, 50), base = 470;
  const cg = g.createLinearGradient(0, top, 0, base); cg.addColorStop(0, pal[0]); cg.addColorStop(1, pal[1]);
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), yTop = top + (base - top) * t * 0.82, yBot = yTop + (base - top) * 0.3, half = 18 + 100 * Math.pow(t, 0.9) + rand(-6, 6);
    g.fillStyle = cg; g.beginPath(); g.moveTo(128, yTop); g.lineTo(128 + half, yBot); g.quadraticCurveTo(128, yBot - 14, 128 - half, yBot); g.closePath(); g.fill();
    if (snow) { g.fillStyle = 'rgba(250,252,255,.9)'; g.beginPath(); g.moveTo(128, yTop); g.lineTo(128 + half * 0.55, yTop + (yBot - yTop) * 0.5); g.quadraticCurveTo(128, yTop + (yBot - yTop) * 0.32, 128 - half * 0.55, yTop + (yBot - yTop) * 0.5); g.closePath(); g.fill(); }
  }
  return { cv: c, aspect: 0.5 };
}

function bare(trunk, rand, snow) {
  const c = mk(256, 512), g = c.getContext('2d');
  g.strokeStyle = trunk[1]; g.lineCap = 'round';
  const branch = (x, y, len, ang, w, depth) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (snow && depth < 3 && w > 2) { g.save(); g.strokeStyle = 'rgba(250,252,255,.85)'; g.lineWidth = w * 0.45; g.beginPath(); g.moveTo(x, y - w * 0.4); g.lineTo(x2, y2 - w * 0.4); g.stroke(); g.restore(); }
    if (depth > 0) for (let k = 0; k < 2; k++) branch(x2, y2, len * rand(0.62, 0.78), ang + rand(-0.6, 0.6) + (k ? 0.35 : -0.35), w * 0.66, depth - 1);
  };
  branch(128, 512, 170, -Math.PI / 2 + rand(-0.06, 0.06), 20, 5);
  return { cv: c, aspect: 0.5 };
}

function shrub(pal, rand, snow) {
  const c = mk(256, 160), g = c.getContext('2d');
  const cg = g.createLinearGradient(0, 20, 0, 160); cg.addColorStop(0, pal[0]); cg.addColorStop(1, pal[2] || pal[1]);
  g.fillStyle = cg;
  const lobes = Array.from({ length: 5 }, () => [128 + rand(-80, 80), rand(80, 120), rand(40, 64), rand(34, 50)]);
  for (const [x, y, rx, ry] of lobes) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(128, 138, 100, 24, 0, 0, 7); g.fill();
  if (snow) { g.fillStyle = 'rgba(250,252,255,.92)'; for (const [x, y, rx, ry] of lobes) { g.beginPath(); g.ellipse(x, y - ry * 0.5, rx * 0.85, ry * 0.4, 0, Math.PI, 0); g.fill(); } }
  return { cv: c, aspect: 1.6 };
}

/* ---------- build ---------- */
export function buildTrail(s, rand) {
  const t = s.trail, snow = !!s.snowCap;
  const canopies = t.canopy;
  const trees = [], shrubs = [];
  for (let k = 0; k < 4; k++) trees.push(deciduous(canopies[k % canopies.length], t.trunk, rand, snow));
  for (let k = 0; k < 2; k++) trees.push(conifer(t.conifer, t.trunk, rand, snow));
  if (t.bare) for (let k = 0; k < 2; k++) trees.push(bare(t.trunk, rand, snow));
  for (let k = 0; k < 3; k++) shrubs.push(shrub(t.shrub || canopies[k % canopies.length], rand, snow));
  const weights = t.mix || [0.6, 0.3, 0.1]; // deciduous, conifer, bare
  const pickTree = () => {
    const r = rand(0, 1);
    if (r < weights[0]) return trees[(rand(0, 4)) | 0];
    if (r < weights[0] + weights[1] || !t.bare) return trees[4 + ((rand(0, 2)) | 0)];
    return trees[6 + ((rand(0, 2)) | 0)];
  };
  const place = (z, items) => { // trees on both sides, shrubs close to the trail
    for (const side of [-1, 1]) {
      for (let n = 0; n < 2; n++) if (rand(0, 1) < 0.6) items.push({ z: z + rand(-0.4, 0.4), off: side * (1.6 + Math.pow(rand(0, 1), 1.15) * 13), sp: pickTree(), h: rand(6, 13), kind: 'tree' });
      if (rand(0, 1) < 0.55) items.push({ z: z + rand(-0.4, 0.4), off: side * rand(1.05, 2.4), sp: shrubs[(rand(0, shrubs.length)) | 0], h: rand(0.6, 1.2), kind: 'shrub' });
    }
  };
  const items = [];
  for (let z = 1; z < VIEW_DEPTH; z += rand(0.8, 1.4)) place(z, items);
  // distant tree line along the horizon
  const ridge = Array.from({ length: 64 }, () => rand(0.4, 1));
  return { items, camZ: 0, camX: trailX(4), ridge };
}

/* ---------- draw ---------- */
export function drawTrail(g, o, dt, env) {
  const { W, H, T, RM, mix } = env, s = o.s, t = s.trail, tr = o.trail, { X, Y } = o;
  const hy = H * 0.44, f = H * 0.95;
  if (!RM) tr.camZ += WALK * dt;
  const target = trailX(tr.camZ + 4);
  tr.camX += (target - tr.camX) * Math.min(1, dt * 1.2);
  const camH = 1.65 + (RM ? 0 : 0.035 * Math.sin(T * 3.4));
  const cxs = W / 2 + (RM ? 0 : W * 0.004 * Math.sin(T * 1.7));
  const proj = (x, z) => { const dz = z - tr.camZ; const k = f / dz; return { x: cxs + (x - tr.camX) * k, y: hy + camH * k, k, dz }; };

  // distant tree line on the horizon, hazy
  const lineCol = mix(s.far, s.near, 0.25);
  g.fillStyle = lineCol; g.beginPath(); g.moveTo(-X, hy + 2);
  const step = (W + 2 * X) / (tr.ridge.length - 1);
  tr.ridge.forEach((r, i) => { const x = -X + i * step; g.lineTo(x, hy - H * 0.035 * r - H * 0.012 * Math.sin(i * 0.7)); });
  g.lineTo(W + X, hy + 2); g.closePath(); g.fill();

  // forest floor
  const gg = g.createLinearGradient(0, hy, 0, H + Y);
  gg.addColorStop(0, mix(t.ground[0], `#${s.fog.split(',').map((n) => (+n).toString(16).padStart(2, '0')).join('')}`, 0.55));
  gg.addColorStop(0.25, t.ground[0]); gg.addColorStop(1, t.ground[1]);
  g.fillStyle = gg; g.fillRect(-X, hy, W + 2 * X, H + Y - hy);

  // the trail: a ribbon that narrows into the distance
  const left = [], right = [];
  for (let z = tr.camZ + 0.6; z < tr.camZ + VIEW_DEPTH; z += 0.2 + (z - tr.camZ) * 0.06) {
    const c = trailX(z), hw = t.width || 0.85, a = proj(c - hw, z), b = proj(c + hw, z);
    left.push(a); right.push(b);
  }
  const pg = g.createLinearGradient(0, hy, 0, H + Y);
  pg.addColorStop(0, mix(t.path[0], s.far, 0.5)); pg.addColorStop(0.35, t.path[0]); pg.addColorStop(1, t.path[1]);
  g.fillStyle = pg; g.beginPath();
  left.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  for (let i = right.length - 1; i >= 0; i--) g.lineTo(right[i].x, right[i].y);
  g.closePath(); g.fill();
  g.strokeStyle = mix(t.path[1], '#000000', 0.25); g.globalAlpha = 0.35; g.lineWidth = 1.5;
  for (const edge of [left, right]) { g.beginPath(); edge.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); }
  g.globalAlpha = 1;

  // trees and shrubs, far to near; fog washes between depth bands give distance
  // trees we have walked past are replanted far ahead, at a fresh distance from the trail
  for (const it of tr.items) if (it.z - tr.camZ < 0.35) {
    const r = Math.random(), side = Math.sign(it.off);
    it.z += VIEW_DEPTH;
    it.off = side * (it.kind === 'tree' ? 1.6 + Math.pow(r, 1.15) * 13 : 1.05 + r * 1.35);
  }
  tr.items.sort((a, b) => b.z - a.z);
  const fogBands = [40, 22, 11], fogA = [0.26, 0.15, 0.08];
  let band = 0;
  const wash = (a) => {
    const fg = g.createLinearGradient(0, -Y, 0, H + Y);
    const yh = (hy + Y) / (H + 2 * Y), yb = Math.min(1, yh + 0.22);
    fg.addColorStop(0, `rgba(${s.fog},${a * 0.5})`); fg.addColorStop(yh, `rgba(${s.fog},${a})`); fg.addColorStop(yb, `rgba(${s.fog},0)`); fg.addColorStop(1, `rgba(${s.fog},0)`);
    g.fillStyle = fg; g.fillRect(-X, -Y, W + 2 * X, H + 2 * Y);
  };
  for (const it of tr.items) {
    const dz = it.z - tr.camZ;
    while (band < fogBands.length && dz < fogBands[band]) { wash(fogA[band] * (s.fogMul || 1)); band++; }
    const p = proj(trailX(it.z) + it.off, it.z), hpx = it.h * p.k, wpx = hpx * it.sp.aspect;
    if (p.x + wpx / 2 < -X || p.x - wpx / 2 > W + X || hpx < 1.5 || wpx > W * 1.6) continue;
    // trees fade out softly as you walk past them, so nothing fills the whole screen
    const near = Math.min(1, Math.max(0, (dz - 0.8) / 2.4));
    if (near <= 0) continue;
    g.globalAlpha = near;
    g.drawImage(it.sp.cv, p.x - wpx / 2, p.y - hpx, wpx, hpx);
    g.globalAlpha = 1;
  }
  while (band < fogBands.length) { wash(fogA[band] * (s.fogMul || 1)); band++; }

  // light through the canopy, and the shade of leaves overhead
  if (o.rays) {
    const sx = s.sun.x * W, sy = s.sun.y * H, L = Math.max(W, H) * 1.5;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.12 * Math.sin(T * 0.09);
    g.translate(sx, sy); g.rotate(Math.sin(T * 0.03) * 0.025); g.drawImage(o.rays, -L, -L, L * 2, L * 2); g.restore();
  }
  if (t.shade) {
    const sg = g.createLinearGradient(0, -Y, 0, H * 0.3);
    sg.addColorStop(0, `rgba(${t.shade},.55)`); sg.addColorStop(1, `rgba(${t.shade},0)`);
    g.fillStyle = sg; g.fillRect(-X, -Y, W + 2 * X, H * 0.3 + Y);
  }
}
