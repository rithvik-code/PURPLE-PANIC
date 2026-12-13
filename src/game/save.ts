import type { Progress, Settings } from './types';

const DB_NAME = 'purple-panic';
const DB_VERSION = 1;
const STORE = 'state';
const PROGRESS_KEY = 'progress';
const SETTINGS_KEY = 'settings';
const SAVE_VERSION = 1;

export const defaultSettings: Settings = {
  graphics: 'high',
  fov: 72,
  sensitivity: 1,
  invertY: false,
  reduceMotion: false,
  headBob: 0.5,
  master: 0.85,
  music: 0.5,
  sfx: 0.75,
  dialogue: 1,
  ambient: 0.55,
  subtitles: true,
  voice: true,
  mobileLookSensitivity: 1,
  highContrast: false,
  mic: false,
};

export const emptyProgress = (): Progress => ({
  unlocked: 1,
  completed: {},
  collectibles: [],
  achievements: [],
  inventory: [],
  journal: [],
  flags: {},
  endings: [],
  levelState: {},
});

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null);
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readonly');
      const req = tx.objectStore(STORE).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key: string, value: unknown): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put({ version: SAVE_VERSION, data: value, savedAt: Date.now() }, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function lsGet(key: string): unknown {
  try {
    const raw = localStorage.getItem('pp:' + key);
    return raw ? JSON.parse(raw).data : null;
  } catch {
    return null;
  }
}
function lsSet(key: string, value: unknown) {
  try {
    localStorage.setItem('pp:' + key, JSON.stringify({ version: SAVE_VERSION, data: value }));
  } catch {
    /* storage full or blocked */
  }
}

function sanitizeProgress(raw: unknown): Progress | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Partial<Progress>;
  const base = emptyProgress();
  if (typeof p.unlocked !== 'number' || p.unlocked < 1) base.unlocked = 1;
  else base.unlocked = Math.min(8, Math.max(1, Math.floor(p.unlocked)));
  if (p.completed && typeof p.completed === 'object') {
    for (const [k, v] of Object.entries(p.completed)) {
      const id = Number(k);
      if (id >= 1 && id <= 8 && v && typeof v === 'object') base.completed[id] = v as Progress['completed'][number];
    }
  }
  const safeArray = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 200) : []);
  base.collectibles = safeArray(p.collectibles);
  base.achievements = safeArray(p.achievements);
  base.inventory = safeArray(p.inventory);
  base.journal = safeArray(p.journal);
  base.endings = safeArray(p.endings);
  if (p.flags && typeof p.flags === 'object') {
    for (const [k, v] of Object.entries(p.flags)) if (v === true) base.flags[k] = true;
  }
  if (p.levelState && typeof p.levelState === 'object') {
    for (const [k, v] of Object.entries(p.levelState)) {
      const id = Number(k);
      if (id < 1 || id > 8 || !v || typeof v !== 'object') continue;
      const s = v as Record<string, unknown>;
      base.levelState[id] = {
        solved: safeArray(s.solved),
        inventory: safeArray(s.inventory),
        hints: typeof s.hints === 'number' ? s.hints : 0,
        collectibles: safeArray(s.collectibles),
      };
    }
  }
  return base;
}

export async function loadProgress(): Promise<Progress> {
  const raw = await idbGet<{ version: number; data: unknown }>(PROGRESS_KEY);
  const data = raw?.data ?? lsGet(PROGRESS_KEY);
  return sanitizeProgress(data) ?? emptyProgress();
}

export async function saveProgress(progress: Progress): Promise<void> {
  const ok = await idbSet(PROGRESS_KEY, progress);
  lsSet(PROGRESS_KEY, progress);
  if (!ok && !localStorage.getItem('pp:progress')) {
    console.warn('Progress could not be persisted.');
  }
}

export async function loadSettings(): Promise<Settings> {
  const raw = await idbGet<{ version: number; data: unknown }>(SETTINGS_KEY);
  const data = (raw?.data ?? lsGet(SETTINGS_KEY)) as Partial<Settings> | null;
  return { ...defaultSettings, ...(data && typeof data === 'object' ? data : {}) };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await idbSet(SETTINGS_KEY, settings);
  lsSet(SETTINGS_KEY, settings);
}

export async function resetSave(): Promise<void> {
  await idbSet(PROGRESS_KEY, emptyProgress());
  lsSet(PROGRESS_KEY, emptyProgress());
}

export function saveVersion() {
  return SAVE_VERSION;
}
