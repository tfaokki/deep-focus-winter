import {
  CloudRain,
  CloudSnow,
  Coffee,
  Flame,
  Pause,
  Play,
  Trees,
  Volume2,
  VolumeX,
  Wind
} from 'lucide-react';
import { AMBIENT_SOUNDS } from '../utils/audioEngine';
import './AmbientPlayer.css';

const ICON_MAP = {
  CloudRain,
  Flame,
  Wind,
  Coffee,
  Trees,
  CloudSnow
};

export default function AmbientPlayer({
  selectedSoundId,
  isPlaying,
  volume,
  onSelectSound,
  onTogglePlay,
  onVolumeChange
}) {
  const activeSound =
    AMBIENT_SOUNDS.find((s) => s.id === selectedSoundId) || AMBIENT_SOUNDS[0];
  const volumePercent = Math.round(volume * 100);

  return (
    <section className="ambient-player card-surface" aria-label="Ambient sound player">
      <div className="ambient-player__header">
        <div>
          <span className="section-kicker">SOUND ATMOSPHERE</span>
          <h2 className="ambient-player__title font-serif">Ambient Audio</h2>
        </div>

        <button
          type="button"
          className={`btn ${isPlaying ? 'btn-primary' : 'btn-secondary'} ambient-player__play-btn`}
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause ambient sound' : 'Play ambient sound'}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>
      </div>

      {/* Active status strip */}
      <div className={`ambient-player__now ${isPlaying ? 'is-playing' : ''}`}>
        <div className="ambient-player__now-left">
          <div className="ambient-player__bars" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="ambient-player__now-text">
            <span className="ambient-player__now-name">{activeSound.label}</span>
            <span className="ambient-player__now-sub">
              {isPlaying ? activeSound.subtitle : 'Paused · select any atmosphere'}
            </span>
          </div>
        </div>
        <span className="ambient-player__state-pill font-mono">
          {isPlaying ? 'ACTIVE' : 'IDLE'}
        </span>
      </div>

      {/* Sound selection grid */}
      <div className="ambient-player__grid" role="group" aria-label="Ambient sound categories">
        {AMBIENT_SOUNDS.map((sound) => {
          const Icon = ICON_MAP[sound.icon] || CloudRain;
          const isSelected = sound.id === selectedSoundId;
          const isSoundActive = isSelected && isPlaying;

          return (
            <button
              key={sound.id}
              type="button"
              className={`ambient-tile ${isSelected ? 'is-selected' : ''} ${
                isSoundActive ? 'is-playing' : ''
              }`}
              onClick={() => onSelectSound(sound.id)}
              aria-pressed={isSoundActive}
            >
              <Icon size={15} strokeWidth={1.75} className="ambient-tile__icon" />
              <span className="ambient-tile__label">{sound.label}</span>
            </button>
          );
        })}
      </div>

      {/* Volume control */}
      <div className="ambient-player__volume">
        <button
          type="button"
          className="btn btn-ghost btn-icon ambient-player__mute-btn"
          onClick={() => onVolumeChange(volume > 0 ? 0 : 0.45)}
          aria-label={volume === 0 ? 'Unmute ambient sound' : 'Mute ambient sound'}
        >
          {volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        <input
          type="range"
          min={0}
          max={100}
          value={volumePercent}
          onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
          className="ambient-player__slider"
          aria-label="Ambient sound volume"
        />

        <span className="ambient-player__vol-value font-mono">{volumePercent}%</span>
      </div>

      <p className="ambient-player__footnote">
        Synthesized ambience generated locally via Web Audio API.
      </p>
    </section>
  );
}
