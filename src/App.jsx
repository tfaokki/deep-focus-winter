import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import FocusTimer from './components/FocusTimer';
import TaskManager from './components/TaskManager';
import DailyProgress from './components/DailyProgress';
import AmbientPlayer from './components/AmbientPlayer';
import Statistics from './components/Statistics';
import Activity from './components/Activity';
import Notebook from './components/Notebook';
import MusicPlayer from './components/MusicPlayer';
import FloatingMusicPlayer from './components/FloatingMusicPlayer';
import Profile from './components/Profile';
import Settings from './components/Settings';
import SnowfallCanvas from './components/SnowfallCanvas';
import BackgroundLayer from './components/BackgroundLayer';
import ToastNotification from './components/ToastNotification';
import {
  clearAllAppData,
  createDefaultMusicState,
  createDefaultProfile,
  createInitialTimerState,
  DEFAULT_AMBIENT,
  DEFAULT_APPEARANCE,
  DEFAULT_NOTEBOOK_PREFS,
  DEFAULT_SETTINGS,
  getModeDurationMs,
  loadActivityLog,
  loadAmbientState,
  loadAppearance,
  loadMusicState,
  loadNotebookPrefs,
  loadNotes,
  loadProfile,
  loadSessions,
  loadSettings,
  loadTasks,
  loadTimerState,
  STORAGE_KEYS,
  writeStorage
} from './utils/storage';
import { formatTimerMs, getLocalDateKey } from './utils/date';
import { computeStatistics, getTodayStats } from './utils/stats';
import {
  computeActivitySummary,
  reconcileActivityLog,
  recordFocusSessionActivity,
  recordTaskToggleActivity
} from './utils/activity';
import { applyThemeAndAccent, DEFAULT_ACCENT_HEX } from './utils/theme';
import {
  BUILTIN_TRACKS,
  DEFAULT_LOCAL_ARTWORK
} from './utils/musicCatalog';
import {
  clearAllMediaAssets,
  deleteAudioTrackBlob,
  deleteMediaAsset,
  deletePlaylistCover,
  deleteTrackArtwork,
  loadAllAudioTrackBlobs,
  loadMediaAsset,
  loadMediaAssetsByPrefix,
  MEDIA_KEYS,
  PLAYLIST_COVER_PREFIX,
  saveAudioTrackBlob,
  saveMediaAsset,
  savePlaylistCover,
  saveTrackArtwork,
  TRACK_ART_PREFIX
} from './utils/mediaDb';
import { audioEngine } from './utils/audioEngine';
import { musicAnalyser } from './utils/musicAnalyser';
import './App.css';

function createId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function readAudioDuration(url) {
  return new Promise((resolve) => {
    const temp = new Audio();
    temp.preload = 'metadata';
    const cleanup = () => {
      temp.src = '';
    };
    temp.onloadedmetadata = () => {
      const dur = Number.isFinite(temp.duration) ? temp.duration : 0;
      cleanup();
      resolve(dur);
    };
    temp.onerror = () => {
      cleanup();
      resolve(0);
    };
    temp.src = url;
  });
}

const MODE_LABELS = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break'
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [settings, setSettings] = useState(() => loadSettings());
  const [appearance, setAppearance] = useState(() => loadAppearance());
  const [profile, setProfile] = useState(() => loadProfile());
  const [tasks, setTasks] = useState(() => loadTasks());
  const [sessions, setSessions] = useState(() => loadSessions());
  const [activityLog, setActivityLog] = useState(() =>
    reconcileActivityLog(loadActivityLog(), loadSessions(), loadTasks())
  );
  const [notes, setNotes] = useState(() => loadNotes());
  const [notebookPrefs, setNotebookPrefs] = useState(() => loadNotebookPrefs());
  const [timerState, setTimerState] = useState(() => loadTimerState(loadSettings()));
  const [ambientState, setAmbientState] = useState(() => loadAmbientState());
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  // Music Player persistent state + live audio playback state
  const [musicState, setMusicState] = useState(() => loadMusicState());
  const [customTrackUrls, setCustomTrackUrls] = useState({});
  const [trackArtworks, setTrackArtworks] = useState({});
  const [playlistCovers, setPlaylistCovers] = useState({});
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicCurrentTime, setMusicCurrentTime] = useState(0);
  const [musicDuration, setMusicDuration] = useState(0);

  // IndexedDB object URLs for uploaded background & avatar
  const [backgroundUrl, setBackgroundUrl] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);

  const [notification, setNotification] = useState(null);
  const [justCompleted, setJustCompleted] = useState(false);

  // Refs
  const settingsRef = useRef(settings);
  const tasksRef = useRef(tasks);
  const completedEndTimeRef = useRef(null);
  const bgUrlRef = useRef(null);
  const avatarUrlRef = useRef(null);
  const customTrackUrlsRef = useRef({});
  const trackArtworksRef = useRef({});
  const playlistCoversRef = useRef({});
  const musicAudioRef = useRef(null);
  const loadedTrackIdRef = useRef(null);
  const shouldPlayAfterLoadRef = useRef(false);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  // Apply base surface theme, custom accent, and interface transparency/blur instantly
  useEffect(() => {
    applyThemeAndAccent(
      appearance.themeId,
      appearance.accentColor,
      appearance.uiTransparency,
      appearance.uiBlur
    );
  }, [
    appearance.themeId,
    appearance.accentColor,
    appearance.uiTransparency,
    appearance.uiBlur
  ]);

  // Hydrate IndexedDB media (background, avatar, uploaded audio tracks, track artwork, playlist covers)
  useEffect(() => {
    let active = true;

    async function hydrateMedia() {
      const [bgAsset, avatarAsset, audioBlobs, hydratedTrackArt, hydratedPlCovers] =
        await Promise.all([
          loadMediaAsset(MEDIA_KEYS.BACKGROUND),
          loadMediaAsset(MEDIA_KEYS.AVATAR),
          loadAllAudioTrackBlobs(),
          loadMediaAssetsByPrefix(TRACK_ART_PREFIX),
          loadMediaAssetsByPrefix(PLAYLIST_COVER_PREFIX)
        ]);

      if (!active) {
        if (bgAsset?.url) URL.revokeObjectURL(bgAsset.url);
        if (avatarAsset?.url) URL.revokeObjectURL(avatarAsset.url);
        audioBlobs.forEach((b) => URL.revokeObjectURL(b.url));
        Object.values(hydratedTrackArt).forEach((u) => URL.revokeObjectURL(u));
        Object.values(hydratedPlCovers).forEach((u) => URL.revokeObjectURL(u));
        return;
      }

      if (bgAsset?.url) {
        bgUrlRef.current = bgAsset.url;
        setBackgroundUrl(bgAsset.url);
      }
      if (avatarAsset?.url) {
        avatarUrlRef.current = avatarAsset.url;
        setAvatarUrl(avatarAsset.url);
      }
      if (audioBlobs.length > 0) {
        const urlMap = {};
        audioBlobs.forEach((item) => {
          urlMap[item.id] = item.url;
        });
        customTrackUrlsRef.current = urlMap;
        setCustomTrackUrls(urlMap);
      }
      if (Object.keys(hydratedTrackArt).length > 0) {
        trackArtworksRef.current = hydratedTrackArt;
        setTrackArtworks(hydratedTrackArt);
      }
      if (Object.keys(hydratedPlCovers).length > 0) {
        playlistCoversRef.current = hydratedPlCovers;
        setPlaylistCovers(hydratedPlCovers);
      }
    }

    hydrateMedia();

    return () => {
      active = false;
      if (bgUrlRef.current) URL.revokeObjectURL(bgUrlRef.current);
      if (avatarUrlRef.current) URL.revokeObjectURL(avatarUrlRef.current);
      Object.values(customTrackUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
      Object.values(trackArtworksRef.current).forEach((u) => URL.revokeObjectURL(u));
      Object.values(playlistCoversRef.current).forEach((u) => URL.revokeObjectURL(u));
      audioEngine.stop();
    };
  }, []);

  // Persist localStorage slices
  useEffect(() => {
    writeStorage(STORAGE_KEYS.SETTINGS, settings);
  }, [settings]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.APPEARANCE, appearance);
  }, [appearance]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.TASKS, tasks);
  }, [tasks]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SESSIONS, sessions);
  }, [sessions]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ACTIVITY, activityLog);
  }, [activityLog]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.NOTES, notes);
  }, [notes]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.NOTEBOOK_PREFS, notebookPrefs);
  }, [notebookPrefs]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.TIMER, timerState);
  }, [timerState]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.AMBIENT, ambientState);
  }, [ambientState]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.MUSIC, musicState);
  }, [musicState]);

  // Update browser tab title with new brand "For Focus Notes"
  useEffect(() => {
    if (timerState.status === 'running') {
      document.title = `${formatTimerMs(timerState.remainingMs)} · ${
        MODE_LABELS[timerState.mode]
      } — For Focus Notes`;
    } else if (timerState.status === 'paused') {
      document.title = `${formatTimerMs(timerState.remainingMs)} (Paused) — For Focus Notes`;
    } else {
      document.title = 'For Focus Notes — Winter Edition';
    }
  }, [timerState.status, timerState.remainingMs, timerState.mode]);

  // Build combined music library (built-in winter tracks + hydrated IndexedDB user tracks + custom artwork)
  const allTracks = useMemo(() => {
    const builtins = BUILTIN_TRACKS.map((track) => ({
      ...track,
      artwork: trackArtworks[track.id] || track.artwork,
      hasCustomArtwork: Boolean(trackArtworks[track.id])
    }));
    const customList = (musicState.customTracksMeta || [])
      .filter((meta) => Boolean(customTrackUrls[meta.id]))
      .map((meta) => ({
        ...meta,
        src: customTrackUrls[meta.id],
        artwork: trackArtworks[meta.id] || DEFAULT_LOCAL_ARTWORK,
        hasCustomArtwork: Boolean(trackArtworks[meta.id]),
        builtin: false
      }));
    return [...builtins, ...customList];
  }, [musicState.customTracksMeta, customTrackUrls, trackArtworks]);

  const activePlaylist = useMemo(() => {
    return (
      musicState.playlists.find((p) => p.id === musicState.activePlaylistId) ||
      musicState.playlists[0]
    );
  }, [musicState.playlists, musicState.activePlaylistId]);

  const playlistTracks = useMemo(() => {
    if (!activePlaylist) return [];
    const lookup = new Map(allTracks.map((t) => [t.id, t]));
    return activePlaylist.trackIds
      .map((id) => lookup.get(id))
      .filter(Boolean);
  }, [activePlaylist, allTracks]);

  const currentTrack = useMemo(() => {
    const match = allTracks.find((t) => t.id === musicState.currentTrackId);
    return match || playlistTracks[0] || allTracks[0] || null;
  }, [allTracks, musicState.currentTrackId, playlistTracks]);

  // Keep global HTML5 <audio> element synchronized with currentTrack and volume
  useEffect(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;
    audio.volume = Math.min(1, Math.max(0, Number(musicState.volume) || 0));
  }, [musicState.volume]);

  useEffect(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;

    if (!currentTrack || !currentTrack.src) {
      audio.pause();
      audio.removeAttribute('src');
      loadedTrackIdRef.current = null;
      setMusicPlaying(false);
      setMusicCurrentTime(0);
      setMusicDuration(0);
      return;
    }

    if (loadedTrackIdRef.current !== currentTrack.id) {
      const wasPlaying = shouldPlayAfterLoadRef.current || musicPlaying;
      loadedTrackIdRef.current = currentTrack.id;
      audio.src = currentTrack.src;
      audio.load();
      setMusicCurrentTime(0);
      setMusicDuration(currentTrack.duration || 0);

      if (wasPlaying) {
        shouldPlayAfterLoadRef.current = false;
        musicAnalyser.attach(audio);
        musicAnalyser.resume();
        audio
          .play()
          .then(() => setMusicPlaying(true))
          .catch(() => setMusicPlaying(false));
      }
    }
  }, [currentTrack, musicPlaying]);

  const selectNextTrack = useCallback(
    (autoPlay = true) => {
      const list = playlistTracks.length > 0 ? playlistTracks : allTracks;
      if (list.length === 0) return;

      const currentIdx = list.findIndex((t) => t.id === currentTrack?.id);
      let nextIdx = 0;

      if (musicState.shuffle && list.length > 1) {
        do {
          nextIdx = Math.floor(Math.random() * list.length);
        } while (nextIdx === currentIdx);
      } else {
        nextIdx = currentIdx >= 0 ? (currentIdx + 1) % list.length : 0;
      }

      const nextTrack = list[nextIdx];
      if (!nextTrack) return;

      if (nextTrack.id === currentTrack?.id && musicAudioRef.current) {
        musicAudioRef.current.currentTime = 0;
        if (autoPlay) {
          musicAudioRef.current.play().catch(() => {});
        }
        return;
      }

      shouldPlayAfterLoadRef.current = autoPlay;
      setMusicState((prev) => ({ ...prev, currentTrackId: nextTrack.id }));
    },
    [playlistTracks, allTracks, currentTrack, musicState.shuffle]
  );

  const handleMusicPrev = useCallback(() => {
    const audio = musicAudioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setMusicCurrentTime(0);
      return;
    }

    const list = playlistTracks.length > 0 ? playlistTracks : allTracks;
    if (list.length === 0) return;

    const currentIdx = list.findIndex((t) => t.id === currentTrack?.id);
    const prevIdx =
      currentIdx > 0 ? currentIdx - 1 : Math.max(0, list.length - 1);
    const prevTrack = list[prevIdx];
    if (!prevTrack) return;

    shouldPlayAfterLoadRef.current = musicPlaying;
    setMusicState((prev) => ({ ...prev, currentTrackId: prevTrack.id }));
  }, [playlistTracks, allTracks, currentTrack, musicPlaying]);

  const handleMusicEnded = useCallback(() => {
    const audio = musicAudioRef.current;
    if (musicState.repeatMode === 'one' && audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }

    const list = playlistTracks.length > 0 ? playlistTracks : allTracks;
    const currentIdx = list.findIndex((t) => t.id === currentTrack?.id);
    const isLast = currentIdx === list.length - 1;

    if (musicState.repeatMode === 'off' && isLast && !musicState.shuffle) {
      setMusicPlaying(false);
      return;
    }

    selectNextTrack(true);
  }, [
    musicState.repeatMode,
    musicState.shuffle,
    playlistTracks,
    allTracks,
    currentTrack,
    selectNextTrack
  ]);

  const handleToggleMusicPlay = useCallback(() => {
    const audio = musicAudioRef.current;
    if (!audio || !currentTrack) return;

    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
    } else {
      if (!audio.src && currentTrack.src) {
        audio.src = currentTrack.src;
        loadedTrackIdRef.current = currentTrack.id;
      }
      musicAnalyser.attach(audio);
      musicAnalyser.resume();
      audio
        .play()
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    }
  }, [currentTrack, musicPlaying]);

  const handlePlaySpecificTrack = useCallback(
    (trackId) => {
      if (trackId === currentTrack?.id) {
        handleToggleMusicPlay();
        return;
      }
      shouldPlayAfterLoadRef.current = true;
      setMusicState((prev) => ({ ...prev, currentTrackId: trackId }));
    },
    [currentTrack, handleToggleMusicPlay]
  );

  const handleMusicSeek = useCallback((seconds) => {
    const audio = musicAudioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, seconds);
    setMusicCurrentTime(seconds);
  }, []);

  const handleMusicVolumeChange = useCallback((nextVolume) => {
    const clamped = Math.min(1, Math.max(0, Number(nextVolume) || 0));
    setMusicState((prev) => ({ ...prev, volume: clamped }));
  }, []);

  const handleToggleShuffle = useCallback(() => {
    setMusicState((prev) => ({ ...prev, shuffle: !prev.shuffle }));
  }, []);

  const handleCycleRepeat = useCallback(() => {
    setMusicState((prev) => ({
      ...prev,
      repeatMode:
        prev.repeatMode === 'off'
          ? 'all'
          : prev.repeatMode === 'all'
            ? 'one'
            : 'off'
    }));
  }, []);

  // Playlist, Artwork & Local Audio Upload handlers
  const handleSelectPlaylist = useCallback((playlistId) => {
    setMusicState((prev) => ({ ...prev, activePlaylistId: playlistId }));
  }, []);

  const handlePlayPlaylist = useCallback(
    (playlistId) => {
      const target = musicState.playlists.find((p) => p.id === playlistId);
      if (!target || target.trackIds.length === 0) return;

      const lookup = new Map(allTracks.map((t) => [t.id, t]));
      const firstTrack = target.trackIds.map((id) => lookup.get(id)).find(Boolean);
      if (!firstTrack) return;

      setMusicState((prev) => ({
        ...prev,
        activePlaylistId: playlistId,
        currentTrackId: firstTrack.id
      }));

      if (firstTrack.id === currentTrack?.id && musicAudioRef.current) {
        const audio = musicAudioRef.current;
        musicAnalyser.attach(audio);
        musicAnalyser.resume();
        audio.currentTime = 0;
        audio
          .play()
          .then(() => setMusicPlaying(true))
          .catch(() => setMusicPlaying(false));
      } else {
        shouldPlayAfterLoadRef.current = true;
      }
    },
    [musicState.playlists, allTracks, currentTrack]
  );

  const handleSavePlaylistCover = useCallback(async (playlistId, file) => {
    await savePlaylistCover(playlistId, file);
    const nextUrl = URL.createObjectURL(file);
    if (playlistCoversRef.current[playlistId]) {
      URL.revokeObjectURL(playlistCoversRef.current[playlistId]);
    }
    const nextMap = { ...playlistCoversRef.current, [playlistId]: nextUrl };
    playlistCoversRef.current = nextMap;
    setPlaylistCovers(nextMap);
  }, []);

  const handleRemovePlaylistCover = useCallback(async (playlistId) => {
    await deletePlaylistCover(playlistId);
    if (playlistCoversRef.current[playlistId]) {
      URL.revokeObjectURL(playlistCoversRef.current[playlistId]);
      const nextMap = { ...playlistCoversRef.current };
      delete nextMap[playlistId];
      playlistCoversRef.current = nextMap;
      setPlaylistCovers(nextMap);
    }
  }, []);

  const handleCreatePlaylist = useCallback(
    async ({ name, icon = 'Music', coverFile = null }) => {
      const newPl = {
        id: createId('pl'),
        name,
        icon,
        builtin: false,
        trackIds: []
      };

      if (coverFile) {
        await handleSavePlaylistCover(newPl.id, coverFile);
      }

      setMusicState((prev) => ({
        ...prev,
        playlists: [...prev.playlists, newPl],
        activePlaylistId: newPl.id
      }));
    },
    [handleSavePlaylistCover]
  );

  const handleUpdatePlaylist = useCallback((playlistId, patch) => {
    setMusicState((prev) => ({
      ...prev,
      playlists: prev.playlists.map((pl) =>
        pl.id === playlistId ? { ...pl, ...patch } : pl
      )
    }));
  }, []);

  const handleDeletePlaylist = useCallback(
    async (playlistId) => {
      await handleRemovePlaylistCover(playlistId);
      setMusicState((prev) => {
        const remaining = prev.playlists.filter(
          (p) => p.id !== playlistId || p.builtin
        );
        const nextActive =
          prev.activePlaylistId === playlistId
            ? remaining[0]?.id || ''
            : prev.activePlaylistId;
        return {
          ...prev,
          playlists: remaining,
          activePlaylistId: nextActive
        };
      });
    },
    [handleRemovePlaylistCover]
  );

  const handleReorderPlaylistTracks = useCallback((playlistId, fromIndex, toIndex) => {
    setMusicState((prev) => ({
      ...prev,
      playlists: prev.playlists.map((pl) => {
        if (pl.id !== playlistId) return pl;
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= pl.trackIds.length ||
          toIndex >= pl.trackIds.length ||
          fromIndex === toIndex
        ) {
          return pl;
        }
        const nextIds = [...pl.trackIds];
        const [moved] = nextIds.splice(fromIndex, 1);
        nextIds.splice(toIndex, 0, moved);
        return { ...pl, trackIds: nextIds };
      })
    }));
  }, []);

  const handleSaveTrackArtwork = useCallback(async (trackId, file) => {
    await saveTrackArtwork(trackId, file);
    const nextUrl = URL.createObjectURL(file);
    if (trackArtworksRef.current[trackId]) {
      URL.revokeObjectURL(trackArtworksRef.current[trackId]);
    }
    const nextMap = { ...trackArtworksRef.current, [trackId]: nextUrl };
    trackArtworksRef.current = nextMap;
    setTrackArtworks(nextMap);
  }, []);

  const handleRemoveTrackArtwork = useCallback(async (trackId) => {
    await deleteTrackArtwork(trackId);
    if (trackArtworksRef.current[trackId]) {
      URL.revokeObjectURL(trackArtworksRef.current[trackId]);
      const nextMap = { ...trackArtworksRef.current };
      delete nextMap[trackId];
      trackArtworksRef.current = nextMap;
      setTrackArtworks(nextMap);
    }
  }, []);

  const handleAddTrackToPlaylist = useCallback((playlistId, trackId) => {
    setMusicState((prev) => ({
      ...prev,
      playlists: prev.playlists.map((pl) =>
        pl.id === playlistId && !pl.trackIds.includes(trackId)
          ? { ...pl, trackIds: [...pl.trackIds, trackId] }
          : pl
      )
    }));
  }, []);

  const handleRemoveTrackFromPlaylist = useCallback((playlistId, trackId) => {
    setMusicState((prev) => ({
      ...prev,
      playlists: prev.playlists.map((pl) =>
        pl.id === playlistId
          ? { ...pl, trackIds: pl.trackIds.filter((id) => id !== trackId) }
          : pl
      )
    }));
  }, []);

  const handleUploadAudioFiles = useCallback(async (files, targetPlaylistId) => {
    const newMeta = [];
    const newUrls = {};

    for (const file of files) {
      const id = createId('trk');
      const cleanTitle = (file.name || 'Local Track').replace(/\.[^.]+$/, '');
      const url = URL.createObjectURL(file);
      const duration = await readAudioDuration(url);

      await saveAudioTrackBlob(id, file, {
        title: cleanTitle,
        artist: 'Local Library',
        duration
      });

      newUrls[id] = url;
      newMeta.push({
        id,
        title: cleanTitle,
        artist: 'Local Library',
        album: 'Uploaded Audio',
        duration
      });
    }

    customTrackUrlsRef.current = { ...customTrackUrlsRef.current, ...newUrls };
    setCustomTrackUrls((prev) => ({ ...prev, ...newUrls }));

    const addedIds = newMeta.map((m) => m.id);
    setMusicState((prev) => ({
      ...prev,
      customTracksMeta: [...prev.customTracksMeta, ...newMeta],
      playlists: prev.playlists.map((pl) =>
        pl.id === targetPlaylistId
          ? { ...pl, trackIds: [...pl.trackIds, ...addedIds] }
          : pl
      ),
      currentTrackId: prev.currentTrackId || addedIds[0]
    }));
  }, []);

  const handleDeleteCustomTrack = useCallback(async (trackId) => {
    await deleteAudioTrackBlob(trackId);
    await deleteTrackArtwork(trackId);
    if (trackArtworksRef.current[trackId]) {
      URL.revokeObjectURL(trackArtworksRef.current[trackId]);
      const artCopy = { ...trackArtworksRef.current };
      delete artCopy[trackId];
      trackArtworksRef.current = artCopy;
      setTrackArtworks(artCopy);
    }
    if (customTrackUrlsRef.current[trackId]) {
      URL.revokeObjectURL(customTrackUrlsRef.current[trackId]);
      const copy = { ...customTrackUrlsRef.current };
      delete copy[trackId];
      customTrackUrlsRef.current = copy;
      setCustomTrackUrls(copy);
    }

    setMusicState((prev) => ({
      ...prev,
      customTracksMeta: prev.customTracksMeta.filter((m) => m.id !== trackId),
      playlists: prev.playlists.map((pl) => ({
        ...pl,
        trackIds: pl.trackIds.filter((id) => id !== trackId)
      })),
      currentTrackId:
        prev.currentTrackId === trackId
          ? BUILTIN_TRACKS[0].id
          : prev.currentTrackId
    }));
  }, []);

  // Pomodoro Timer Completion Handler (preserved intact)
  const handleTimerComplete = useCallback((finishedState) => {
    if (
      finishedState.endTime &&
      completedEndTimeRef.current === finishedState.endTime
    ) {
      return;
    }
    completedEndTimeRef.current = finishedState.endTime || Date.now();

    const currentSettings = settingsRef.current;
    const currentTasks = tasksRef.current;

    if (currentSettings.enableNotificationSound) {
      audioEngine.playCompletionChime();
    }

    setJustCompleted(true);
    window.setTimeout(() => setJustCompleted(false), 1100);

    let nextMode = 'focus';
    let nextCycleCount = finishedState.cycleCount || 0;

    if (finishedState.mode === 'focus') {
      const durationMinutes = Math.max(
        1,
        Math.round(finishedState.totalDurationMs / 60000)
      );
      const linkedTask = currentTasks.find(
        (t) => t.id === finishedState.activeTaskId
      );

      const newSession = {
        id: createId('sess'),
        mode: 'focus',
        durationMinutes,
        completedAt: Date.now(),
        dateKey: getLocalDateKey(),
        taskId: linkedTask ? linkedTask.id : null,
        taskTitle: linkedTask ? linkedTask.title : null
      };

      setSessions((prev) => [newSession, ...prev]);
      setActivityLog((prev) => recordFocusSessionActivity(prev, newSession));

      if (linkedTask) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === linkedTask.id
              ? { ...t, completedPomodoros: (t.completedPomodoros || 0) + 1 }
              : t
          )
        );
      }

      nextCycleCount += 1;
      nextMode = nextCycleCount % 4 === 0 ? 'longBreak' : 'shortBreak';
    } else {
      nextMode = 'focus';
    }

    const nextDurationMs = getModeDurationMs(nextMode, currentSettings);
    const shouldAutoStart = currentSettings.autoStartNext;
    const now = Date.now();

    setTimerState({
      mode: nextMode,
      status: shouldAutoStart ? 'running' : 'idle',
      remainingMs: nextDurationMs,
      totalDurationMs: nextDurationMs,
      endTime: shouldAutoStart ? now + nextDurationMs : null,
      cycleCount: nextCycleCount,
      activeTaskId: finishedState.activeTaskId || null
    });

    if (finishedState.mode === 'focus') {
      const breakLabel = nextMode === 'longBreak' ? 'Long Break' : 'Short Break';
      setNotification({
        title: 'Focus session complete.',
        message: shouldAutoStart
          ? `${breakLabel} has started automatically. Rest your eyes.`
          : `Well done. Take a quiet ${breakLabel.toLowerCase()} before your next block.`,
        actionLabel: shouldAutoStart ? null : `Start ${breakLabel}`,
        nextMode
      });
    } else {
      setNotification({
        title: 'Break finished.',
        message: shouldAutoStart
          ? 'Your next focus session is underway.'
          : 'Ready to return to your desk for another focus block?',
        actionLabel: shouldAutoStart ? null : 'Start Focus',
        nextMode: 'focus'
      });
    }
  }, []);

  // Accurate clock-based ticker + visibilitychange resync
  useEffect(() => {
    if (timerState.status !== 'running' || !timerState.endTime) {
      return undefined;
    }

    const syncClock = () => {
      const remaining = Math.max(0, timerState.endTime - Date.now());
      if (remaining <= 0) {
        handleTimerComplete(timerState);
      } else {
        setTimerState((prev) => {
          if (prev.status !== 'running' || prev.endTime !== timerState.endTime) {
            return prev;
          }
          return { ...prev, remainingMs: remaining };
        });
      }
    };

    syncClock();
    const intervalId = window.setInterval(syncClock, 250);
    const handleVisibility = () => {
      if (!document.hidden) {
        syncClock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [timerState.status, timerState.endTime, handleTimerComplete]);

  // Timer actions
  const handleStartTimer = useCallback(() => {
    setNotification(null);
    setTimerState((prev) => {
      if (prev.status === 'running') return prev;
      const baseMs =
        prev.remainingMs > 0
          ? prev.remainingMs
          : getModeDurationMs(prev.mode, settingsRef.current);
      const totalMs = prev.totalDurationMs > 0 ? prev.totalDurationMs : baseMs;
      return {
        ...prev,
        status: 'running',
        remainingMs: baseMs,
        totalDurationMs: totalMs,
        endTime: Date.now() + baseMs
      };
    });
  }, []);

  const handlePauseTimer = useCallback(() => {
    setTimerState((prev) => {
      if (prev.status !== 'running') return prev;
      const remaining = prev.endTime
        ? Math.max(0, prev.endTime - Date.now())
        : prev.remainingMs;
      return {
        ...prev,
        status: 'paused',
        remainingMs: remaining,
        endTime: null
      };
    });
  }, []);

  const handleResetTimer = useCallback(() => {
    setNotification(null);
    setTimerState((prev) => {
      const durationMs = getModeDurationMs(prev.mode, settingsRef.current);
      return {
        ...prev,
        status: 'idle',
        remainingMs: durationMs,
        totalDurationMs: durationMs,
        endTime: null
      };
    });
  }, []);

  const handleSwitchMode = useCallback((nextMode) => {
    setNotification(null);
    setTimerState((prev) => {
      const durationMs = getModeDurationMs(nextMode, settingsRef.current);
      return {
        ...prev,
        mode: nextMode,
        status: 'idle',
        remainingMs: durationMs,
        totalDurationMs: durationMs,
        endTime: null
      };
    });
  }, []);

  const handleSkipTimer = useCallback(() => {
    setNotification(null);
    setTimerState((prev) => {
      let nextMode = 'focus';
      if (prev.mode === 'focus') {
        nextMode = (prev.cycleCount + 1) % 4 === 0 ? 'longBreak' : 'shortBreak';
      } else {
        nextMode = 'focus';
      }
      const durationMs = getModeDurationMs(nextMode, settingsRef.current);
      return {
        ...prev,
        mode: nextMode,
        status: 'idle',
        remainingMs: durationMs,
        totalDurationMs: durationMs,
        endTime: null
      };
    });
  }, []);

  const handleSelectActiveTask = useCallback((taskId) => {
    setTimerState((prev) => ({
      ...prev,
      activeTaskId: taskId || null
    }));
  }, []);

  const handleToastAction = useCallback(() => {
    setNotification(null);
    handleStartTimer();
  }, [handleStartTimer]);

  // Task actions
  const handleAddTask = useCallback(({ title, priority, estimatedPomodoros }) => {
    const newTask = {
      id: createId('task'),
      title,
      priority,
      estimatedPomodoros,
      completedPomodoros: 0,
      completed: false,
      createdAt: Date.now(),
      completedAt: null,
      dateKey: getLocalDateKey()
    };
    setTasks((prev) => [newTask, ...prev]);
  }, []);

  const handleUpdateTask = useCallback((taskId, patch) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...patch } : task))
    );
  }, []);

  const handleToggleTask = useCallback((taskId) => {
    const target = tasksRef.current.find((t) => t.id === taskId);
    if (!target) return;

    const nextCompleted = !target.completed;
    const completedAtMs = nextCompleted ? Date.now() : null;

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, completed: nextCompleted, completedAt: completedAtMs }
          : task
      )
    );

    setActivityLog((prev) =>
      recordTaskToggleActivity(prev, target, nextCompleted, completedAtMs)
    );

    setTimerState((prev) =>
      prev.activeTaskId === taskId ? { ...prev, activeTaskId: null } : prev
    );
  }, []);

  const handleDeleteTask = useCallback((taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
    setTimerState((prev) =>
      prev.activeTaskId === taskId ? { ...prev, activeTaskId: null } : prev
    );
  }, []);

  // Settings & Appearance actions
  const handleUpdateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const updated = { ...prev, ...patch };
      setTimerState((currTimer) => {
        if (currTimer.status !== 'idle') return currTimer;
        const nextDur = getModeDurationMs(currTimer.mode, updated);
        if (nextDur === currTimer.totalDurationMs) return currTimer;
        return {
          ...currTimer,
          remainingMs: nextDur,
          totalDurationMs: nextDur
        };
      });
      return updated;
    });
  }, []);

  const handleUpdateDailyGoal = useCallback(
    (nextGoal) => {
      handleUpdateSettings({ dailyGoalSessions: nextGoal });
    },
    [handleUpdateSettings]
  );

  const handleUpdateAppearance = useCallback((patch) => {
    setAppearance((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetAccent = useCallback(() => {
    setAppearance((prev) => ({ ...prev, accentColor: DEFAULT_ACCENT_HEX }));
  }, []);

  const handleSaveBackground = useCallback(async (file) => {
    await saveMediaAsset(MEDIA_KEYS.BACKGROUND, file, { name: file.name });
    const nextUrl = URL.createObjectURL(file);
    if (bgUrlRef.current) URL.revokeObjectURL(bgUrlRef.current);
    bgUrlRef.current = nextUrl;
    setBackgroundUrl(nextUrl);
    setAppearance((prev) => ({ ...prev, hasCustomBackground: true }));
  }, []);

  const handleRemoveBackground = useCallback(async () => {
    await deleteMediaAsset(MEDIA_KEYS.BACKGROUND);
    if (bgUrlRef.current) {
      URL.revokeObjectURL(bgUrlRef.current);
      bgUrlRef.current = null;
    }
    setBackgroundUrl(null);
    setAppearance((prev) => ({ ...prev, hasCustomBackground: false }));
  }, []);

  const handleRestoreDefaultBackground = useCallback(async () => {
    await deleteMediaAsset(MEDIA_KEYS.BACKGROUND);
    if (bgUrlRef.current) {
      URL.revokeObjectURL(bgUrlRef.current);
      bgUrlRef.current = null;
    }
    setBackgroundUrl(null);
    setAppearance((prev) => ({
      ...prev,
      hasCustomBackground: false,
      backgroundDarkness: DEFAULT_APPEARANCE.backgroundDarkness,
      backgroundBlur: DEFAULT_APPEARANCE.backgroundBlur,
      backgroundPosition: DEFAULT_APPEARANCE.backgroundPosition,
      backgroundMode: DEFAULT_APPEARANCE.backgroundMode
    }));
  }, []);

  // Profile & Avatar actions
  const handleUpdateProfile = useCallback((patch) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSaveAvatar = useCallback(async (file) => {
    await saveMediaAsset(MEDIA_KEYS.AVATAR, file, { name: file.name });
    const nextUrl = URL.createObjectURL(file);
    if (avatarUrlRef.current) URL.revokeObjectURL(avatarUrlRef.current);
    avatarUrlRef.current = nextUrl;
    setAvatarUrl(nextUrl);
    setProfile((prev) => ({ ...prev, hasAvatar: true }));
  }, []);

  const handleRemoveAvatar = useCallback(async () => {
    await deleteMediaAsset(MEDIA_KEYS.AVATAR);
    if (avatarUrlRef.current) {
      URL.revokeObjectURL(avatarUrlRef.current);
      avatarUrlRef.current = null;
    }
    setAvatarUrl(null);
    setProfile((prev) => ({ ...prev, hasAvatar: false }));
  }, []);

  const handleChangeEditorTheme = useCallback((editorTheme) => {
    setNotebookPrefs({ editorTheme });
  }, []);

  const handleTestChime = useCallback(() => {
    audioEngine.playCompletionChime();
  }, []);

  const handleResetAllData = useCallback(async () => {
    audioEngine.stop();
    setAmbientPlaying(false);
    if (musicAudioRef.current) {
      musicAudioRef.current.pause();
    }
    setMusicPlaying(false);
    setMusicCurrentTime(0);

    clearAllAppData();
    await clearAllMediaAssets();

    if (bgUrlRef.current) {
      URL.revokeObjectURL(bgUrlRef.current);
      bgUrlRef.current = null;
    }
    if (avatarUrlRef.current) {
      URL.revokeObjectURL(avatarUrlRef.current);
      avatarUrlRef.current = null;
    }
    Object.values(customTrackUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    customTrackUrlsRef.current = {};
    Object.values(trackArtworksRef.current).forEach((u) => URL.revokeObjectURL(u));
    trackArtworksRef.current = {};
    Object.values(playlistCoversRef.current).forEach((u) => URL.revokeObjectURL(u));
    playlistCoversRef.current = {};

    const freshSettings = { ...DEFAULT_SETTINGS };
    setBackgroundUrl(null);
    setAvatarUrl(null);
    setCustomTrackUrls({});
    setTrackArtworks({});
    setPlaylistCovers({});
    setSettings(freshSettings);
    setAppearance({ ...DEFAULT_APPEARANCE });
    setProfile(createDefaultProfile());
    setTasks([]);
    setSessions([]);
    setActivityLog({});
    setNotes([]);
    setNotebookPrefs({ ...DEFAULT_NOTEBOOK_PREFS });
    setMusicState(createDefaultMusicState());
    setTimerState(createInitialTimerState(freshSettings));
    setAmbientState({ ...DEFAULT_AMBIENT });

    setNotification({
      title: 'Workspace reset.',
      message: 'All saved tasks, sessions, notes, media, and settings have been cleared.',
      actionLabel: null
    });
  }, []);

  // Ambient sound actions
  const handleSelectSound = useCallback(
    (soundId) => {
      if (soundId === ambientState.selectedSoundId && ambientPlaying) {
        audioEngine.stop();
        setAmbientPlaying(false);
        return;
      }

      setAmbientState((prev) => ({ ...prev, selectedSoundId: soundId }));
      const started = audioEngine.play(soundId, ambientState.volume);
      setAmbientPlaying(Boolean(started));
    },
    [ambientState.selectedSoundId, ambientState.volume, ambientPlaying]
  );

  const handleToggleAmbient = useCallback(() => {
    if (ambientPlaying) {
      audioEngine.stop();
      setAmbientPlaying(false);
    } else {
      const started = audioEngine.play(
        ambientState.selectedSoundId,
        ambientState.volume
      );
      setAmbientPlaying(Boolean(started));
    }
  }, [ambientPlaying, ambientState.selectedSoundId, ambientState.volume]);

  const handleVolumeChange = useCallback((nextVolume) => {
    setAmbientState((prev) => ({ ...prev, volume: nextVolume }));
    audioEngine.setVolume(nextVolume);
  }, []);

  // Derived stats strictly from actual stored data
  const todayStats = useMemo(
    () => getTodayStats(sessions, tasks),
    [sessions, tasks]
  );

  const overallStats = useMemo(() => computeStatistics(sessions), [sessions]);

  const activitySummary = useMemo(
    () => computeActivitySummary(activityLog),
    [activityLog]
  );

  const remainingTasksCount = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks]
  );

  const totalCompletedTasks = useMemo(
    () => tasks.filter((t) => t.completed).length,
    [tasks]
  );

  const activeNotesCount = useMemo(
    () => notes.filter((n) => !n.archived).length,
    [notes]
  );

  const hasCustomBg = Boolean(backgroundUrl);

  return (
    <div
      className={`app-shell ${
        settings.enableSnowfall ? 'has-winter-ambience' : ''
      } ${hasCustomBg ? 'has-custom-bg' : ''} bg-mode-${appearance.backgroundMode}`}
    >
      {/* Persistent Global HTML5 Audio Engine */}
      <audio
        ref={musicAudioRef}
        preload="metadata"
        onTimeUpdate={(e) => setMusicCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration)) {
            setMusicDuration(e.currentTarget.duration);
          }
        }}
        onEnded={handleMusicEnded}
        onPause={() => setMusicPlaying(false)}
        onPlay={(e) => {
          musicAnalyser.attach(e.currentTarget);
          musicAnalyser.resume();
          setMusicPlaying(true);
        }}
      />

      <BackgroundLayer
        imageUrl={backgroundUrl}
        darkness={appearance.backgroundDarkness}
        blur={appearance.backgroundBlur}
        position={appearance.backgroundPosition}
        mode={appearance.backgroundMode}
      />

      <SnowfallCanvas enabled={settings.enableSnowfall} />

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        timerState={timerState}
        remainingTasksCount={remainingTasksCount}
        activeNotesCount={activeNotesCount}
        musicPlaying={musicPlaying}
        ambientPlaying={ambientPlaying}
        selectedSoundId={ambientState.selectedSoundId}
        onToggleAmbient={handleToggleAmbient}
        profile={profile}
        avatarUrl={avatarUrl}
        themeId={appearance.themeId}
        accentColor={appearance.accentColor}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main-wrap">
        {/* Compact Mobile Header with uploaded logo */}
        <header className="mobile-header">
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={17} />
          </button>

          <button
            type="button"
            className="mobile-header__brand-wrap"
            onClick={() => setActivePage('dashboard')}
          >
            <img
              src="/logo.jpg"
              alt="For Focus Notes logo"
              className="mobile-header__logo"
            />
            <span className="mobile-header__brand font-display">
              For Focus Notes
            </span>
          </button>

          {timerState.status === 'running' ? (
            <button
              type="button"
              className="mobile-header__timer font-mono"
              onClick={() => setActivePage('timer')}
            >
              {formatTimerMs(timerState.remainingMs)}
            </button>
          ) : (
            <button
              type="button"
              className="mobile-header__edition font-mono"
              onClick={() => setActivePage('profile')}
            >
              @{profile.username}
            </button>
          )}
        </header>

        <main className="app-content">
          {activePage === 'dashboard' && (
            <Dashboard
              timerState={timerState}
              tasks={tasks}
              todayStats={todayStats}
              overallStats={overallStats}
              activitySummary={activitySummary}
              settings={settings}
              ambientState={ambientState}
              ambientPlaying={ambientPlaying}
              justCompleted={justCompleted}
              onStartTimer={handleStartTimer}
              onPauseTimer={handlePauseTimer}
              onResetTimer={handleResetTimer}
              onSkipTimer={handleSkipTimer}
              onSwitchMode={handleSwitchMode}
              onSelectActiveTask={handleSelectActiveTask}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onUpdateDailyGoal={handleUpdateDailyGoal}
              onSelectSound={handleSelectSound}
              onToggleAmbient={handleToggleAmbient}
              onVolumeChange={handleVolumeChange}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'timer' && (
            <div className="focused-timer-page page-enter">
              <header className="focused-timer-page__header">
                <span className="section-kicker">UNINTERRUPTED STUDY</span>
                <h1 className="focused-timer-page__title font-display">
                  Focus Timer
                </h1>
                <p className="focused-timer-page__subtitle">
                  One block at a time. Stay with the work in front of you.
                </p>
              </header>

              <FocusTimer
                timerState={timerState}
                tasks={tasks}
                onStart={handleStartTimer}
                onPause={handlePauseTimer}
                onReset={handleResetTimer}
                onSkip={handleSkipTimer}
                onSwitchMode={handleSwitchMode}
                onSelectActiveTask={handleSelectActiveTask}
                justCompleted={justCompleted}
                variant="focused"
              />

              <div className="focused-timer-page__extras">
                <DailyProgress
                  todayStats={todayStats}
                  dailyGoalSessions={settings.dailyGoalSessions}
                  focusMinutesSetting={settings.focusMinutes}
                  onUpdateDailyGoal={handleUpdateDailyGoal}
                />
                <AmbientPlayer
                  selectedSoundId={ambientState.selectedSoundId}
                  isPlaying={ambientPlaying}
                  volume={ambientState.volume}
                  onSelectSound={handleSelectSound}
                  onTogglePlay={handleToggleAmbient}
                  onVolumeChange={handleVolumeChange}
                />
              </div>
            </div>
          )}

          {activePage === 'tasks' && (
            <div className="tasks-page page-enter">
              <header className="tasks-page__header">
                <span className="section-kicker">STUDY LIST</span>
                <h1 className="tasks-page__title font-display">Tasks</h1>
                <p className="tasks-page__subtitle">
                  Organize your evening priorities and link any task directly to your Pomodoro timer.
                </p>
              </header>

              <TaskManager
                tasks={tasks}
                activeTaskId={timerState.activeTaskId}
                onAddTask={handleAddTask}
                onUpdateTask={handleUpdateTask}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onSelectActiveTask={handleSelectActiveTask}
                variant="page"
              />
            </div>
          )}

          {activePage === 'notebook' && (
            <Notebook
              notes={notes}
              editorTheme={notebookPrefs.editorTheme}
              onSaveNotes={setNotes}
              onChangeEditorTheme={handleChangeEditorTheme}
            />
          )}

          {activePage === 'music' && (
            <MusicPlayer
              allTracks={allTracks}
              playlists={musicState.playlists}
              activePlaylist={activePlaylist}
              playlistTracks={playlistTracks}
              playlistCovers={playlistCovers}
              currentTrack={currentTrack}
              isPlaying={musicPlaying}
              currentTime={musicCurrentTime}
              duration={musicDuration}
              volume={musicState.volume}
              shuffle={musicState.shuffle}
              repeatMode={musicState.repeatMode}
              onSelectPlaylist={handleSelectPlaylist}
              onPlayPlaylist={handlePlayPlaylist}
              onCreatePlaylist={handleCreatePlaylist}
              onUpdatePlaylist={handleUpdatePlaylist}
              onDeletePlaylist={handleDeletePlaylist}
              onSavePlaylistCover={handleSavePlaylistCover}
              onRemovePlaylistCover={handleRemovePlaylistCover}
              onAddTrackToPlaylist={handleAddTrackToPlaylist}
              onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
              onReorderPlaylistTracks={handleReorderPlaylistTracks}
              onUploadAudioFiles={handleUploadAudioFiles}
              onDeleteCustomTrack={handleDeleteCustomTrack}
              onSaveTrackArtwork={handleSaveTrackArtwork}
              onRemoveTrackArtwork={handleRemoveTrackArtwork}
              onPlayTrack={handlePlaySpecificTrack}
              onTogglePlay={handleToggleMusicPlay}
              onNext={() => selectNextTrack(musicPlaying)}
              onPrev={handleMusicPrev}
              onSeek={handleMusicSeek}
              onVolumeChange={handleMusicVolumeChange}
              onToggleShuffle={handleToggleShuffle}
              onCycleRepeat={handleCycleRepeat}
            />
          )}

          {activePage === 'statistics' && (
            <Statistics
              overallStats={overallStats}
              sessions={sessions}
              accentColor={appearance.accentColor}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'activity' && (
            <Activity
              activityLog={activityLog}
              activitySummary={activitySummary}
            />
          )}

          {activePage === 'profile' && (
            <Profile
              profile={profile}
              avatarUrl={avatarUrl}
              overallStats={overallStats}
              activitySummary={activitySummary}
              activityLog={activityLog}
              totalCompletedTasks={totalCompletedTasks}
              onUpdateProfile={handleUpdateProfile}
              onSaveAvatar={handleSaveAvatar}
              onRemoveAvatar={handleRemoveAvatar}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'settings' && (
            <Settings
              settings={settings}
              appearance={appearance}
              backgroundUrl={backgroundUrl}
              onUpdateSettings={handleUpdateSettings}
              onUpdateAppearance={handleUpdateAppearance}
              onResetAccent={handleResetAccent}
              onSaveBackground={handleSaveBackground}
              onRemoveBackground={handleRemoveBackground}
              onRestoreDefaultBackground={handleRestoreDefaultBackground}
              onTestChime={handleTestChime}
              onResetAllData={handleResetAllData}
            />
          )}
        </main>
      </div>

      {/* Global Persistent Floating Music Player across ALL pages */}
      <FloatingMusicPlayer
        currentTrack={currentTrack}
        isPlaying={musicPlaying}
        currentTime={musicCurrentTime}
        duration={musicDuration}
        volume={musicState.volume}
        shuffle={musicState.shuffle}
        repeatMode={musicState.repeatMode}
        onTogglePlay={handleToggleMusicPlay}
        onNext={() => selectNextTrack(musicPlaying)}
        onPrev={handleMusicPrev}
        onSeek={handleMusicSeek}
        onVolumeChange={handleMusicVolumeChange}
        onToggleShuffle={handleToggleShuffle}
        onCycleRepeat={handleCycleRepeat}
        onOpenMusicPage={() => setActivePage('music')}
      />

      <ToastNotification
        notification={notification}
        onDismiss={() => setNotification(null)}
        onAction={notification?.actionLabel ? handleToastAction : null}
      />
    </div>
  );
}
