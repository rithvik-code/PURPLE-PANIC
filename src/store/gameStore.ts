import { create } from 'zustand';
import type {
  DialogueLine,
  InteractableDef,
  LevelResult,
  Progress,
  PuzzleDef,
  Settings,
} from '../game/types';
import { getLevel } from '../game/levels';
import { ACHIEVEMENTS, COMBINE_RECIPES, ITEMS } from '../game/content';
import { audio } from '../game/audio';
import {
  defaultSettings,
  emptyProgress,
  loadProgress,
  loadSettings,
  resetSave,
  saveProgress,
  saveSettings,
} from '../game/save';
import { PanicDirector, panicLine, type PanicCategory } from '../game/panic';

export type Mode = 'boot' | 'menu' | 'levelselect' | 'cinematic' | 'playing' | 'results' | 'credits' | 'achievements';
export type Panel = 'inventory' | 'phone' | 'journal' | 'settings' | 'pause' | 'achievements' | 'credits' | 'help' | null;

type Subtitle = { speaker: string; text: string; at: number; tone?: 'panic' | 'npc' | 'system' } | null;

type DialogueState = { id: string; lines: DialogueLine[]; index: number; questions: boolean; returnToQuestions?: boolean } | null;

const director = new PanicDirector();
let saveTimer: number | null = null;
let introTimers: number[] = [];
let purpleTimer: number | null = null;

const STARTING_ITEMS = ['bottle', 'ticket', 'book'];

export interface GameState {
  mode: Mode;
  levelId: number;
  progress: Progress;
  settings: Settings;
  hydrated: boolean;
  solved: Record<string, boolean>;
  inventory: string[];
  journal: string[];
  flags: Record<string, boolean>;
  hintsRevealed: Record<string, number>;
  runCollectibles: string[];
  startedAt: number;
  activePuzzleId: string | null;
  puzzleOpenedAt: number;
  activeDialogId: string | null;
  dialogue: DialogueState;
  activeItemId: string | null;
  panel: Panel;
  phoneTab: 'camera' | 'qr' | 'messages' | 'map' | 'recordings' | 'panic';
  subtitle: Subtitle;
  toast: string | null;
  panicEvent: { title: string; text: string; kind: string } | null;
  energy: number;
  purple: boolean;
  audioReady: boolean;
  isMobile: boolean;
  ending: string | null;
  results: LevelResult | null;
  daily: boolean;
  scanResult: string | null;
  visitedZones: string[];

  init: () => Promise<void>;
  activateAudio: () => Promise<void>;
  startNewGame: () => void;
  continueGame: () => void;
  beginLevel: (id: number, daily?: boolean) => void;
  restartLevel: () => void;
  exitToMenu: () => void;
  setMode: (mode: Mode) => void;
  completeLevel: (ending?: string) => void;
  interact: (def: InteractableDef) => void;
  submitPuzzle: (id: string, answer: unknown) => boolean;
  openPuzzle: (id: string) => void;
  closePuzzle: () => void;
  revealHint: (id: string) => void;
  togglePurple: () => void;
  setEnergy: (v: number) => void;
  openDialog: (id: string) => void;
  closeDialog: () => void;
  advanceDialog: () => void;
  askQuestion: (index: number) => void;
  applyLine: (line: DialogueLine) => void;
  openInspect: (itemId: string) => void;
  closeInspect: () => void;
  combineItems: (a: string, b: string) => boolean;
  dropItem: (id: string) => void;
  openPanel: (panel: Panel) => void;
  closePanel: () => void;
  setPhoneTab: (tab: GameState['phoneTab']) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  sayPanic: (category: PanicCategory, opts?: { custom?: string; force?: boolean }) => void;
  sayLine: (speaker: string, text: string, tone?: Subtitle extends null ? never : 'panic' | 'npc' | 'system') => void;
  notify: (text: string) => void;
  dismissEvent: () => void;
  scanQR: (code: string) => void;
  visitZone: (name: string) => void;
  persist: () => void;
  resetAllProgress: () => Promise<void>;
  addItem: (id: string) => void;
  solveInstant: (id: string) => void;
}

function answerIsCorrect(p: PuzzleDef, answer: unknown): boolean {
  if (p.type === 'keypad') {
    return String(answer).replace(/\s/g, '') === (p.code ?? '');
  }
  if (p.type === 'choice') {
    if (p.allowAny) return true;
    return answer === p.solution;
  }
  if (p.type === 'sequence') {
    const a = answer as number[];
    const s = (p.solution as number[] | undefined) ?? [];
    return Array.isArray(a) && a.length === s.length && a.every((v, i) => v === s[i]);
  }
  if (p.type === 'grid') {
    const a = answer as boolean[];
    const t = p.target ?? [];
    return Array.isArray(a) && a.length === t.length && a.every((v, i) => !!v === !!t[i]);
  }
  if (p.type === 'sliders') {
    const a = answer as number[];
    const t = p.targetValues ?? [];
    return Array.isArray(a) && a.length === t.length && a.every((v, i) => Math.abs(v - t[i]) <= 1);
  }
  if (p.type === 'wheel') {
    const a = answer as string[];
    const s = ((p.solution as number[] | undefined) ?? []).map((i) => p.options?.[i]?.id);
    return Array.isArray(a) && a.length === s.length && a.every((v, i) => v === s[i]);
  }
  return false;
}

export const useGame = create<GameState>((set, get) => ({
  mode: 'boot',
  levelId: 1,
  progress: emptyProgress(),
  settings: defaultSettings,
  hydrated: false,
  solved: {},
  inventory: [...STARTING_ITEMS],
  journal: [],
  flags: {},
  hintsRevealed: {},
  runCollectibles: [],
  startedAt: Date.now(),
  activePuzzleId: null,
  puzzleOpenedAt: 0,
  activeDialogId: null,
  dialogue: null,
  activeItemId: null,
  panel: null,
  phoneTab: 'camera',
  subtitle: null,
  toast: null,
  panicEvent: null,
  energy: 100,
  purple: false,
  audioReady: false,
  isMobile: typeof window !== 'undefined' && ((window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1200) || window.innerWidth < 820),
  ending: null,
  results: null,
  daily: false,
  scanResult: null,
  visitedZones: [],

  init: async () => {
    const [progress, settings] = await Promise.all([loadProgress(), loadSettings()]);
    audio.setVolumes(settings);
    const isMobile = (window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1200) || window.innerWidth < 820;
    set({
      progress,
      settings,
      hydrated: true,
      isMobile,
      mode: 'menu',
      inventory: [...STARTING_ITEMS, ...progress.inventory.filter((i) => !STARTING_ITEMS.includes(i))],
    });
  },

  activateAudio: async () => {
    const ok = await audio.init();
    const settings = get().settings;
    audio.setVolumes(settings);
    set({ audioReady: ok });
    if (ok) audio.sfx('ui');
  },

  startNewGame: () => {
    audio.sfx('ui');
    const progress = emptyProgress();
    set({
      progress,
      inventory: [...STARTING_ITEMS],
      journal: [],
      flags: {},
      solved: {},
      hintsRevealed: {},
      runCollectibles: [],
      ending: null,
      levelId: 1,
      mode: 'cinematic',
      panel: null,
    });
    get().persist();
  },

  continueGame: () => {
    audio.sfx('ui');
    const { progress } = get();
    const next = Math.min(8, Math.max(1, progress.unlocked));
    get().beginLevel(next);
  },

  beginLevel: (id, daily = false) => {
    const level = getLevel(id);
    const state = get().progress.levelState[id];
    const solvedList = state?.solved ?? [];
    const solved: Record<string, boolean> = {};
    solvedList.forEach((k) => (solved[k] = true));
    const collectibles = state?.collectibles ?? [];
    const inv = state?.inventory?.length ? state.inventory : [];
    const levelProgress = get().progress;
    const inventory = Array.from(new Set([...STARTING_ITEMS, ...levelProgress.inventory, ...inv]));
    const flags: Record<string, boolean> = {};
    level.puzzles.forEach((p) => {
      if (solved[p.id] && p.rewardFlag) flags[p.rewardFlag] = true;
    });
    director.reset();
    introTimers.forEach((t) => window.clearTimeout(t));
    introTimers = [];
    set({
      mode: 'playing',
      levelId: id,
      solved,
      flags,
      inventory,
      journal: get().progress.journal,
      hintsRevealed: {},
      runCollectibles: collectibles,
      startedAt: Date.now(),
      panel: null,
      activePuzzleId: null,
      activeDialogId: null,
      dialogue: null,
      activeItemId: null,
      purple: false,
      energy: 100,
      daily,
      ending: null,
      results: null,
      subtitle: null,
      panicEvent: null,
      visitedZones: [],
      scanResult: null,
    });
    audio.sfx('portal');
    audio.startAmbience(level.key as never);
    audio.startMusic(level.music);
    // intro lines arrive over the first seconds so they feel like the building talking
    level.panicIntro.slice(0, 2).forEach((line, i) => {
      const t = window.setTimeout(() => {
        if (get().mode !== 'playing' || get().levelId !== id) return;
        get().sayLine('PANIC', line, 'panic');
        if (i === 0) audio.sfx('glitch');
      }, 900 + i * 5200);
      introTimers.push(t);
    });
  },

  restartLevel: () => {
    audio.sfx('uiBack');
    get().beginLevel(get().levelId, get().daily);
  },

  exitToMenu: () => {
    audio.sfx('uiBack');
    audio.stopMusic();
    audio.stopAmbience();
    audio.stopVoice();
    introTimers.forEach((t) => window.clearTimeout(t));
    introTimers = [];
    get().persist();
    set({ mode: 'menu', panel: null, activePuzzleId: null, subtitle: null, panicEvent: null, purple: false });
  },

  setMode: (mode) => set({ mode, panel: null }),

  completeLevel: (ending) => {
    const s = get();
    const level = getLevel(s.levelId);
    s.persist();
    const time = Math.max(1, Math.round((Date.now() - s.startedAt) / 1000));
    const hints = Object.values(s.hintsRevealed).reduce((a, b) => a + b, 0);
    const collectibles = s.runCollectibles.length;
    const solved = Object.keys(s.solved).length;
    const score = Math.max(0, Math.round(2000 + collectibles * 300 + solved * 120 - hints * 150 - time * 2));
    const stars = hints === 0 && collectibles >= 2 ? 3 : hints <= 2 ? 2 : 1;
    const result: LevelResult = {
      time,
      hints,
      collectibles,
      solved,
      total: level.puzzles.length,
      score,
      stars,
      date: new Date().toISOString(),
    };
    const progress: Progress = {
      ...s.progress,
      unlocked: Math.min(8, Math.max(s.progress.unlocked, s.levelId + 1)),
      completed: {
        ...s.progress.completed,
        [s.levelId]: {
          ...result,
          score: Math.max(result.score, s.progress.completed[s.levelId]?.score ?? 0),
          stars: Math.max(result.stars, s.progress.completed[s.levelId]?.stars ?? 0),
        },
      },
      collectibles: Array.from(new Set([...s.progress.collectibles, ...s.runCollectibles])),
      inventory: Array.from(new Set([...s.progress.inventory, ...s.inventory])),
      journal: s.journal,
      flags: { ...s.progress.flags, ...s.flags },
      endings: ending ? Array.from(new Set([...s.progress.endings, ending])) : s.progress.endings,
      levelState: {
        ...s.progress.levelState,
        [s.levelId]: { solved: Object.keys(s.solved), inventory: s.inventory, hints, collectibles: s.runCollectibles },
      },
    };
    progress.achievements = [...progress.achievements];
    const unlock = (id: string) => {
      if (!progress.achievements.includes(id)) progress.achievements.push(id);
    };
    const achByLevel = ['first-step', 'encore', 'read-it', 'lost-luggage', 'fan-service', 'lab-rat', 'sysadmin', 'the-exit-lies'];
    unlock(achByLevel[s.levelId - 1] ?? 'the-exit-lies');
    if (progress.collectibles.length >= 10) unlock('collector');
    if (hints === 0 && s.daily !== true) unlock('no-hints');
    if (s.flags['used-purple-secret']) unlock('unseen');
    if (progress.endings.length >= 3) unlock('all-endings');
    progress.endings = Array.from(new Set(progress.endings));
    progress.achievements = Array.from(new Set(progress.achievements));
    saveProgress(progress);
    audio.stopMusic();
    audio.sfx('success');
    audio.startMusic({ scale: [0, 4, 7, 11], root: 72, tempo: 70, mood: 'ambient', pad: 'airy' });
    set({
      progress,
      mode: 'results',
      results: result,
      ending: ending ?? null,
      panel: null,
      subtitle: null,
      panicEvent: null,
      purple: false,
      energy: 100,
    });
    window.setTimeout(() => {
      get().sayLine('PANIC', level.exitLine, 'panic');
    }, 1200);
  },

  interact: (def) => {
    const s = get();
    if (s.mode !== 'playing') return;
    const level = getLevel(s.levelId);
    if (def.requires && !checkRequires(s, def.requires)) {
      s.sayPanic('blockedExit', { custom: 'Not yet. There are still questions in this room that you have not answered.' });
      audio.sfx('fail');
      return;
    }
    if (def.kind === 'pickup' || def.kind === 'artifact') {
      if (s.flags['taken:' + def.id]) return;
      if (def.kind === 'pickup' && def.itemId) {
        s.addItem(def.itemId);
        audio.sfx('pickup');
        s.notify(`Acquired: ${ITEMS[def.itemId]?.name ?? 'Object'}`);
        if (Math.random() < 0.35) s.sayPanic('pickup');
      } else {
        const id = def.id;
        set((st) => ({
          runCollectibles: Array.from(new Set([...st.runCollectibles, id])),
          progress: { ...st.progress, collectibles: Array.from(new Set([...st.progress.collectibles, id])) },
        }));
        audio.sfx('success');
        s.notify('Purple artifact recovered');
        s.sayLine('PANIC', panicLine('secret'), 'panic');
      }
      set((st) => ({ flags: { ...st.flags, ['taken:' + def.id]: true } }));
      if (def.clue) addJournal(set, get, def.clue);
      audio.playAt('chime', def.pos, { pos: [0, 1.6, 0] });
      get().persist();
      return;
    }
    if (def.kind === 'puzzle' && def.puzzleId) {
      if (s.solved[def.puzzleId]) {
        s.notify('Already solved');
        return;
      }
      s.openPuzzle(def.puzzleId);
      return;
    }
    if (def.kind === 'npc' && def.dialogId) {
      audio.sfx('ui');
      s.openDialog(def.dialogId);
      return;
    }
    if (def.kind === 'recharge') {
      s.setEnergy(100);
      audio.sfx('energy');
      s.notify('Purple reserves recharged');
      return;
    }
    if (def.kind === 'phone') {
      s.openPanel('phone');
      s.sayPanic('phone');
      return;
    }
    if (def.kind === 'qr') {
      s.openPanel('phone');
      s.setPhoneTab('qr');
      s.notify('Point the phone camera at the code');
      return;
    }
    if (def.kind === 'exit') {
      const total = level.puzzles.length;
      const done = level.puzzles.filter((p) => s.solved[p.id]).length;
      if (done >= total) {
        audio.sfx('unlock');
        if (s.levelId === 8) {
          s.openPuzzle('l8-final');
        } else {
          s.completeLevel();
        }
      } else {
        audio.sfx('fail');
        const remaining = total - done;
        s.sayPanic('blockedExit', {
          custom: `The exit is locked. ${remaining} unanswered question${remaining === 1 ? '' : 's'} stand between you and the door. The door is also decorative.`,
        });
      }
      return;
    }
    if (def.kind === 'switch' || def.kind === 'door') {
      audio.sfx('unlock');
      s.notify(def.label);
      return;
    }
    // inspect / note
    audio.sfx('paper');
    if (def.clue) {
      addJournal(set, get, def.clue);
      s.sayLine('YOU', def.clue, 'system');
    } else if (def.hint) {
      s.sayLine('YOU', def.hint, 'system');
    } else {
      s.notify(def.label);
    }
  },

  openPuzzle: (id) => {
    set({ activePuzzleId: id, puzzleOpenedAt: Date.now(), panel: null, purple: false });
    audio.sfx('puzzle');
  },

  closePuzzle: () => {
    set({ activePuzzleId: null });
    audio.sfx('uiBack');
  },

  submitPuzzle: (id, answer) => {
    const s = get();
    const level = getLevel(s.levelId);
    const puzzle = level.puzzles.find((p) => p.id === id);
    if (!puzzle) return false;
    if (!answerIsCorrect(puzzle, answer)) {
      audio.sfx('fail');
      s.sayPanic('wrong');
      return false;
    }
    const fast = Date.now() - s.puzzleOpenedAt < 14000 && Object.keys(s.hintsRevealed).length === 0;
    set((st) => ({
      solved: { ...st.solved, [id]: true },
      flags: { ...st.flags, [id]: true, ...(puzzle.rewardFlag ? { [puzzle.rewardFlag]: true } : {}) },
      activePuzzleId: null,
    }));
    if (puzzle.rewardItem) get().addItem(puzzle.rewardItem);
    addJournal(set, get, puzzle.successText);
    if (puzzle.purpleClue) addJournal(set, get, 'Purple trace: ' + puzzle.purpleClue);
    audio.sfx('success');
    if (puzzle.panicSolved) {
      s.sayLine('PANIC', puzzle.panicSolved, 'panic');
    } else {
      s.sayPanic('solved', { force: true });
    }
    if (puzzle.id === 'l8-final') {
      const end = String(answer);
      set({ ending: end });
      window.setTimeout(() => get().completeLevel(end), 1600);
      return true;
    }
    if (level.panicEvent && level.panicEvent.afterPuzzle === id) {
      window.setTimeout(() => {
        if (get().mode !== 'playing') return;
        set({ panicEvent: level.panicEvent! });
        audio.sfx('glitch');
        window.setTimeout(() => {
          if (get().panicEvent) {
            get().sayLine('PANIC', level.panicEvent!.text, 'panic');
          }
        }, 900);
      }, 1100);
    }
    get().persist();
    return true;
  },

  revealHint: (id) => {
    const s = get();
    const current = s.hintsRevealed[id] ?? 0;
    if (current >= 3) return;
    set({ hintsRevealed: { ...s.hintsRevealed, [id]: current + 1 } });
    audio.sfx('hint');
    s.sayPanic('hint');
  },

  togglePurple: () => {
    const s = get();
    if (s.purple) {
      set({ purple: false });
      if (purpleTimer) window.clearTimeout(purpleTimer);
      return;
    }
    if (s.energy < 12) {
      audio.sfx('fail');
      s.sayPanic('lowEnergy');
      // small flash so the player understands their reserves
      set({ energy: Math.max(0, s.energy) });
      return;
    }
    audio.sfx('energy');
    set({ purple: true, flags: { ...s.flags, 'used-purple': true } });
    if (purpleTimer) window.clearTimeout(purpleTimer);
    purpleTimer = window.setTimeout(() => set({ purple: false }), 12000);
    if (!s.flags['purple-hinted']) {
      set((st) => ({ flags: { ...st.flags, 'purple-hinted': true } }));
      s.notify('Purple vision: hidden writing and concealed objects are visible');
    }
    if (Math.random() < 0.5) s.sayPanic('secret');
  },

  setEnergy: (v) => set({ energy: Math.max(0, Math.min(100, v)) }),

  openDialog: (id) => {
    const level = getLevel(get().levelId);
    const d = level.dialogues.find((x) => x.id === id);
    if (!d) return;
    set({
      activeDialogId: id,
      dialogue: { id, lines: d.intro, index: 0, questions: false },
      panel: null,
      purple: false,
    });
    audio.sfx('paper');
    const line = d.intro[0];
    if (line) {
      get().applyLine(line);
      get().sayLine(line.speaker, line.text, 'npc');
    }
  },

  advanceDialog: () => {
    const s = get();
    if (!s.dialogue) return;
    const level = getLevel(s.levelId);
    const def = level.dialogues.find((d) => d.id === s.dialogue!.id);
    if (!def) return;
    const nextIndex = s.dialogue.index + 1;
    if (nextIndex < s.dialogue.lines.length) {
      const line = s.dialogue.lines[nextIndex];
      set({ dialogue: { ...s.dialogue, index: nextIndex } });
      s.applyLine(line);
      s.sayLine(line.speaker, line.text, 'npc');
      audio.sfx('ui');
      return;
    }
    if (!s.dialogue.questions) {
      if (s.dialogue.returnToQuestions) {
        set({ dialogue: { ...s.dialogue, questions: true, index: -1, returnToQuestions: false, lines: [] } });
        audio.sfx('ui');
        return;
      }
      if (def.questions?.length) {
        set({ dialogue: { ...s.dialogue, questions: true, index: -1 } });
        audio.sfx('ui');
      } else {
        s.closeDialog();
      }
      return;
    }
    s.closeDialog();
  },

  askQuestion: (index) => {
    const s = get();
    if (!s.dialogue) return;
    const level = getLevel(s.levelId);
    const def = level.dialogues.find((d) => d.id === s.dialogue!.id);
    const q = def?.questions?.[index];
    if (!q) return;
    set({
      dialogue: { id: s.dialogue.id, lines: q.lines, index: 0, questions: false, returnToQuestions: true },
    });
    q.lines.forEach((line) => s.applyLine(line));
    const line = q.lines[0];
    if (line) s.sayLine(line.speaker, line.text, 'npc');
    audio.sfx('ui');
  },

  applyLine: (line) => {
    const s = get();
    if (line.flag) set((st) => ({ flags: { ...st.flags, [line.flag!]: true } }));
    if (line.clue) addJournal(set, get, line.clue);
    if (line.speaker && line.text) {
      set((st) => ({
        progress: {
          ...st.progress,
          flags: line.flag ? { ...st.progress.flags, [line.flag]: true } : st.progress.flags,
        },
      }));
    }
    if (s.settings.voice && s.audioReady) {
      audio.speak(line.text, { pitch: line.speaker === 'PANIC' ? 0.6 : 1.02, rate: line.speaker === 'PANIC' ? 0.92 : 1 });
    }
    get().persist();
  },

  closeDialog: () => set({ activeDialogId: null, dialogue: null }),

  openInspect: (itemId) => {
    set({ activeItemId: itemId, panel: null });
    audio.sfx('paper');
  },

  closeInspect: () => {
    set({ activeItemId: null });
    audio.sfx('uiBack');
  },

  combineItems: (a, b) => {
    if (a === b) return false;
    const recipe = COMBINE_RECIPES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a));
    const s = get();
    if (!recipe) {
      audio.sfx('fail');
      s.sayPanic('combineFail');
      return false;
    }
    set((st) => ({
      inventory: Array.from(new Set([...st.inventory.filter((i) => i !== a && i !== b), recipe.result])),
    }));
    audio.sfx('unlock');
    s.notify(`Combined: ${ITEMS[recipe.result]?.name ?? 'New object'}`);
    s.sayLine('PANIC', recipe.text, 'panic');
    if (recipe.result === 'coreKey') set((st) => ({ flags: { ...st.flags, 'core-key': true } }));
    get().persist();
    return true;
  },

  dropItem: (id) => {
    const s = get();
    if (STARTING_ITEMS.includes(id)) return;
    set({ inventory: s.inventory.filter((i) => i !== id), activeItemId: null });
    audio.sfx('drop');
    s.notify(`Dropped ${ITEMS[id]?.name ?? 'item'}`);
    get().persist();
  },

  addItem: (id) => {
    set((st) => ({
      inventory: Array.from(new Set([...st.inventory, id])),
      progress: { ...st.progress, inventory: Array.from(new Set([...st.progress.inventory, id])) },
    }));
  },

  solveInstant: (id) => {
    // developer helper used by the visible "test mode" toggle only
    const level = getLevel(get().levelId);
    const p = level.puzzles.find((x) => x.id === id);
    if (!p) return;
    let answer: unknown = p.solution;
    if (p.type === 'keypad') answer = p.code;
    else if (p.type === 'grid') answer = p.target;
    else if (p.type === 'sliders') answer = p.targetValues;
    else if (p.type === 'wheel') answer = ((p.solution as number[] | undefined) ?? []).map((i) => p.options?.[i]?.id);
    else if (p.type === 'choice' && p.allowAny) answer = 'truth';
    get().submitPuzzle(id, answer);
  },

  openPanel: (panel) => {
    set({ panel, purple: false });
    audio.sfx('ui');
  },
  closePanel: () => {
    set({ panel: null });
    audio.sfx('uiBack');
  },
  setPhoneTab: (tab) => {
    set({ phoneTab: tab });
    audio.sfx('ui');
  },

  updateSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    audio.setVolumes(settings);
    if (patch.voice === false) audio.stopVoice();
    saveSettings(settings);
  },

  sayPanic: (category, opts) => {
    const line = director.say(category, { force: opts?.force, custom: opts?.custom });
    if (!line) return;
    get().sayLine('PANIC', line, 'panic');
    if (get().settings.voice && get().audioReady) {
      audio.speak(line, { pitch: 0.58, rate: 0.92 });
    }
    audio.duckForVoice(true);
    window.setTimeout(() => audio.duckForVoice(false), Math.min(9000, 1200 + line.length * 55));
  },

  sayLine: (speaker, text, tone = 'npc') => {
    set({ subtitle: { speaker, text, at: Date.now(), tone } });
    const token = text;
    window.setTimeout(() => {
      if (get().subtitle?.text === token) set({ subtitle: null });
    }, Math.max(4200, Math.min(11000, 1400 + text.length * 62)));
  },

  notify: (text) => {
    set({ toast: text });
    window.setTimeout(() => {
      if (get().toast === text) set({ toast: null });
    }, 2600);
  },

  dismissEvent: () => set({ panicEvent: null }),

  scanQR: (code) => {
    const s = get();
    if (s.solved['l7-qr'] && code === '08') {
      s.notify('Channel 08 already open');
      return;
    }
    if (s.levelId === 7 && code === '08') {
      set({ scanResult: 'CHANNEL 08 — LIVE' });
      s.notify('Channel 08 located. Open the QR puzzle at the server block.');
      audio.sfx('unlock');
      set((st) => ({ flags: { ...st.flags, 'qr-scanned': true } }));
      if (Math.random() < 0.7) s.sayPanic('secret', { custom: 'You scanned a server with a phone. It scanned you back.' });
    } else if (code === '04') {
      set({ scanResult: 'ASSET 04 — RACK 04' });
      s.notify('Asset label: rack 04');
      audio.sfx('ui');
    } else if (code === '84') {
      set({ scanResult: 'DEAD LINK — 1984' });
      s.notify('Dead link. The page is from 1984.');
      audio.sfx('ui');
    } else {
      set({ scanResult: 'NO SIGNAL' });
      audio.sfx('fail');
    }
  },

  visitZone: (name) => {
    set((st) => (st.visitedZones.includes(name) ? st : { visitedZones: [...st.visitedZones, name] }));
  },

  persist: () => {
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      const s = get();
      if (s.mode === 'boot' || s.mode === 'menu') {
        saveProgress(s.progress);
        return;
      }
      if (!s.hydrated) return;
      const levelId = s.levelId;
      const hints = Object.values(s.hintsRevealed).reduce((a, b) => a + b, 0);
      const progress: Progress = {
        ...s.progress,
        inventory: Array.from(new Set([...s.progress.inventory, ...s.inventory])),
        journal: s.journal,
        flags: { ...s.progress.flags, ...s.flags },
        collectibles: Array.from(new Set([...s.progress.collectibles, ...s.runCollectibles])),
        levelState: {
          ...s.progress.levelState,
          [levelId]: {
            solved: Object.keys(s.solved),
            inventory: s.inventory,
            hints,
            collectibles: s.runCollectibles,
          },
        },
      };
      saveProgress(progress);
    }, 450);
  },

  resetAllProgress: async () => {
    await resetSave();
    set({
      progress: emptyProgress(),
      inventory: [...STARTING_ITEMS],
      journal: [],
      flags: {},
      solved: {},
      hintsRevealed: {},
      runCollectibles: [],
      ending: null,
      results: null,
      mode: 'menu',
      levelId: 1,
    });
  },
}));

function addJournal(set: (partial: Partial<GameState> | ((s: GameState) => Partial<GameState>)) => void, get: () => GameState, text: string) {
  const existing = get().journal;
  if (existing.includes(text)) return;
  const journal = [...existing, text].slice(-80);
  set((s) => ({ journal, progress: { ...s.progress, journal } }));
}

export function checkRequires(s: GameState, requires: string): boolean {
  return requires.split(',').every((req) => {
    const key = req.trim();
    return s.inventory.includes(key) || !!s.flags[key] || !!s.solved[key] || !!s.progress.flags[key];
  });
}

export const ACHIEVEMENT_LIST = ACHIEVEMENTS;
