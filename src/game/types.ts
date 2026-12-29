export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type GameMode = 'TIMED' | 'ENDLESS';

export type BinType = 'COMPOST' | 'TOILET' | 'TRASH';

export type ItemId =
  | 'cow_dung'
  | 'horse_dung'
  | 'rabbit_pellet'
  | 'sheep_dung'
  | 'classic_poop'
  | 'dog_poop'
  | 'baby_poop'
  | 'runny_poop'
  | 'poop_bag'
  | 'diaper'
  | 'cat_litter'
  | 'pee_pad'
  | 'golden_poop';

export interface ItemDef {
  id: ItemId;
  name: string;
  bin: BinType | 'ANY';
  hint: string;
  tier: 1 | 2 | 3;
  points: number;
}

export interface QueuedItem {
  uid: number;
  def: ItemDef;
  spawnedAt: number;
}

export interface FlyingItem {
  uid: number;
  def: ItemDef;
  targetBin: BinType;
  isCorrect: boolean;
  startX: number;
  startY: number;
  fx: number;
  fy: number;
  frot: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  tx: string;
  ty: string;
  rot: string;
  color: string;
  size: number;
  shape: 'circle' | 'square' | 'diamond';
}

export interface FloatingText {
  id: number;
  text: string;
  subText?: string;
  x: number;
  y: number;
  color: string;
}

export interface BinMeta {
  type: BinType;
  label: string;
  shortRule: string;
  keyHint: string;
  altKey: string;
  accent: string;
  dark: string;
  soft: string;
  border: string;
}

export interface SavedRecords {
  bestTimed: number;
  bestEndless: number;
  bestCombo: number;
  totalSorted: number;
  muted: boolean;
}

export interface RoundSummary {
  score: number;
  mode: GameMode;
  sortedCount: number;
  correctCount: number;
  wrongCount: number;
  bestCombo: number;
  goldenCount: number;
  accuracy: number;
  isNewBest: boolean;
  previousBest: number;
  missedItems: ItemId[];
}
