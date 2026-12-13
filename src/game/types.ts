/** Core shared types for PURPLE PANIC. */

export type Vec3 = [number, number, number];

export type MaterialKey =
  | 'wood'
  | 'darkwood'
  | 'carpet'
  | 'marble'
  | 'concrete'
  | 'metal'
  | 'fabric'
  | 'paper'
  | 'glass'
  | 'tile'
  | 'stone'
  | 'screen'
  | 'gold'
  | 'void';

export interface SolidDef {
  kind: 'solid';
  pos: Vec3;
  size: Vec3;
  rotY?: number;
  mat: MaterialKey;
  color?: string;
  collide?: boolean;
  /** optional emissive strip / glow */
  emissive?: string;
  emissiveIntensity?: number;
  castShadow?: boolean;
  hidden?: boolean;
  layer?: number;
}

export interface PropDef {
  kind: 'prop';
  type: PropType;
  pos: Vec3;
  rotY?: number;
  scale?: number;
  color?: string;
  variant?: number;
  hidden?: boolean;
  layer?: number;
}

export type PropType =
  | 'desk'
  | 'reception'
  | 'shelf'
  | 'bookshelfTall'
  | 'sofa'
  | 'armchair'
  | 'chair'
  | 'table'
  | 'roundTable'
  | 'lamp'
  | 'chandelier'
  | 'plant'
  | 'crate'
  | 'suitcase'
  | 'trunk'
  | 'poster'
  | 'painting'
  | 'rug'
  | 'screen'
  | 'terminal'
  | 'console'
  | 'speaker'
  | 'truss'
  | 'stage'
  | 'crowd'
  | 'bed'
  | 'cabinet'
  | 'locker'
  | 'bench'
  | 'counter'
  | 'luggageBelt'
  | 'departureBoard'
  | 'gate'
  | 'stall'
  | 'barrel'
  | 'pipe'
  | 'machine'
  | 'tank'
  | 'serverRack'
  | 'pillar'
  | 'stairs'
  | 'rail'
  | 'mirror'
  | 'clock'
  | 'fireplace'
  | 'chandelierSmall'
  | 'phoneBooth'
  | 'decor'
  | 'sconce'
  | 'elevatorDoor'
  | 'exitSign';

export interface LightDef {
  type: 'point' | 'spot' | 'area';
  pos: Vec3;
  color: string;
  intensity: number;
  distance?: number;
  flicker?: boolean;
  target?: Vec3;
  angle?: number;
}

export interface ZoneDef {
  id: string;
  name: string;
  x: number;
  z: number;
  w: number;
  d: number;
}

export type InteractKind =
  | 'pickup'
  | 'inspect'
  | 'puzzle'
  | 'door'
  | 'exit'
  | 'artifact'
  | 'npc'
  | 'switch'
  | 'qr'
  | 'recharge'
  | 'phone'
  | 'note'
  | 'break'
  | 'ledger'
  | 'museum'
  | 'call'
  | 'photo';

export interface InteractableDef {
  id: string;
  kind: InteractKind;
  pos: Vec3;
  label: string;
  hint?: string;
  rotY?: number;
  hidden?: boolean;
  itemId?: string;
  puzzleId?: string;
  dialogId?: string;
  /** requires this flag or item before it answers */
  requires?: string;
  /** journal clue added the first time this is used */
  clue?: string;
  /** visual model used in the world */
  visual?:
    | 'npc'
    | 'phone'
    | 'key'
    | 'poster'
    | 'book'
    | 'bottle'
    | 'ticket'
    | 'pass'
    | 'card'
    | 'artifact'
    | 'console'
    | 'terminal'
    | 'door'
    | 'switch'
    | 'crystal'
    | 'qr'
    | 'note'
    | 'exit'
    | 'record'
    | 'recharge';
  /** set by generator: interaction radius */
  radius?: number;
  /** zone for minimap */
  zone?: string;
  /** a decorative exit that sends the player back */
  fake?: boolean;
  /** hidden until the flashlight or purple vision reveals it */
  shadow?: boolean;
}

export type PuzzleType = 'keypad' | 'sequence' | 'grid' | 'choice' | 'sliders' | 'wheel';

export interface PuzzleDef {
  id: string;
  type: PuzzleType;
  title: string;
  subtitle: string;
  prompt: string;
  /** keypad code (digits) */
  code?: string;
  /** sequence solution indexes, or a choice option id */
  solution?: number[] | string;
  options?: { id: string; label: string; desc?: string; tone?: number; color?: string }[];
  gridW?: number;
  gridH?: number;
  target?: boolean[];
  channels?: { label: string; color: string; unit?: string }[];
  targetValues?: number[];
  order?: string[];
  /** any option counts as correct (used by the final ending choice) */
  allowAny?: boolean;
  /** screen goes dark; a sound cue reveals the options */
  blackout?: boolean;
  hints: [string, string, string];
  successText: string;
  failText?: string;
  rewardItem?: string;
  rewardFlag?: string;
  /** extra clue text revealed by the purple ability */
  purpleClue?: string;
  panicSolved?: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  /** adds a journal clue */
  clue?: string;
  flag?: string;
}

export interface DialogueDef {
  id: string;
  speaker: string;
  intro: DialogueLine[];
  questions?: { label: string; lines: DialogueLine[] }[];
  outro?: DialogueLine[];
}

export interface CollectibleDef {
  id: string;
  pos: Vec3;
  zone: string;
  hint: string;
}

export interface LevelSpec {
  id: number;
  key: string;
  name: string;
  tagline: string;
  brief: string;
  objective: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  palette: {
    fog: string;
    fogDensity: number;
    ambient: string;
    keyLight: string;
    accent: string;
    secondary: string;
  };
  music: {
    scale: number[];
    root: number;
    tempo: number;
    mood: 'lounge' | 'electronic' | 'orchestral' | 'industrial' | 'ambient' | 'euphoric';
    pad: 'warm' | 'cold' | 'airy' | 'dark';
  };
  spawn: Vec3;
  spawnYaw: number;
  puzzles: PuzzleDef[];
  collectibles: CollectibleDef[];
  dialogues: DialogueDef[];
  build: (b: BuilderApi) => void;
  panicIntro: string[];
  panicEvent?: { afterPuzzle: string; title: string; text: string; kind: PanicEventKind };
  exitLine: string;
  completionTitle: string;
  completionText: string;
  tips: string[];
}

export interface BuilderApi {
  solid(
    pos: Vec3,
    size: Vec3,
    mat: MaterialKey,
    opts?: Partial<Pick<SolidDef, 'color' | 'collide' | 'emissive' | 'emissiveIntensity' | 'rotY' | 'castShadow' | 'hidden' | 'layer'>>,
  ): void;
  prop(type: PropType, pos: Vec3, rotY?: number, opts?: { color?: string; scale?: number; variant?: number; hidden?: boolean; layer?: number }): void;
  light(light: LightDef): void;
  interact(def: InteractableDef): void;
  zone(zone: ZoneDef): void;
  room(opts: {
    x: number;
    z: number;
    w: number;
    d: number;
    h?: number;
    floor?: MaterialKey;
    floorColor?: string;
    walls?: MaterialKey;
    wallColor?: string;
    ceiling?: boolean;
    /** doorways: side + offset + width */
    doors?: { side: 'n' | 's' | 'e' | 'w'; at: number; width?: number; height?: number }[];
    zone?: string;
  }): void;
  wall(x1: number, z1: number, x2: number, z2: number, h: number, mat: MaterialKey, color?: string): void;
}

export type PanicEventKind =
  | 'elevator'
  | 'crowd'
  | 'books'
  | 'screens'
  | 'voices'
  | 'gravity'
  | 'phone'
  | 'transform';

export type Settings = {
  graphics: 'low' | 'medium' | 'high';
  fov: number;
  sensitivity: number;
  invertY: boolean;
  reduceMotion: boolean;
  headBob: number;
  master: number;
  music: number;
  sfx: number;
  dialogue: number;
  ambient: number;
  subtitles: boolean;
  voice: boolean;
  mobileLookSensitivity: number;
  highContrast: boolean;
  mic: boolean;
};

export interface LevelResult {
  time: number;
  hints: number;
  collectibles: number;
  solved: number;
  total: number;
  score: number;
  stars: number;
  date: string;
}

export interface Progress {
  unlocked: number;
  completed: Record<number, LevelResult>;
  collectibles: string[];
  achievements: string[];
  inventory: string[];
  journal: string[];
  flags: Record<string, boolean>;
  endings: string[];
  levelState: Record<number, { solved: string[]; inventory: string[]; hints: number; collectibles: string[] }>;
}
