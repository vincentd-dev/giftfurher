// js/storage.js
const STORAGE_KEY = "gift_website_progress_v3";

const DEFAULT_STATE = {
  unlockedRooms: ["gate"],
  currentRoom: "gate",
  keys: [],
  usedKeys: [],
  foundCodes: [],
  chestKeysPlaced: [],
  pinkThemeEnabled: false,
  room3PaperFound: false,
  lastSongByRoom: {
    "1": null,
    "3": null
  }
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      unlockedRooms: Array.isArray(parsed.unlockedRooms)
        ? parsed.unlockedRooms
        : structuredClone(DEFAULT_STATE).unlockedRooms,
      keys: Array.isArray(parsed.keys) ? parsed.keys : [],
      usedKeys: Array.isArray(parsed.usedKeys) ? parsed.usedKeys : [],
      foundCodes: Array.isArray(parsed.foundCodes) ? parsed.foundCodes : [],
      chestKeysPlaced: Array.isArray(parsed.chestKeysPlaced) ? parsed.chestKeysPlaced : [],
      lastSongByRoom: {
        ...structuredClone(DEFAULT_STATE).lastSongByRoom,
        ...(parsed.lastSongByRoom || {})
      }
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Unable to save progress:", err);
  }
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return structuredClone(DEFAULT_STATE);
}