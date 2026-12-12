/**
 * IndexedDB storage for uploaded wallpapers, profile avatars, and local music tracks.
 * Keeps large binary assets cleanly out of localStorage quota limits.
 */

const DB_NAME = 'deep_focus_winter_media_v1';
const DB_VERSION = 2;
const ASSETS_STORE = 'assets';
const MUSIC_STORE = 'music_tracks';

export const MEDIA_KEYS = {
  BACKGROUND: 'background_image',
  AVATAR: 'profile_avatar'
};

export const TRACK_ART_PREFIX = 'track_art:';
export const PLAYLIST_COVER_PREFIX = 'playlist_cover:';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/flac',
  'audio/webm'
];

export function validateImageFile(file, { maxSizeMB = 10 } = {}) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const ext = (file.name || '').split('.').pop()?.toLowerCase() || '';
  const validExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
  const validMime = ALLOWED_IMAGE_TYPES.includes(file.type);

  if (!validMime && !validExt) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPG, PNG, or WEBP image.'
    };
  }

  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum size is ${maxSizeMB} MB.`
    };
  }

  return { valid: true, error: null };
}

export function validateAudioFile(file, { maxSizeMB = 30 } = {}) {
  if (!file) {
    return { valid: false, error: 'No audio file selected.' };
  }

  const ext = (file.name || '').split('.').pop()?.toLowerCase() || '';
  const validExt = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'webm'].includes(ext);
  const validMime = ALLOWED_AUDIO_TYPES.includes(file.type) || file.type.startsWith('audio/');

  if (!validMime && !validExt) {
    return {
      valid: false,
      error: 'Unsupported audio format. Please upload MP3, WAV, OGG, M4A, or FLAC.'
    };
  }

  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `Audio file is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum size is ${maxSizeMB} MB.`
    };
  }

  return { valid: true, error: null };
}

function openMediaDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ASSETS_STORE)) {
        db.createObjectStore(ASSETS_STORE, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(MUSIC_STORE)) {
        db.createObjectStore(MUSIC_STORE, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Failed to open IndexedDB.'));
  });
}

export async function saveMediaAsset(key, blob, meta = {}) {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(ASSETS_STORE, 'readwrite');
    const store = tx.objectStore(ASSETS_STORE);
    store.put({
      key,
      blob,
      name: meta.name || blob.name || 'image',
      type: blob.type || meta.type || 'image/png',
      size: blob.size || 0,
      updatedAt: Date.now()
    });
    tx.oncomplete = () => {
      db.close();
      resolve(true);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to store media asset.'));
    };
  });
}

export async function loadMediaAsset(key) {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(ASSETS_STORE, 'readonly');
      const store = tx.objectStore(ASSETS_STORE);
      const req = store.get(key);
      req.onsuccess = () => {
        db.close();
        const record = req.result;
        if (!record || !record.blob) {
          resolve(null);
          return;
        }
        const url = URL.createObjectURL(record.blob);
        resolve({
          key: record.key,
          blob: record.blob,
          url,
          name: record.name,
          type: record.type,
          size: record.size,
          updatedAt: record.updatedAt
        });
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

export async function deleteMediaAsset(key) {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(ASSETS_STORE, 'readwrite');
      const store = tx.objectStore(ASSETS_STORE);
      store.delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    return false;
  }
}

export async function loadMediaAssetsByPrefix(prefix) {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(ASSETS_STORE, 'readonly');
      const store = tx.objectStore(ASSETS_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        db.close();
        const records = Array.isArray(req.result) ? req.result : [];
        const map = {};
        records.forEach((rec) => {
          if (rec && typeof rec.key === 'string' && rec.key.startsWith(prefix) && rec.blob) {
            const entityId = rec.key.slice(prefix.length);
            map[entityId] = URL.createObjectURL(rec.blob);
          }
        });
        resolve(map);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return {};
  }
}

export async function saveTrackArtwork(trackId, blob) {
  return saveMediaAsset(`${TRACK_ART_PREFIX}${trackId}`, blob, {
    name: blob.name || 'track-artwork'
  });
}

export async function deleteTrackArtwork(trackId) {
  return deleteMediaAsset(`${TRACK_ART_PREFIX}${trackId}`);
}

export async function savePlaylistCover(playlistId, blob) {
  return saveMediaAsset(`${PLAYLIST_COVER_PREFIX}${playlistId}`, blob, {
    name: blob.name || 'playlist-cover'
  });
}

export async function deletePlaylistCover(playlistId) {
  return deleteMediaAsset(`${PLAYLIST_COVER_PREFIX}${playlistId}`);
}

export async function saveAudioTrackBlob(id, blob, meta = {}) {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MUSIC_STORE, 'readwrite');
    const store = tx.objectStore(MUSIC_STORE);
    store.put({
      id,
      blob,
      title: meta.title || 'Untitled Track',
      artist: meta.artist || 'Local Audio',
      duration: meta.duration || 0,
      createdAt: Date.now()
    });
    tx.oncomplete = () => {
      db.close();
      resolve(true);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to store audio track.'));
    };
  });
}

export async function loadAllAudioTrackBlobs() {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(MUSIC_STORE, 'readonly');
      const store = tx.objectStore(MUSIC_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        db.close();
        const records = Array.isArray(req.result) ? req.result : [];
        const hydrated = records
          .filter((r) => r && r.blob)
          .map((r) => ({
            id: r.id,
            url: URL.createObjectURL(r.blob),
            title: r.title,
            artist: r.artist,
            duration: r.duration || 0
          }));
        resolve(hydrated);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return [];
  }
}

export async function deleteAudioTrackBlob(id) {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(MUSIC_STORE, 'readwrite');
      const store = tx.objectStore(MUSIC_STORE);
      store.delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    return false;
  }
}

export async function clearAllMediaAssets() {
  try {
    const db = await openMediaDb();
    return await new Promise((resolve, reject) => {
      const stores = [ASSETS_STORE];
      if (db.objectStoreNames.contains(MUSIC_STORE)) {
        stores.push(MUSIC_STORE);
      }
      const tx = db.transaction(stores, 'readwrite');
      stores.forEach((name) => tx.objectStore(name).clear());
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    return false;
  }
}
