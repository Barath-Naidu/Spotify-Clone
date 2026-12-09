import { DEFAULT_PLAYLISTS } from "./data.js";

const KEYS = {
  PLAYLISTS: "pulsewave_playlists_v1",
  LIKED: "pulsewave_liked_v1",
  RECENT: "pulsewave_recent_v1",
  PREFS: "pulsewave_prefs_v1",
};

const DEFAULT_PREFS = {
  volume: 0.8,
  muted: false,
  shuffle: false,
  repeatMode: "off", // 'off' | 'all' | 'one'
  lastTrackId: "trk-01",
};

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export const storage = {
  getPlaylists() {
    const raw = window.localStorage.getItem(KEYS.PLAYLISTS);
    if (raw === null) {
      const initial = structuredClone(DEFAULT_PLAYLISTS);
      writeJSON(KEYS.PLAYLISTS, initial);
      return initial;
    }
    const parsed = readJSON(KEYS.PLAYLISTS, []);
    return Array.isArray(parsed) ? parsed : [];
  },

  savePlaylists(playlists) {
    writeJSON(KEYS.PLAYLISTS, playlists);
  },

  getLikedIds() {
    const raw = window.localStorage.getItem(KEYS.LIKED);
    if (raw === null) {
      const initial = ["trk-01", "trk-04", "trk-10"];
      writeJSON(KEYS.LIKED, initial);
      return initial;
    }
    const parsed = readJSON(KEYS.LIKED, []);
    return Array.isArray(parsed) ? parsed : [];
  },

  saveLikedIds(ids) {
    writeJSON(KEYS.LIKED, ids);
  },

  getRecentlyPlayed() {
    const raw = window.localStorage.getItem(KEYS.RECENT);
    if (raw === null) {
      const initial = ["trk-01", "trk-04", "trk-10", "trk-16", "trk-13", "trk-22"];
      writeJSON(KEYS.RECENT, initial);
      return initial;
    }
    const parsed = readJSON(KEYS.RECENT, []);
    return Array.isArray(parsed) ? parsed : [];
  },

  pushRecentlyPlayed(trackId) {
    const current = this.getRecentlyPlayed().filter((id) => id !== trackId);
    current.unshift(trackId);
    const trimmed = current.slice(0, 12);
    writeJSON(KEYS.RECENT, trimmed);
    return trimmed;
  },

  getPrefs() {
    const stored = readJSON(KEYS.PREFS, null);
    if (!stored || typeof stored !== "object") {
      writeJSON(KEYS.PREFS, DEFAULT_PREFS);
      return { ...DEFAULT_PREFS };
    }
    return { ...DEFAULT_PREFS, ...stored };
  },

  savePrefs(partial) {
    const next = { ...this.getPrefs(), ...partial };
    writeJSON(KEYS.PREFS, next);
    return next;
  },
};
