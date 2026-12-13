/** Cross-run profile: name, failures, photos, ghost paths and fourth-wall data. */

export type FailureRecord = {
  level: number;
  puzzleId: string;
  title: string;
  count: number;
  last: number;
};

export type MetaStats = {
  attempts: number;
  solved: number;
  hints: number;
  levels: number;
  breaks: number;
  idle: number;
  rewinds: number;
  scans: number;
  fakeExits: number;
};

export type Meta = {
  version: 1;
  name: string;
  failures: FailureRecord[];
  scans: string[];
  endings: string[];
  photos: string[];
  ngPlus: string | null;
  stats: MetaStats;
  ghost: Record<number, number[][]>;
  idleFound: boolean;
  museumSeen: boolean;
  voiceCloned: boolean;
  lastSeen: number;
  firstSeen: number;
};

const KEY = 'pp:meta';

export const emptyMeta = (): Meta => ({
  version: 1,
  name: '',
  failures: [],
  scans: [],
  endings: [],
  photos: [],
  ngPlus: null,
  stats: { attempts: 0, solved: 0, hints: 0, levels: 0, breaks: 0, idle: 0, rewinds: 0, scans: 0, fakeExits: 0 },
  ghost: {},
  idleFound: false,
  museumSeen: false,
  voiceCloned: false,
  lastSeen: Date.now(),
  firstSeen: Date.now(),
});

function sanitize(raw: unknown): Meta {
  const base = emptyMeta();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<Meta>;
  if (typeof r.name === 'string') base.name = r.name.slice(0, 24).replace(/[<>]/g, '');
  if (Array.isArray(r.failures)) {
    base.failures = r.failures
      .filter((f) => f && typeof f === 'object')
      .slice(-40)
      .map((f) => ({
        level: Math.min(8, Math.max(1, Number(f.level) || 1)),
        puzzleId: String(f.puzzleId ?? ''),
        title: String(f.title ?? 'Unknown mistake').slice(0, 80),
        count: Math.min(99, Math.max(1, Number(f.count) || 1)),
        last: Number(f.last) || 0,
      }));
  }
  const arr = (v: unknown, max: number) =>
    Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(-max) : [];
  base.scans = arr(r.scans, 20);
  base.endings = arr(r.endings, 3);
  base.photos = arr(r.photos, 6);
  base.ngPlus = typeof r.ngPlus === 'string' ? r.ngPlus : null;
  if (r.stats && typeof r.stats === 'object') {
    for (const k of Object.keys(base.stats) as (keyof MetaStats)[]) {
      const v = Number((r.stats as Record<string, unknown>)[k]);
      base.stats[k] = Number.isFinite(v) ? Math.max(0, Math.min(999999, Math.floor(v))) : 0;
    }
  }
  if (r.ghost && typeof r.ghost === 'object') {
    for (const [k, path] of Object.entries(r.ghost)) {
      const id = Number(k);
      if (id < 1 || id > 8 || !Array.isArray(path)) continue;
      base.ghost[id] = path
        .filter((p) => Array.isArray(p) && p.length >= 2)
        .slice(-400)
        .map((p) => [Number(p[0]) || 0, Number(p[1]) || 0]);
    }
  }
  base.idleFound = r.idleFound === true;
  base.museumSeen = r.museumSeen === true;
  base.voiceCloned = r.voiceCloned === true;
  base.lastSeen = Number(r.lastSeen) || Date.now();
  base.firstSeen = Number(r.firstSeen) || Date.now();
  return base;
}

export function loadMeta(): Meta {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyMeta();
    const parsed = JSON.parse(raw);
    return sanitize(parsed?.data ?? parsed);
  } catch {
    return emptyMeta();
  }
}

export function saveMeta(meta: Meta) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, data: { ...meta, lastSeen: Date.now() } }));
  } catch {
    /* storage blocked */
  }
}

export function resetMeta() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

let cache: Meta | null = null;

/** Synchronous snapshot for level builders. */
export function metaCache(): Meta {
  if (!cache) cache = loadMeta();
  return cache;
}

export function updateMeta(patch: (m: Meta) => void): Meta {
  const m = { ...metaCache() };
  m.failures = [...m.failures];
  m.stats = { ...m.stats };
  m.ghost = { ...m.ghost };
  patch(m);
  cache = m;
  saveMeta(m);
  return m;
}

export function recordFailure(level: number, puzzleId: string, title: string) {
  return updateMeta((m) => {
    m.stats.attempts += 1;
    const hit = m.failures.find((f) => f.puzzleId === puzzleId);
    if (hit) {
      hit.count += 1;
      hit.last = Date.now();
    } else {
      m.failures.push({ level, puzzleId, title, count: 1, last: Date.now() });
      if (m.failures.length > 40) m.failures.shift();
    }
  });
}

export function recordStat(key: keyof MetaStats, amount = 1) {
  return updateMeta((m) => {
    m.stats[key] = Math.max(0, m.stats[key] + amount);
  });
}

export function rememberGhost(level: number, path: number[][]) {
  if (path.length < 8) return;
  updateMeta((m) => {
    m.ghost[level] = path.filter((_, i) => i % 4 === 0).slice(-160);
  });
}
