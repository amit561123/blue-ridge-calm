// A small static painting of a view, drawn from the same palette the app uses:
// sky gradient, sun or moon, four ridges from far to near, and the view's extras (stars, snow, leaves, fence).

const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

// deterministic pseudo-random numbers, so a card always looks the same
const seeded = (seed) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

function ridgePath(base, amp, phase, W, H) {
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 8) {
    const u = x / W;
    const y = base - amp * (Math.sin(u * 6.28 * 0.9 + phase) + 0.42 * Math.sin(u * 6.28 * 2.5 + phase * 1.7) + 0.15 * Math.sin(u * 6.28 * 6 + phase * 2.3));
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return `${d} L${W} ${H} Z`;
}

export default function SceneArt({ scene, id, className }) {
  const W = 320, H = 200, s = scene, rnd = seeded(id * 7919 + 13);
  const layers = [0, 1, 2, 3].map((i) => {
    const d = i / 3, base = H * (0.5 + 0.13 * i), amp = H * (0.035 + 0.035 * d);
    const col = mix(s.far, s.near, Math.pow(d, 1.25));
    return { d, path: ridgePath(base, amp, id * 1.3 + i * 2.1, W, H), col, top: base - amp * 1.6 };
  });
  const sun = s.sun;
  if (s.type === 'trail') return <TrailArt scene={s} id={id} className={className} />;
  return (
    <svg className={`art ${className || ""}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${s.name}, inspired by ${s.place}`}>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s.sky[0]} /><stop offset=".5" stopColor={s.sky[1]} /><stop offset=".8" stopColor={s.sky[2]} />
        </linearGradient>
        <radialGradient id={`glow${id}`}>
          <stop offset="0" stopColor={`rgb(${sun.c})`} stopOpacity=".85" /><stop offset=".25" stopColor={`rgb(${sun.c})`} stopOpacity=".35" /><stop offset="1" stopColor={`rgb(${sun.c})`} stopOpacity="0" />
        </radialGradient>
        {layers.map((l, i) => (
          <linearGradient key={i} id={`r${id}-${i}`} x1="0" y1={l.top} x2="0" y2={H} gradientUnits="userSpaceOnUse">
            {s.grad
              ? s.grad.map((c, j) => <stop key={j} offset={j / (s.grad.length - 1)} stopColor={mix(s.far, c, Math.min(1, (s.gradAmt || 0.85) * Math.pow(l.d, 0.9) + 0.08))} />)
              : [<stop key="a" offset="0" stopColor={mix(s.far, '#ffffff', 0.08)} />, <stop key="b" offset=".5" stopColor={l.col} />, <stop key="c" offset="1" stopColor={mix(s.near, '#000000', 0.2 * l.d)} />]}
          </linearGradient>
        ))}
      </defs>
      <rect width={W} height={H} fill={`url(#sky${id})`} />
      {s.stars && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd() * W} cy={rnd() * H * 0.45} r={rnd() * 0.9 + 0.3} fill="#fff" opacity={rnd() * 0.6 + 0.2} />)}
      <circle cx={sun.x * W} cy={sun.y * H} r={sun.r * W * 0.9} fill={`url(#glow${id})`} />
      {(sun.disc || sun.moon) && <circle cx={sun.x * W} cy={sun.y * H} r={sun.moon ? 8 : 6} fill={`rgb(${sun.c})`} opacity=".92" />}
      {layers.map((l, i) => (
        <g key={i}>
          <path d={l.path} fill={`url(#r${id}-${i})`} />
          {i < 3 && <ellipse cx={W * (0.3 + 0.4 * rnd())} cy={l.top + H * 0.1} rx={W * 0.45} ry={H * 0.035} fill={`rgb(${s.fog})`} opacity={(s.fogMul || 1) * 0.18} />}
        </g>
      ))}
      {s.snow && Array.from({ length: 34 }, (_, i) => <circle key={i} cx={rnd() * W} cy={rnd() * H} r={rnd() * 1.3 + 0.5} fill="#fff" opacity=".85" />)}
      {s.leaves && Array.from({ length: 12 }, (_, i) => { const x = rnd() * W, y = rnd() * H; return <ellipse key={i} cx={x} cy={y} rx="3.2" ry="1.6" transform={`rotate(${Math.round(rnd() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})`} fill={['#e8a23a', '#d9622b', '#b8402f', '#f0c14b'][i % 4]} />; })}
      {s.fence && (
        <g fill={mix(s.near, '#000000', 0.35)} stroke={mix(s.near, '#000000', 0.35)}>
          <rect x="0" y={H * 0.9} width={W} height={H * 0.1} />
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={i * 40 + 6} y={H * 0.82} width="3" height={H * 0.1} />)}
          <line x1="0" y1={H * 0.845} x2={W} y2={H * 0.845} strokeWidth="2" />
          <line x1="0" y1={H * 0.875} x2={W} y2={H * 0.875} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

/** A forest trail card: the path narrowing to the horizon between rows of trees. */
function TrailArt({ scene: s, id, className }) {
  const W = 320, H = 200, t = s.trail, rnd = seeded(id * 104729 + 7), hy = H * 0.46;
  const trees = [];
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1, depth = 1 - i / 16, x = W / 2 + side * (24 + (1 - depth) * 150 + rnd() * 20), h = 30 + (1 - depth) * 150;
    trees.push({ x, h, w: h * 0.42, conifer: rnd() < (t.mix ? t.mix[1] : 0.3), pal: t.canopy[i % t.canopy.length], depth });
  }
  return (
    <svg className={`art ${className || ''}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${s.name}, inspired by ${s.place}`}>
      <defs>
        <linearGradient id={`tsky${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[2]} /></linearGradient>
        <linearGradient id={`tgr${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.ground[0]} /><stop offset="1" stopColor={t.ground[1]} /></linearGradient>
        <linearGradient id={`tpa${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={t.path[0]} /><stop offset="1" stopColor={t.path[1]} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#tsky${id})`} />
      <rect y={hy} width={W} height={H - hy} fill={`url(#tgr${id})`} />
      <path d={`M${W / 2 - 4} ${hy} L${W / 2 + 4} ${hy} L${W / 2 + 70} ${H} L${W / 2 - 70} ${H} Z`} fill={`url(#tpa${id})`} />
      {trees.map((tr, i) => {
        const base = hy + (H - hy) * (1 - tr.depth) * 0.9, op = 0.55 + 0.45 * (1 - tr.depth);
        return (
          <g key={i} opacity={op}>
            <rect x={tr.x - tr.w * 0.05} y={base - tr.h * 0.45} width={tr.w * 0.1} height={tr.h * 0.45} fill={t.trunk[1]} />
            {tr.conifer
              ? <path d={`M${tr.x} ${base - tr.h} L${tr.x + tr.w / 2} ${base - tr.h * 0.25} L${tr.x - tr.w / 2} ${base - tr.h * 0.25} Z`} fill={t.conifer[0]} />
              : <ellipse cx={tr.x} cy={base - tr.h * 0.68} rx={tr.w / 2} ry={tr.h * 0.33} fill={tr.pal[1]} />}
            {s.snowCap && <ellipse cx={tr.x} cy={base - tr.h * (tr.conifer ? 0.8 : 0.9)} rx={tr.w * 0.25} ry={tr.h * 0.06} fill="#fff" opacity=".85" />}
          </g>
        );
      })}
      {s.snow && Array.from({ length: 30 }, (_, i) => <circle key={i} cx={rnd() * W} cy={rnd() * H} r={rnd() * 1.2 + 0.5} fill="#fff" opacity=".85" />)}
      {s.leaves && Array.from({ length: 10 }, (_, i) => { const x = rnd() * W, y = rnd() * H; return <ellipse key={i} cx={x} cy={y} rx="3" ry="1.5" transform={`rotate(${Math.round(rnd() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})`} fill={['#e8a23a', '#d9622b', '#b8402f', '#f0c14b'][i % 4]} />; })}
    </svg>
  );
}
