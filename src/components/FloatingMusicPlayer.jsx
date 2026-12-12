import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX
} from 'lucide-react';
import { formatTrackTime } from '../utils/musicCatalog';
import AudioVisualizer from './AudioVisualizer';
import AudioWaveform from './AudioWaveform';
import './FloatingMusicPlayer.css';

export default function FloatingMusicPlayer({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  shuffle,
  repeatMode,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onCycleRepeat,
  onOpenMusicPage
}) {
  const [expanded, setExpanded] = useState(false);

  const safeDuration = duration > 0 ? duration : currentTrack?.duration || 0;

  return (
    <div
      className={`floating-player ${expanded ? 'is-expanded' : ''}`}
      role="region"
      aria-label="Global music player"
      data-testid="floating-music-player"
    >
      {/* Expanded Mini-Player with Live CAVA Spectrum & Fluid Animated Waveform */}
      {expanded && (
        <div className="floating-player__panel card-surface">
          <div className="floating-player__panel-head">
            <span className="section-kicker">NOW PLAYING</span>
            <div className="floating-player__head-actions">
              <button
                type="button"
                className="btn btn-ghost btn-icon floating-player__small-btn"
                onClick={() => {
                  onOpenMusicPage();
                  setExpanded(false);
                }}
                title="Open full Music page"
                aria-label="Open Music page"
              >
                <ExternalLink size={13} />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon floating-player__small-btn"
                onClick={() => setExpanded(false)}
                title="Minimize player (playback continues)"
                aria-label="Minimize music player"
              >
                <ChevronDown size={15} />
              </button>
            </div>
          </div>

          <div className="floating-player__track">
            {currentTrack?.artwork ? (
              <img
                src={currentTrack.artwork}
                alt={currentTrack.title}
                className="floating-player__art"
              />
            ) : (
              <div className="floating-player__art floating-player__art--empty">
                <Music size={22} />
              </div>
            )}

            <div className="floating-player__info">
              <div className="floating-player__title">
                {currentTrack?.title || 'No track loaded'}
              </div>
              <div className="floating-player__artist">
                {currentTrack?.artist || 'For Focus Notes'}
              </div>
            </div>
          </div>

          {/* Live compact CAVA-style frequency visualizer */}
          <AudioVisualizer isPlaying={isPlaying} variant="mini" />

          {/* Fluid Pixel / Samsung-style animated waveform seek bar */}
          <div className="floating-player__progress">
            <AudioWaveform
              currentTime={currentTime}
              duration={safeDuration}
              isPlaying={isPlaying}
              disabled={!currentTrack}
              onSeek={onSeek}
              compact
            />
            <div className="floating-player__times font-mono">
              <span>{formatTrackTime(currentTime)}</span>
              <span>{formatTrackTime(safeDuration)}</span>
            </div>
          </div>

          <div className="floating-player__controls">
            <button
              type="button"
              className={`btn btn-ghost btn-icon floating-player__small-btn ${
                shuffle ? 'is-active' : ''
              }`}
              onClick={onToggleShuffle}
              aria-label="Toggle shuffle"
              title="Shuffle"
            >
              <Shuffle size={13} />
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-icon floating-player__small-btn"
              onClick={onPrev}
              aria-label="Previous track"
              title="Previous"
            >
              <SkipBack size={14} />
            </button>

            <button
              type="button"
              className="btn btn-primary floating-player__play-btn"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-icon floating-player__small-btn"
              onClick={onNext}
              aria-label="Next track"
              title="Next"
            >
              <SkipForward size={14} />
            </button>

            <button
              type="button"
              className={`btn btn-ghost btn-icon floating-player__small-btn ${
                repeatMode !== 'off' ? 'is-active' : ''
              }`}
              onClick={onCycleRepeat}
              aria-label="Cycle repeat mode"
              title={`Repeat: ${repeatMode}`}
            >
              {repeatMode === 'one' ? <Repeat1 size={13} /> : <Repeat size={13} />}
            </button>
          </div>

          <div className="floating-player__volume">
            <button
              type="button"
              className="btn btn-ghost btn-icon floating-player__small-btn"
              onClick={() => onVolumeChange(volume > 0 ? 0 : 0.72)}
              aria-label={volume === 0 ? 'Unmute' : 'Mute'}
            >
              {volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
              className="music-volume-slider"
              aria-label="Mini player volume"
            />
          </div>
        </div>
      )}

      {/* Compact Always-Accessible Floating Pill */}
      {!expanded && (
        <div className={`floating-pill card-surface ${isPlaying ? 'is-playing' : ''}`}>
          <button
            type="button"
            className="floating-pill__expand"
            onClick={() => setExpanded(true)}
            aria-label="Expand music mini-player"
          >
            {currentTrack?.artwork ? (
              <img
                src={currentTrack.artwork}
                alt=""
                className="floating-pill__art"
              />
            ) : (
              <span className="floating-pill__art floating-pill__art--empty">
                <Music size={14} />
              </span>
            )}

            <span className="floating-pill__text">
              <span className="floating-pill__title">
                {currentTrack?.title || 'Music'}
              </span>
              <span className="floating-pill__sub">
                {isPlaying ? 'Playing · click to expand' : 'Paused · click to expand'}
              </span>
            </span>

            {isPlaying ? (
              <AudioVisualizer isPlaying={true} variant="pill" barCount={5} />
            ) : (
              <ChevronUp size={14} className="floating-pill__chevron" />
            )}
          </button>

          <button
            type="button"
            className="btn btn-primary floating-pill__play"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
          </button>
        </div>
      )}
    </div>
  );
}
