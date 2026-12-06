export default function StartOverlay({ hidden, onBegin }) {
  return (
    <div
      className={`start${hidden ? ' gone' : ''}`}
      role="button"
      tabIndex={hidden ? -1 : 0}
      aria-label="Begin: start the scene and sounds"
      aria-hidden={hidden}
      onClick={onBegin}
    >
      <h1>Blue Ridge Calm</h1>
      <p className="tagline">Blue Ridge Mountain views with the birds that sing there</p>
      <p>Tap to begin</p>
      <small>Best with headphones</small>
    </div>
  );
}
