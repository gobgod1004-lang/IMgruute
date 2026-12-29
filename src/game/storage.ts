import type {SavedRecords} from './types';

const STORAGE_KEY = 'poop-sorting-records-v1';

const DEFAULT_RECORDS: SavedRecords = {
  bestTimed: 0,
  bestEndless: 0,
  bestCombo: 0,
  totalSorted: 0,
  muted: false,
};

export function loadRecords(): SavedRecords {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {...DEFAULT_RECORDS};
    const parsed = JSON.parse(raw) as Partial<SavedRecords>;
    return {
      bestTimed: typeof parsed.bestTimed === 'number' ? parsed.bestTimed : 0,
      bestEndless: typeof parsed.bestEndless === 'number' ? parsed.bestEndless : 0,
      bestCombo: typeof parsed.bestCombo === 'number' ? parsed.bestCombo : 0,
      totalSorted: typeof parsed.totalSorted === 'number' ? parsed.totalSorted : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return {...DEFAULT_RECORDS};
  }
}

export function saveRecords(records: SavedRecords): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}
