import { BirdIcon, RainIcon, PauseIcon, PlayIcon } from './Icons.jsx';

export const LAYERS = [
  { key: 'birds', label: 'Birds', shortcut: '1', Icon: BirdIcon },
  { key: 'rain', label: 'Rain', shortcut: '2', Icon: RainIcon },
];

export default function Mixer({ mix, paused, onToggle, onVolume, onMaster, onTogglePause }) {
  return (
    <div className="bar ui" role="group" aria-label="Sound mixer">
      {LAYERS.map(({ key, label, shortcut, Icon }) => (
        <div key={key} className={`grp${mix[key].on ? '' : ' off'}`}>
          <button
            type="button"
            aria-label={`${label} on or off`}
            aria-pressed={mix[key].on}
            title={`${label} (${shortcut})`}
            onClick={() => onToggle(key)}
          >
            <Icon />
          </button>
          <input
            type="range" min="0" max="100"
            aria-label={`${label} volume`}
            value={mix[key].v}
            onChange={(e) => onVolume(key, +e.target.value)}
          />
        </div>
      ))}
      <div className="grp master">
        <button type="button" aria-label={paused ? 'Play' : 'Pause'} title="Play / pause (Space)" onClick={onTogglePause}>
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <input
          type="range" min="0" max="100"
          aria-label="Master volume"
          value={mix.master}
          onChange={(e) => onMaster(+e.target.value)}
        />
      </div>
    </div>
  );
}
