import { useEffect, useRef } from 'react';

/** Glass panel listing every Blue Ridge view; picking one crossfades to it. */
export default function ViewPicker({ open, views, current, onPick, onClose, presets = [], onPreset }) {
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
      {presets.length > 0 && (
        <>
          <p className="views-head">Moods</p>
          <ul>
            {presets.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => { onPreset(p); onClose(); }}>
                  <span className="swatch" style={{ background: `linear-gradient(180deg, ${views[p.scene].sky[0]}, ${views[p.scene].sky[2]} 55%, ${views[p.scene].far} 56%, ${views[p.scene].near})` }} />
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
          <p className="views-head">Views</p>
        </>
      )}
      <ul>
        {views.map((v, i) => (
          <li key={v.name}>
            <button
              type="button"
              aria-current={i === current}
              onClick={() => { onPick(i); onClose(); }}
            >
              <span className="swatch" style={{ background: `linear-gradient(180deg, ${v.sky[0]}, ${v.sky[2]} 55%, ${v.far} 56%, ${v.near})` }} />
              {v.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
