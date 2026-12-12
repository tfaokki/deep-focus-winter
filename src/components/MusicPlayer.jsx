import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Camera,
  Check,
  Coffee,
  Flame,
  GripVertical,
  Headphones,
  ImagePlus,
  ListMusic,
  Moon,
  Music,
  Pause,
  Pencil,
  Play,
  Plus,
  Repeat,
  Repeat1,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Snowflake,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { formatTrackTime, PLAYLIST_ICONS } from '../utils/musicCatalog';
import { validateAudioFile, validateImageFile } from '../utils/mediaDb';
import AudioVisualizer from './AudioVisualizer';
import AudioWaveform from './AudioWaveform';
import './MusicPlayer.css';

const PLAYLIST_ICON_MAP = {
  ListMusic,
  Music,
  Snowflake,
  Coffee,
  BookOpen,
  Moon,
  Sparkles,
  Headphones,
  Flame
};

function PlaylistVisual({ playlist, coverUrl, size = 'sm' }) {
  const IconComp = PLAYLIST_ICON_MAP[playlist?.icon] || ListMusic;
  return (
    <span className={`playlist-visual playlist-visual--${size}`}>
      {coverUrl ? (
        <img src={coverUrl} alt={playlist?.name || 'Playlist cover'} />
      ) : (
        <IconComp size={size === 'lg' ? 22 : 15} strokeWidth={1.8} />
      )}
    </span>
  );
}

export default function MusicPlayer({
  allTracks,
  playlists,
  activePlaylist,
  playlistTracks,
  playlistCovers,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  shuffle,
  repeatMode,
  onSelectPlaylist,
  onPlayPlaylist,
  onCreatePlaylist,
  onUpdatePlaylist,
  onDeletePlaylist,
  onSavePlaylistCover,
  onRemovePlaylistCover,
  onAddTrackToPlaylist,
  onRemoveTrackFromPlaylist,
  onReorderPlaylistTracks,
  onUploadAudioFiles,
  onDeleteCustomTrack,
  onSaveTrackArtwork,
  onRemoveTrackArtwork,
  onPlayTrack,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onCycleRepeat
}) {
  // New playlist creator state
  const [showNewPlaylist, setShowNewPlaylist] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistIcon, setNewPlaylistIcon] = useState('Music');
  const [newPlaylistCoverFile, setNewPlaylistCoverFile] = useState(null);
  const [newPlaylistCoverPreview, setNewPlaylistCoverPreview] = useState(null);

  // Edit active playlist state
  const [editingPlaylist, setEditingPlaylist] = useState(false);
  const [editPlName, setEditPlName] = useState('');
  const [editPlIcon, setEditPlIcon] = useState('ListMusic');

  // Upload / Artwork error & status state
  const [statusError, setStatusError] = useState(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  // Hidden file input refs
  const audioFileInputRef = useRef(null);
  const trackArtInputRef = useRef(null);
  const trackArtTargetIdRef = useRef(null);
  const playlistCoverInputRef = useRef(null);
  const newPlCoverInputRef = useRef(null);

  // Drag-and-drop track reordering state
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  useEffect(() => {
    setEditingPlaylist(false);
    setEditPlName(activePlaylist?.name || '');
    setEditPlIcon(activePlaylist?.icon || 'ListMusic');
  }, [activePlaylist?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (newPlaylistCoverPreview) {
        URL.revokeObjectURL(newPlaylistCoverPreview);
      }
    };
  }, [newPlaylistCoverPreview]);

  const safeDuration = duration > 0 ? duration : currentTrack?.duration || 0;
  const volPercent = Math.round(volume * 100);
  const activePlaylistCover = activePlaylist
    ? playlistCovers[activePlaylist.id] || null
    : null;

  // Create new playlist (with optional cover image and icon)
  const handleNewPlCoverSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const check = validateImageFile(file, { maxSizeMB: 8 });
    if (!check.valid) {
      setStatusError(check.error);
      return;
    }
    setStatusError(null);
    if (newPlaylistCoverPreview) URL.revokeObjectURL(newPlaylistCoverPreview);
    setNewPlaylistCoverFile(file);
    setNewPlaylistCoverPreview(URL.createObjectURL(file));
  };

  const handleCreatePlaylistSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newPlaylistName.trim();
    if (!trimmed) return;
    setStatusError(null);
    try {
      await onCreatePlaylist({
        name: trimmed,
        icon: newPlaylistIcon,
        coverFile: newPlaylistCoverFile
      });
      setNewPlaylistName('');
      setNewPlaylistIcon('Music');
      if (newPlaylistCoverPreview) URL.revokeObjectURL(newPlaylistCoverPreview);
      setNewPlaylistCoverFile(null);
      setNewPlaylistCoverPreview(null);
      setShowNewPlaylist(false);
    } catch {
      setStatusError('Could not create playlist.');
    }
  };

  const handleStartEditPlaylist = () => {
    if (!activePlaylist) return;
    setEditPlName(activePlaylist.name);
    setEditPlIcon(activePlaylist.icon || 'ListMusic');
    setEditingPlaylist(true);
  };

  const handleSaveEditPlaylist = (e) => {
    e.preventDefault();
    if (!activePlaylist) return;
    const trimmed = editPlName.trim();
    if (!trimmed) return;
    onUpdatePlaylist(activePlaylist.id, {
      name: trimmed,
      icon: editPlIcon
    });
    setEditingPlaylist(false);
  };

  const handlePlaylistCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activePlaylist) return;
    const check = validateImageFile(file, { maxSizeMB: 8 });
    if (!check.valid) {
      setStatusError(check.error);
      return;
    }
    setStatusError(null);
    try {
      await onSavePlaylistCover(activePlaylist.id, file);
    } catch {
      setStatusError('Could not save playlist cover image.');
    }
  };

  const triggerTrackArtworkUpload = (trackId) => {
    trackArtTargetIdRef.current = trackId;
    trackArtInputRef.current?.click();
  };

  const handleTrackArtworkChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const targetTrackId = trackArtTargetIdRef.current;
    if (!file || !targetTrackId) return;

    const check = validateImageFile(file, { maxSizeMB: 8 });
    if (!check.valid) {
      setStatusError(check.error);
      return;
    }

    setStatusError(null);
    try {
      await onSaveTrackArtwork(targetTrackId, file);
    } catch {
      setStatusError('Could not save track artwork to IndexedDB.');
    }
  };

  const handleAudioUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    const validFiles = [];
    for (const file of files) {
      const check = validateAudioFile(file, { maxSizeMB: 30 });
      if (!check.valid) {
        setStatusError(check.error);
        return;
      }
      validFiles.push(file);
    }

    setStatusError(null);
    setUploadingAudio(true);
    try {
      await onUploadAudioFiles(validFiles, activePlaylist.id);
    } catch {
      setStatusError('Could not save uploaded audio file locally.');
    } finally {
      setUploadingAudio(false);
    }
  };

  // Drag-and-drop handlers for track reordering
  const handleTrackDrop = (targetIdx) => {
    if (dragIndex !== null && dragIndex !== targetIdx && activePlaylist) {
      onReorderPlaylistTracks(activePlaylist.id, dragIndex, targetIdx);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const addableLibraryTracks = allTracks.filter(
    (t) => !activePlaylist.trackIds.includes(t.id)
  );

  return (
    <div className="music-page page-enter">
      {/* Shared hidden file inputs */}
      <input
        ref={audioFileInputRef}
        type="file"
        accept=".mp3,.wav,.ogg,.m4a,.aac,.flac,audio/*"
        multiple
        className="sr-only"
        onChange={handleAudioUpload}
        aria-label="Upload local audio files"
      />
      <input
        ref={trackArtInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handleTrackArtworkChange}
        aria-label="Upload track artwork image"
      />
      <input
        ref={playlistCoverInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handlePlaylistCoverUpload}
        aria-label="Upload playlist cover image"
      />

      <header className="music-page__header">
        <div>
          <span className="section-kicker">WINTER SOUNDTRACK</span>
          <h1 className="music-page__title font-display">Music</h1>
          <p className="music-page__subtitle">
            Cozy winter study instrumentals, custom playlists, track artwork, and live audio spectrum visualization.
          </p>
        </div>

        <div className="music-page__header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => audioFileInputRef.current?.click()}
            disabled={uploadingAudio}
          >
            <Upload size={15} />
            <span>{uploadingAudio ? 'Importing...' : 'Add Local Music'}</span>
          </button>
        </div>
      </header>

      {statusError && (
        <div className="music-error card-surface" role="alert">
          <span>{statusError}</span>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setStatusError(null)}
            aria-label="Dismiss error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Now Playing Hero Card */}
      <section className="music-hero card-surface" aria-label="Now playing">
        <div className="music-hero__art-col">
          <div className="music-hero__artwork-wrap">
            {currentTrack?.artwork ? (
              <img
                src={currentTrack.artwork}
                alt={currentTrack.title}
                className="music-hero__artwork"
              />
            ) : (
              <div className="music-hero__artwork music-hero__artwork--empty">
                <Music size={34} />
              </div>
            )}
            {isPlaying && (
              <div className="music-hero__playing-badge font-mono">PLAYING</div>
            )}
          </div>

          {currentTrack && (
            <div className="music-hero__art-actions">
              <button
                type="button"
                className="btn btn-secondary music-hero__art-btn"
                onClick={() => triggerTrackArtworkUpload(currentTrack.id)}
                title="Upload or replace artwork for this track"
              >
                <Camera size={12} />
                <span>{currentTrack.hasCustomArtwork ? 'Replace Art' : 'Set Artwork'}</span>
              </button>
              {currentTrack.hasCustomArtwork && (
                <button
                  type="button"
                  className="btn btn-ghost btn-icon music-hero__art-remove"
                  onClick={() => onRemoveTrackArtwork(currentTrack.id)}
                  title="Remove custom track artwork"
                  aria-label="Remove custom track artwork"
                >
                  <RotateCcw size={12} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="music-hero__body">
          <div className="music-hero__meta">
            <span className="music-hero__playlist-tag">
              <ListMusic size={12} />
              {activePlaylist?.name || 'Playlist'}
            </span>
            <h2 className="music-hero__title font-display">
              {currentTrack ? currentTrack.title : 'No track selected'}
            </h2>
            <p className="music-hero__artist">
              {currentTrack
                ? `${currentTrack.artist}${currentTrack.album ? ` · ${currentTrack.album}` : ''}`
                : 'Select a track or upload your own audio files'}
            </p>
          </div>

          {/* Live CAVA-Style Frequency Visualizer */}
          <div className="music-hero__visualizer">
            <div className="music-hero__vis-label font-mono">
              <span>LIVE SPECTRUM</span>
              <span>{isPlaying ? 'ACTIVE · WEB AUDIO' : 'IDLE'}</span>
            </div>
            <AudioVisualizer isPlaying={isPlaying} variant="hero" />
          </div>

          {/* Fluid Pixel / Samsung-Style Animated Seek Waveform */}
          <div className="music-hero__progress">
            <span className="music-hero__time font-mono">
              {formatTrackTime(currentTime)}
            </span>
            <AudioWaveform
              currentTime={currentTime}
              duration={safeDuration}
              isPlaying={isPlaying}
              disabled={!currentTrack}
              onSeek={onSeek}
            />
            <span className="music-hero__time font-mono">
              {formatTrackTime(safeDuration)}
            </span>
          </div>

          {/* Playback Controls + Volume */}
          <div className="music-hero__controls-row">
            <div className="music-hero__transport">
              <button
                type="button"
                className={`btn btn-ghost btn-icon music-ctrl-btn ${
                  shuffle ? 'is-active' : ''
                }`}
                onClick={onToggleShuffle}
                title={shuffle ? 'Shuffle on' : 'Shuffle off'}
                aria-label="Toggle shuffle"
                aria-pressed={shuffle}
              >
                <Shuffle size={15} />
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-icon music-ctrl-btn"
                onClick={onPrev}
                title="Previous track"
                aria-label="Previous track"
                disabled={playlistTracks.length === 0}
              >
                <SkipBack size={15} />
              </button>

              <button
                type="button"
                className="btn btn-primary music-play-main"
                onClick={onTogglePlay}
                disabled={!currentTrack && playlistTracks.length === 0}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-icon music-ctrl-btn"
                onClick={onNext}
                title="Next track"
                aria-label="Next track"
                disabled={playlistTracks.length === 0}
              >
                <SkipForward size={15} />
              </button>

              <button
                type="button"
                className={`btn btn-ghost btn-icon music-ctrl-btn ${
                  repeatMode !== 'off' ? 'is-active' : ''
                }`}
                onClick={onCycleRepeat}
                title={`Repeat: ${repeatMode}`}
                aria-label={`Cycle repeat mode (currently ${repeatMode})`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 size={15} />
                ) : (
                  <Repeat size={15} />
                )}
              </button>
            </div>

            <div className="music-hero__volume">
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => onVolumeChange(volume > 0 ? 0 : 0.72)}
                aria-label={volume === 0 ? 'Unmute music' : 'Mute music'}
              >
                {volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={volPercent}
                onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                className="music-volume-slider"
                aria-label="Music player volume"
              />
              <span className="music-hero__vol-val font-mono">{volPercent}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Playlists + Tracks Split Grid */}
      <div className="music-grid">
        {/* Playlists Column */}
        <aside className="music-playlists card-surface" aria-label="Playlists">
          <div className="music-playlists__header">
            <h3 className="music-playlists__title font-display">Playlists</h3>
            <button
              type="button"
              className="btn btn-secondary music-playlists__new-btn"
              onClick={() => setShowNewPlaylist((prev) => !prev)}
            >
              <Plus size={14} />
              <span>New</span>
            </button>
          </div>

          {showNewPlaylist && (
            <form
              className="music-playlists__form"
              onSubmit={handleCreatePlaylistSubmit}
            >
              <input
                type="text"
                className="input-field"
                placeholder="Playlist name..."
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                maxLength={48}
                autoFocus
                aria-label="New playlist name"
              />

              {/* Icon Picker */}
              <div className="playlist-icon-picker" role="group" aria-label="Choose playlist icon">
                {PLAYLIST_ICONS.map((item) => {
                  const Icon = PLAYLIST_ICON_MAP[item.id] || Music;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`playlist-icon-opt ${
                        newPlaylistIcon === item.id ? 'is-selected' : ''
                      }`}
                      onClick={() => setNewPlaylistIcon(item.id)}
                      title={item.label}
                      aria-label={item.label}
                    >
                      <Icon size={13} />
                    </button>
                  );
                })}
              </div>

              {/* Optional initial cover image */}
              <div className="playlist-new-cover-row">
                <input
                  ref={newPlCoverInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handleNewPlCoverSelect}
                  aria-label="Upload new playlist cover"
                />
                <button
                  type="button"
                  className="btn btn-secondary playlist-cover-upload-btn"
                  onClick={() => newPlCoverInputRef.current?.click()}
                >
                  <ImagePlus size={13} />
                  <span>{newPlaylistCoverFile ? 'Change Cover' : 'Add Cover Image'}</span>
                </button>
                {newPlaylistCoverPreview && (
                  <img
                    src={newPlaylistCoverPreview}
                    alt="Cover preview"
                    className="playlist-new-cover-thumb"
                  />
                )}
              </div>

              <div className="music-playlists__form-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowNewPlaylist(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!newPlaylistName.trim()}
                >
                  Create
                </button>
              </div>
            </form>
          )}

          <ul className="music-playlists__list">
            {playlists.map((pl) => {
              const isSelected = pl.id === activePlaylist?.id;
              const coverUrl = playlistCovers[pl.id] || null;
              return (
                <li key={pl.id} className="music-playlists__row">
                  <button
                    type="button"
                    className={`music-playlist-item ${isSelected ? 'is-active' : ''}`}
                    onClick={() => onSelectPlaylist(pl.id)}
                  >
                    <span className="music-playlist-item__left">
                      <PlaylistVisual playlist={pl} coverUrl={coverUrl} size="sm" />
                      <span className="music-playlist-item__name">{pl.name}</span>
                    </span>
                    <span className="music-playlist-item__count font-mono">
                      {pl.trackIds.length}
                    </span>
                  </button>

                  {pl.trackIds.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon music-playlist-play"
                      onClick={() => onPlayPlaylist(pl.id)}
                      title={`Play "${pl.name}"`}
                      aria-label={`Play playlist "${pl.name}"`}
                    >
                      <Play size={12} />
                    </button>
                  )}

                  {!pl.builtin && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon music-playlist-del"
                      onClick={() => onDeletePlaylist(pl.id)}
                      title={`Delete playlist "${pl.name}"`}
                      aria-label={`Delete playlist "${pl.name}"`}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Active Playlist Management & Tracklist */}
        <section className="music-tracks card-surface" aria-label="Playlist tracks">
          {/* Active Playlist Banner & Editor */}
          <div className="playlist-banner">
            <div className="playlist-banner__left">
              <div className="playlist-banner__cover-wrap">
                <PlaylistVisual
                  playlist={activePlaylist}
                  coverUrl={activePlaylistCover}
                  size="lg"
                />
              </div>

              {editingPlaylist ? (
                <form
                  className="playlist-edit-form"
                  onSubmit={handleSaveEditPlaylist}
                >
                  <div className="playlist-edit-form__row">
                    <input
                      type="text"
                      className="input-field"
                      value={editPlName}
                      onChange={(e) => setEditPlName(e.target.value)}
                      maxLength={48}
                      autoFocus
                      aria-label="Edit playlist name"
                    />
                    <button
                      type="submit"
                      className="btn btn-primary playlist-edit-save"
                      disabled={!editPlName.trim()}
                    >
                      <Check size={14} />
                      <span>Save</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      onClick={() => setEditingPlaylist(false)}
                      aria-label="Cancel playlist edit"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  <div className="playlist-icon-picker" role="group" aria-label="Change playlist icon">
                    {PLAYLIST_ICONS.map((item) => {
                      const Icon = PLAYLIST_ICON_MAP[item.id] || Music;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`playlist-icon-opt ${
                            editPlIcon === item.id ? 'is-selected' : ''
                          }`}
                          onClick={() => setEditPlIcon(item.id)}
                          title={item.label}
                          aria-label={item.label}
                        >
                          <Icon size={13} />
                        </button>
                      );
                    })}
                  </div>
                </form>
              ) : (
                <div className="playlist-banner__meta">
                  <h3 className="music-tracks__title font-display">
                    {activePlaylist?.name || 'Tracks'}
                  </h3>
                  <span className="music-tracks__count font-mono">
                    {playlistTracks.length}{' '}
                    {playlistTracks.length === 1 ? 'track' : 'tracks'}
                  </span>
                </div>
              )}
            </div>

            {!editingPlaylist && activePlaylist && (
              <div className="playlist-banner__actions">
                {playlistTracks.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-primary playlist-banner__btn"
                    onClick={() => onPlayPlaylist(activePlaylist.id)}
                  >
                    <Play size={13} />
                    <span>Play Playlist</span>
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-secondary playlist-banner__btn"
                  onClick={() => playlistCoverInputRef.current?.click()}
                  title="Upload or replace playlist cover"
                >
                  <ImagePlus size={13} />
                  <span>{activePlaylistCover ? 'Change Cover' : 'Cover'}</span>
                </button>

                {activePlaylistCover && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon"
                    onClick={() => onRemovePlaylistCover(activePlaylist.id)}
                    title="Remove playlist cover"
                    aria-label="Remove playlist cover"
                  >
                    <RotateCcw size={13} />
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-secondary btn-icon"
                  onClick={handleStartEditPlaylist}
                  title="Edit playlist name & icon"
                  aria-label="Edit playlist name and icon"
                >
                  <Pencil size={13} />
                </button>
              </div>
            )}
          </div>

          {playlistTracks.length === 0 ? (
            <div className="music-tracks__empty">
              <Music size={22} strokeWidth={1.5} />
              <p>This playlist has no tracks yet.</p>
              <span>Upload local audio files or add tracks from your library below.</span>
            </div>
          ) : (
            <ul className="music-track-list">
              {playlistTracks.map((track, index) => {
                const isCurrent = currentTrack?.id === track.id;
                const isRowPlaying = isCurrent && isPlaying;
                const isDragOver = dragOverIndex === index && dragIndex !== index;

                return (
                  <li
                    key={track.id}
                    draggable
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIndex(index);
                    }}
                    onDragLeave={() => {
                      if (dragOverIndex === index) setDragOverIndex(null);
                    }}
                    onDrop={() => handleTrackDrop(index)}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={`music-track-row ${isCurrent ? 'is-current' : ''} ${
                      isDragOver ? 'is-drag-over' : ''
                    }`}
                  >
                    <span
                      className="music-track-row__grip"
                      title="Drag to reorder"
                      aria-hidden="true"
                    >
                      <GripVertical size={13} />
                    </span>

                    <button
                      type="button"
                      className="music-track-row__main"
                      onClick={() => onPlayTrack(track.id)}
                    >
                      <span className="music-track-row__index font-mono">
                        {isRowPlaying ? (
                          <AudioVisualizer isPlaying={true} variant="pill" barCount={4} />
                        ) : (
                          String(index + 1).padStart(2, '0')
                        )}
                      </span>
                      <img
                        src={track.artwork}
                        alt=""
                        className="music-track-row__art"
                      />
                      <span className="music-track-row__info">
                        <span className="music-track-row__title">
                          {track.title}
                        </span>
                        <span className="music-track-row__artist">
                          {track.artist}
                          {!track.builtin && ' · Local file'}
                        </span>
                      </span>
                    </button>

                    <div className="music-track-row__right">
                      <span className="music-track-row__dur font-mono">
                        {formatTrackTime(
                          isCurrent && duration > 0 ? duration : track.duration
                        )}
                      </span>

                      {/* Track artwork upload / reset */}
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon music-track-row__tool"
                        onClick={() => triggerTrackArtworkUpload(track.id)}
                        title={`Upload custom artwork for "${track.title}"`}
                        aria-label={`Upload custom artwork for "${track.title}"`}
                      >
                        <ImagePlus size={13} />
                      </button>

                      {track.hasCustomArtwork && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon music-track-row__tool"
                          onClick={() => onRemoveTrackArtwork(track.id)}
                          title={`Remove custom artwork for "${track.title}"`}
                          aria-label={`Remove custom artwork for "${track.title}"`}
                        >
                          <RotateCcw size={12} />
                        </button>
                      )}

                      {/* Reorder up / down */}
                      {playlistTracks.length > 1 && (
                        <>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon music-track-row__tool"
                            onClick={() =>
                              onReorderPlaylistTracks(
                                activePlaylist.id,
                                index,
                                index - 1
                              )
                            }
                            disabled={index === 0}
                            title="Move track up"
                            aria-label={`Move "${track.title}" up`}
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-icon music-track-row__tool"
                            onClick={() =>
                              onReorderPlaylistTracks(
                                activePlaylist.id,
                                index,
                                index + 1
                              )
                            }
                            disabled={index === playlistTracks.length - 1}
                            title="Move track down"
                            aria-label={`Move "${track.title}" down`}
                          >
                            <ArrowDown size={12} />
                          </button>
                        </>
                      )}

                      {(!activePlaylist.builtin || !track.builtin) && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-icon music-track-row__del"
                          onClick={() =>
                            !track.builtin && activePlaylist.builtin
                              ? onDeleteCustomTrack(track.id)
                              : onRemoveTrackFromPlaylist(activePlaylist.id, track.id)
                          }
                          title={
                            !track.builtin && activePlaylist.builtin
                              ? 'Delete uploaded track'
                              : 'Remove from playlist'
                          }
                          aria-label={`Remove "${track.title}"`}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Add existing library tracks to active playlist */}
          {addableLibraryTracks.length > 0 && (
            <div className="music-add-library">
              <div className="section-kicker">ADD FROM LIBRARY</div>
              <div className="music-add-library__chips">
                {addableLibraryTracks.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    className="music-add-chip"
                    onClick={() =>
                      onAddTrackToPlaylist(activePlaylist.id, track.id)
                    }
                  >
                    <Plus size={12} />
                    <span>{track.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
