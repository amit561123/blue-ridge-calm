import { MoonIcon, NextIcon, FullscreenIcon, ZoomInIcon, ZoomOutIcon, ViewsIcon, ShareIcon, InfoIcon } from './Icons.jsx';

export default function CornerControls({
  timerLabel, timerOn, timerAria, onTimer,
  canZoomOut, canZoomIn, onZoomOut, onZoomIn,
  onNext, fsEnabled, onFullscreen,
  viewName, viewsOpen, onViews, onShare, onAbout,
}) {
  return (
    <div className="corner ui" role="group" aria-label="Scene controls">
      <button type="button" className={`timer${timerOn ? ' on' : ''}`} aria-label={timerAria} title="Sleep timer" onClick={onTimer}>
        <MoonIcon />
        {timerLabel && <span className="tl">{timerLabel}</span>}
      </button>
      <button type="button" aria-label="Zoom out" title="Zoom out (−)" onClick={onZoomOut} disabled={!canZoomOut}>
        <ZoomOutIcon />
      </button>
      <button type="button" aria-label="Zoom in" title="Zoom in (+)" onClick={onZoomIn} disabled={!canZoomIn}>
        <ZoomInIcon />
      </button>
      <button
        type="button" className="views-btn"
        aria-label={`Views: ${viewName}`} aria-expanded={viewsOpen} aria-haspopup="dialog"
        title="Choose a view (V)" onClick={onViews}
      >
        <ViewsIcon />
      </button>
      <button type="button" aria-label="Next view" title="Next view (N)" onClick={onNext}>
        <NextIcon />
      </button>
      <button type="button" aria-label="Share this view" title="Share (S)" onClick={onShare}>
        <ShareIcon />
      </button>
      <button type="button" aria-label="About Blue Ridge Calm" title="About" onClick={onAbout}>
        <InfoIcon />
      </button>
      {fsEnabled && (
        <button type="button" aria-label="Fullscreen" title="Fullscreen (F)" onClick={onFullscreen}>
          <FullscreenIcon />
        </button>
      )}
    </div>
  );
}
