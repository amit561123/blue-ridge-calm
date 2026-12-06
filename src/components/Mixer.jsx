import { BirdIcon, RainIcon, CreekIcon, WindIcon, InsectIcon, ThunderIcon, FireIcon, SoundsIcon, PauseIcon, PlayIcon } from './Icons.jsx';

/** Every sound layer, in keyboard order (1–7). Birds and rain sit in the bar; the rest open from "Sounds". */
export const LAYERS = [
  { key: 'birds', label: 'Birds', Icon: BirdIcon },
  { key: 'rain', label: 'Rain', Icon: RainIcon },
  { key: 'creek', label: 'Creek', Icon: CreekIcon },
  { key: 'wind', label: 'Wind', Icon: WindIcon },
  { key: 'insects', label: 'Night insects', Icon: InsectIcon },
  { key: 'thunder', label: 'Distant thunder', Icon: ThunderIcon },
  { key: 'fire', label: 'Campfire', Icon: FireIcon },
].map((l, i) => ({ ...l, shortcut: String(i + 1) }));

function Layer({ layer, state, onToggle, onVolume }) {
  const { key, label, shortcut, Icon } = layer;
  return (
    <div className={`grp${state.on ? '' : ' off'}`}>
      <button type="button" aria-label={`${label} on or off`} aria-pressed={state.on} title={`${label} (${shortcut})`} onClick={() => onToggle(key)}>
        <Icon />
      </button>
      <input type="range" min="0" max="100" aria-label={`${label} volume`} value={state.v} onChange={(e) => onVolume(key, +e.target.value)} />
    </div>
  );
}

export default function Mixer({ mix, paused, compact, onToggle, onVolume, onMaster, onTogglePause, soundsOpen, onSounds }) {
  const extraOn = LAYERS.slice(2).filter((l) => mix[l.key]?.on).length;
  return (
    <div className="bar ui" role="group" aria-label="Sound mixer">
      {LAYERS.slice(0, 2).map((l) => <Layer key={l.key} layer={l} state={mix[l.key]} onToggle={onToggle} onVolume={onVolume} />)}
      {!compact && (
        <div className="grp">
          <button type="button" className="sounds-btn" aria-label="More sounds" aria-expanded={soundsOpen} title="More sounds" onClick={onSounds}>
            <SoundsIcon />
          </button>
          <span className="grp-note">{extraOn ? `${extraOn} on` : 'More'}</span>
        </div>
      )}
      <div className="grp master">
        <button type="button" aria-label={paused ? 'Play' : 'Pause'} title="Play / pause (Space)" onClick={onTogglePause}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <input type="range" min="0" max="100" aria-label="Master volume" value={mix.master} onChange={(e) => onMaster(+e.target.value)} />
      </div>
    </div>
  );
}

/** Panel with every layer, opened from the "Sounds" button. */
export function SoundPanel({ open, mix, onToggle, onVolume, onClose }) {
  if (!open) return null;
  return (
    <div className="sound-panel ui" role="dialog" aria-label="Sounds">
      <div className="panel-head">
        <span>Sounds</span>
        <button type="button" className="text-btn" onClick={onClose}>Done</button>
      </div>
      <ul>
        {LAYERS.map(({ key, label, shortcut, Icon }) => (
          <li key={key} className={mix[key].on ? '' : 'off'}>
            <button type="button" aria-label={`${label} on or off`} aria-pressed={mix[key].on} title={`${label} (${shortcut})`} onClick={() => onToggle(key)}>
              <Icon />
            </button>
            <span className="layer-name">{label}</span>
            <input type="range" min="0" max="100" aria-label={`${label} volume`} value={mix[key].v} onChange={(e) => onVolume(key, +e.target.value)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
