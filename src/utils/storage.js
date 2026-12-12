import {
  BASE_THEMES,
  DEFAULT_ACCENT_HEX,
  DEFAULT_THEME_ID,
  normalizeHex
} from './theme';
import { getLocalDateKey } from './date';
import { BUILTIN_TRACKS, DEFAULT_PLAYLISTS } from './musicCatalog';

const STORAGE_PREFIX = 'deep_focus_winter_v1_';

export const STORAGE_KEYS = {
  SETTINGS: `${STORAGE_PREFIX}settings`,
  TASKS: `${STORAGE_PREFIX}tasks`,
  SESSIONS: `${STORAGE_PREFIX}sessions`,
  TIMER: `${STORAGE_PREFIX}timer`,
  AMBIENT: `${STORAGE_PREFIX}ambient`,
  APPEARANCE: `${STORAGE_PREFIX}appearance`,
  PROFILE: `${STORAGE_PREFIX}profile`,
  ACTIVITY: `${STORAGE_PREFIX}activity`,
  NOTES: `${STORAGE_PREFIX}notes`,
  NOTEBOOK_PREFS: `${STORAGE_PREFIX}notebook_prefs`,
  MUSIC: `${STORAGE_PREFIX}music`
};

export const DEFAULT_SETTINGS = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  dailyGoalSessions: 6,
  enableSnowfall: true,
  enableNotificationSound: true,
  autoStartNext: false
};

export const DEFAULT_AMBIENT = {
  selectedSoundId: 'rain',
  volume: 0.45
};

export const DEFAULT_APPEARANCE = {
  themeId: DEFAULT_THEME_ID,
  accentColor: DEFAULT_ACCENT_HEX,
  hasCustomBackground: false,
  backgroundDarkness: 45, // 0 - 80 (%)
  backgroundBlur: 0, // 0 - 20 (px)
  backgroundPosition: 'center center',
  backgroundMode: 'fullscreen', // 'fullscreen' | 'centered' | 'workspace'
  uiTransparency: 12, // 0 - 70 (%)
  uiBlur: 10 // 0 - 24 (px)
};

export function createDefaultProfile() {
  return {
    displayName: 'For Focus Notes',
    username: 'focus_notes',
    bio: 'Building calm focus habits, reading deeply, and making steady progress every winter evening.',
    status: 'In quiet study',
    memberSince: getLocalDateKey(),
    hasAvatar: false
  };
}

export const DEFAULT_NOTEBOOK_PREFS = {
  editorTheme: 'dark' // 'dark' | 'paper'
};

export function createDefaultMusicState() {
  return {
    playlists: DEFAULT_PLAYLISTS.map((p) => ({ ...p, trackIds: [...p.trackIds] })),
    customTracksMeta: [], // { id, title, artist, album, duration }
    activePlaylistId: DEFAULT_PLAYLISTS[0].id,
    currentTrackId: BUILTIN_TRACKS[0].id,
    volume: 0.72,
    shuffle: false,
    repeatMode: 'all' // 'off' | 'all' | 'one'
  };
}

export function getModeDurationMs(mode, settings = DEFAULT_SETTINGS) {
  const safe = { ...DEFAULT_SETTINGS, ...settings };
  switch (mode) {
    case 'shortBreak':
      return Math.max(1, Number(safe.shortBreakMinutes) || 5) * 60 * 1000;
    case 'longBreak':
      return Math.max(1, Number(safe.longBreakMinutes) || 15) * 60 * 1000;
    case 'focus':
    default:
      return Math.max(1, Number(safe.focusMinutes) || 25) * 60 * 1000;
  }
}

export function createInitialTimerState(settings = DEFAULT_SETTINGS) {
  const durationMs = getModeDurationMs('focus', settings);
  return {
    mode: 'focus',
    status: 'idle',
    remainingMs: durationMs,
    totalDurationMs: durationMs,
    endTime: null,
    cycleCount: 0,
    activeTaskId: null
  };
}

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing write failures
  }
}

export function loadSettings() {
  const stored = readStorage(STORAGE_KEYS.SETTINGS, null);
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  return {
    focusMinutes: clampNumber(stored.focusMinutes, 1, 120, DEFAULT_SETTINGS.focusMinutes),
    shortBreakMinutes: clampNumber(stored.shortBreakMinutes, 1, 60, DEFAULT_SETTINGS.shortBreakMinutes),
    longBreakMinutes: clampNumber(stored.longBreakMinutes, 1, 90, DEFAULT_SETTINGS.longBreakMinutes),
    dailyGoalSessions: clampNumber(stored.dailyGoalSessions, 1, 24, DEFAULT_SETTINGS.dailyGoalSessions),
    enableSnowfall:
      typeof stored.enableSnowfall === 'boolean'
        ? stored.enableSnowfall
        : DEFAULT_SETTINGS.enableSnowfall,
    enableNotificationSound:
      typeof stored.enableNotificationSound === 'boolean'
        ? stored.enableNotificationSound
        : DEFAULT_SETTINGS.enableNotificationSound,
    autoStartNext:
      typeof stored.autoStartNext === 'boolean'
        ? stored.autoStartNext
        : DEFAULT_SETTINGS.autoStartNext
  };
}

export function loadTasks() {
  const stored = readStorage(STORAGE_KEYS.TASKS, []);
  return Array.isArray(stored) ? stored : [];
}

export function loadSessions() {
  const stored = readStorage(STORAGE_KEYS.SESSIONS, []);
  return Array.isArray(stored) ? stored : [];
}

export function loadTimerState(settings) {
  const fallback = createInitialTimerState(settings);
  const stored = readStorage(STORAGE_KEYS.TIMER, null);
  if (!stored || typeof stored !== 'object') {
    return fallback;
  }

  const mode = ['focus', 'shortBreak', 'longBreak'].includes(stored.mode)
    ? stored.mode
    : 'focus';
  const totalDurationMs =
    typeof stored.totalDurationMs === 'number' && stored.totalDurationMs > 0
      ? stored.totalDurationMs
      : getModeDurationMs(mode, settings);

  const status = ['idle', 'running', 'paused'].includes(stored.status)
    ? stored.status
    : 'idle';

  if (status === 'running' && typeof stored.endTime === 'number') {
    const remainingMs = Math.max(0, stored.endTime - Date.now());
    return {
      mode,
      status: 'running',
      remainingMs,
      totalDurationMs,
      endTime: stored.endTime,
      cycleCount: Number.isFinite(stored.cycleCount) ? stored.cycleCount : 0,
      activeTaskId: stored.activeTaskId || null
    };
  }

  const remainingMs =
    typeof stored.remainingMs === 'number' && stored.remainingMs >= 0
      ? Math.min(stored.remainingMs, totalDurationMs)
      : totalDurationMs;

  return {
    mode,
    status: status === 'running' ? 'paused' : status,
    remainingMs,
    totalDurationMs,
    endTime: null,
    cycleCount: Number.isFinite(stored.cycleCount) ? stored.cycleCount : 0,
    activeTaskId: stored.activeTaskId || null
  };
}

export function loadAmbientState() {
  const stored = readStorage(STORAGE_KEYS.AMBIENT, null);
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_AMBIENT };
  }
  return {
    selectedSoundId: typeof stored.selectedSoundId === 'string' ? stored.selectedSoundId : 'rain',
    volume: clampNumber(stored.volume, 0, 1, DEFAULT_AMBIENT.volume)
  };
}

export function loadAppearance() {
  const stored = readStorage(STORAGE_KEYS.APPEARANCE, null);
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_APPEARANCE };
  }

  const validTheme = BASE_THEMES.some((t) => t.id === stored.themeId)
    ? stored.themeId
    : DEFAULT_APPEARANCE.themeId;

  const validPos = [
    'center center',
    'center top',
    'center bottom',
    'left center',
    'right center'
  ].includes(stored.backgroundPosition)
    ? stored.backgroundPosition
    : DEFAULT_APPEARANCE.backgroundPosition;

  const validMode = ['fullscreen', 'centered', 'workspace'].includes(
    stored.backgroundMode
  )
    ? stored.backgroundMode
    : DEFAULT_APPEARANCE.backgroundMode;

  return {
    themeId: validTheme,
    accentColor: normalizeHex(stored.accentColor) || DEFAULT_APPEARANCE.accentColor,
    hasCustomBackground: Boolean(stored.hasCustomBackground),
    backgroundDarkness: clampNumber(
      stored.backgroundDarkness,
      0,
      80,
      DEFAULT_APPEARANCE.backgroundDarkness
    ),
    backgroundBlur: clampNumber(
      stored.backgroundBlur,
      0,
      20,
      DEFAULT_APPEARANCE.backgroundBlur
    ),
    backgroundPosition: validPos,
    backgroundMode: validMode,
    uiTransparency: clampNumber(
      stored.uiTransparency,
      0,
      70,
      DEFAULT_APPEARANCE.uiTransparency
    ),
    uiBlur: clampNumber(
      stored.uiBlur,
      0,
      24,
      DEFAULT_APPEARANCE.uiBlur
    )
  };
}

export function loadProfile() {
  const defaults = createDefaultProfile();
  const stored = readStorage(STORAGE_KEYS.PROFILE, null);
  if (!stored || typeof stored !== 'object') {
    return defaults;
  }
  return {
    displayName:
      typeof stored.displayName === 'string' && stored.displayName.trim()
        ? stored.displayName
        : defaults.displayName,
    username:
      typeof stored.username === 'string' && stored.username.trim()
        ? stored.username
        : defaults.username,
    bio: typeof stored.bio === 'string' ? stored.bio : defaults.bio,
    status: typeof stored.status === 'string' ? stored.status : defaults.status,
    memberSince:
      typeof stored.memberSince === 'string' && stored.memberSince
        ? stored.memberSince
        : defaults.memberSince,
    hasAvatar: Boolean(stored.hasAvatar)
  };
}

export function loadActivityLog() {
  const stored = readStorage(STORAGE_KEYS.ACTIVITY, {});
  return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
}

export function loadNotes() {
  const stored = readStorage(STORAGE_KEYS.NOTES, []);
  return Array.isArray(stored) ? stored : [];
}

export function loadNotebookPrefs() {
  const stored = readStorage(STORAGE_KEYS.NOTEBOOK_PREFS, null);
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_NOTEBOOK_PREFS };
  }
  return {
    editorTheme: stored.editorTheme === 'paper' ? 'paper' : 'dark'
  };
}

export function loadMusicState() {
  const defaults = createDefaultMusicState();
  const stored = readStorage(STORAGE_KEYS.MUSIC, null);
  if (!stored || typeof stored !== 'object') {
    return defaults;
  }

  const playlists =
    Array.isArray(stored.playlists) && stored.playlists.length > 0
      ? stored.playlists
      : defaults.playlists;

  const activePlaylistId = playlists.some((p) => p.id === stored.activePlaylistId)
    ? stored.activePlaylistId
    : playlists[0].id;

  const repeatMode = ['off', 'all', 'one'].includes(stored.repeatMode)
    ? stored.repeatMode
    : defaults.repeatMode;

  return {
    playlists,
    customTracksMeta: Array.isArray(stored.customTracksMeta)
      ? stored.customTracksMeta
      : [],
    activePlaylistId,
    currentTrackId:
      typeof stored.currentTrackId === 'string'
        ? stored.currentTrackId
        : defaults.currentTrackId,
    volume: clampNumber(stored.volume, 0, 1, defaults.volume),
    shuffle: Boolean(stored.shuffle),
    repeatMode
  };
}

export function clearAllAppData() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore removal errors
    }
  });
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}
