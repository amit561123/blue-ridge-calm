export default function StartOverlay({ hidden, onBegin, compact }) {
  return (
    <div
      className={`start${hidden ? ' gone' : ''}${compact ? ' compact' : ''}`}
      role="button"
      tabIndex={hidden ? -1 : 0}
      aria-label="Begin: start the scene and sounds"
      aria-hidden={hidden}
      onClick={onBegin}
    >
      <h1>Blue Ridge Calm</h1>
      {!compact && <p className="tagline">Blue Ridge Mountain views with the birds that sing there</p>}
      <p>Tap to begin</p>
      {!compact && <small>Best with headphones</small>}
    </div>
  );
}
