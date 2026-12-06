import { useEffect, useRef } from 'react';
import {
  MoonIcon, NextIcon, ViewsIcon, ShareIcon, MoreIcon, LiveIcon, FocusIcon, SleepIcon, CleanIcon,
  ZoomInIcon, ZoomOutIcon, FullscreenIcon, InstallIcon, InfoIcon,
} from './Icons.jsx';

export default function CornerControls({
  timerLabel, timerOn, timerAria, onTimer,
  viewName, viewsOpen, onViews, onNext, onShare,
  moreOpen, onMore, menu,
}) {
  return (
    <>
      <div className="corner ui" role="group" aria-label="Scene controls">
        <button type="button" className={`timer${timerOn ? ' on' : ''}`} aria-label={timerAria} title="Sleep timer" onClick={onTimer}>
          <MoonIcon />
          {timerLabel && <span className="tl">{timerLabel}</span>}
        </button>
        <button type="button" className="views-btn" aria-label={`Views: ${viewName}`} aria-expanded={viewsOpen} aria-haspopup="dialog" title="Choose a view (V)" onClick={onViews}>
          <ViewsIcon />
        </button>
        <button type="button" aria-label="Next view" title="Next view (N)" onClick={onNext}><NextIcon /></button>
        <button type="button" aria-label="Share this view" title="Share (S)" onClick={onShare}><ShareIcon /></button>
        <button type="button" className="more-btn" aria-label="More options" aria-expanded={moreOpen} aria-haspopup="menu" title="More" onClick={onMore}><MoreIcon /></button>
      </div>
      <MoreMenu open={moreOpen} {...menu} />
    </>
  );
}

function MoreMenu({ open, onClose, live, onLive, focus, onFocus, onSleep, onClean, canZoomOut, canZoomIn, onZoomOut, onZoomIn, fsEnabled, onFullscreen, canInstall, onInstall, onAbout }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    ref.current?.querySelector('button')?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    const onDown = (e) => { if (!ref.current?.contains(e.target) && !e.target.closest('.more-btn')) onClose(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [open, onClose]);
  if (!open) return null;
  const item = (Icon, label, onClick, opts = {}) => (
    <li>
      <button type="button" role={opts.check != null ? 'menuitemcheckbox' : 'menuitem'} aria-checked={opts.check ?? undefined} disabled={opts.disabled}
        onClick={() => { onClick(); if (!opts.keepOpen) onClose(); }}>
        <Icon />
        <span className="mi-text"><span>{label}</span>{opts.hint && <small>{opts.hint}</small>}</span>
        {opts.check && <span className="check">On</span>}
      </button>
    </li>
  );
  return (
    <div ref={ref} className="more-menu ui" role="menu" aria-label="More options">
      <ul>
        {item(LiveIcon, 'Live Blue Ridge', onLive, { check: live, hint: 'real time and weather' })}
        {item(FocusIcon, 'Focus timer', onFocus, { check: !!focus, hint: '25 min focus, 5 min break' })}
        {item(SleepIcon, 'Sleep mode', onSleep, { hint: 'dark screen, sound keeps going' })}
        {item(CleanIcon, 'Clean mode', onClean, { hint: 'no controls, for TVs and streams' })}
      </ul>
      <ul>
        {item(ZoomOutIcon, 'Zoom out', onZoomOut, { disabled: !canZoomOut, keepOpen: true })}
        {item(ZoomInIcon, 'Zoom in', onZoomIn, { disabled: !canZoomIn, keepOpen: true })}
        {fsEnabled && item(FullscreenIcon, 'Fullscreen', onFullscreen)}
        {canInstall && item(InstallIcon, 'Install app', onInstall)}
        {item(InfoIcon, 'About', onAbout)}
      </ul>
    </div>
  );
}
