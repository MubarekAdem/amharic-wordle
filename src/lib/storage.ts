export type GameMode = 'daily' | 'practice';
export type KeyboardMode = 'fyn-geez' | 'fidel-grid';
export type ThemePreference = 'system' | 'light' | 'dark';

export interface WordleSettings {
  theme: ThemePreference;
  keyboardMode: KeyboardMode;
  foldHomophones: boolean;
  showFamilyHint: boolean;
  showHomophoneKeys: boolean;
  strictDictionary: boolean;
}

export interface WordleStats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  /** Wins on guess 1..6 */
  distribution: [number, number, number, number, number, number];
}

export interface SavedDailyState {
  dateKey: string;
  length: 3 | 4 | 5;
  guesses: string[];
  status: 'playing' | 'won' | 'lost';
}

const KEYS = {
  settings: 'amharic-wordle:settings:v1',
  stats: 'amharic-wordle:stats:v1',
  daily: (length: 3 | 4 | 5) => `amharic-wordle:daily:${length}:v1`,
};

export const DEFAULT_SETTINGS: WordleSettings = {
  theme: 'system',
  keyboardMode: 'fyn-geez',
  foldHomophones: true,
  showFamilyHint: true,
  showHomophoneKeys: false,
  strictDictionary: false,
};

export const DEFAULT_STATS: WordleStats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0],
};

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadSettings(): WordleSettings {
  if (!canUseStorage()) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: WordleSettings): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function loadStats(): WordleStats {
  if (!canUseStorage()) return DEFAULT_STATS;
  try {
    const raw = window.localStorage.getItem(KEYS.stats);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATS,
      ...parsed,
      distribution: Array.isArray(parsed.distribution) && parsed.distribution.length === 6
        ? parsed.distribution
        : DEFAULT_STATS.distribution,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: WordleStats): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(KEYS.stats, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function loadDailyState(length: 3 | 4 | 5): SavedDailyState | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(KEYS.daily(length));
    if (!raw) return null;
    return JSON.parse(raw) as SavedDailyState;
  } catch {
    return null;
  }
}

export function saveDailyState(state: SavedDailyState): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(KEYS.daily(state.length), JSON.stringify(state));
  } catch {
    // ignore
  }
}
