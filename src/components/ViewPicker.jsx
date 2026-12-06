import { useEffect, useRef } from 'react';
import { LiveIcon } from './Icons.jsx';

const swatch = (v) => (v.photo
  ? { background: `${v.near} url("${v.photo.base}/thumbxlarge.png") center / cover` }
  : { background: `linear-gradient(180deg, ${v.sky[0]}, ${v.sky[2]} 55%, ${v.far} 56%, ${v.near})` });

/** Glass panel: Live mode, mood presets and every Blue Ridge view; picking one crossfades to it. */
export default function ViewPicker({ open, views, current, onPick, onClose, presets = [], onPreset, live, onLive }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    ref.current?.querySelector('[aria-current="true"]')?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    const onDown = (e) => { if (!ref.current?.contains(e.target) && !e.target.closest('.views-btn')) onClose(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div ref={ref} className="views ui" role="dialog" aria-label="Choose a view">
      <ul>
        <li>
          <button type="button" aria-pressed={live} className="live-item" onClick={() => { onLive(); onClose(); }}>
            <span className="swatch live-swatch"><LiveIcon /></span>
            <span className="vi-text"><span>Live Blue Ridge</span><small>{live ? 'On · follows real time and weather' : 'Real time and weather'}</small></span>
          </button>
        </li>
      </ul>
      {presets.length > 0 && (
        <>
          <p className="views-head">Moods</p>
          <ul>
            {presets.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => { onPreset(p); onClose(); }}>
                  <span className="swatch" style={swatch(views[p.scene])} />
                  <span className="vi-text"><span>{p.name}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {[['Painted views', false], ['Photographs · National Park Service', true]].map(([title, photo]) => (
        <div key={title}>
          <p className="views-head">{title}</p>
          <ul>
            {views.map((v, i) => (!!v.photo === photo) && (
              <li key={v.name}>
                <button type="button" aria-current={i === current} onClick={() => { onPick(i); onClose(); }}>
                  <span className="swatch" style={swatch(v)} />
                  <span className="vi-text"><span>{v.name}</span><small>{v.place}</small></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
