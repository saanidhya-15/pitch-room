import { LeaderboardEntry } from './types';

const LEADERBOARD_KEY = 'pitch_room_leaderboard_v3';
const FUND_NAME_KEY = 'pitch_room_fund_name_v1';
const FIRST_RUN_DONE_KEY = 'pitch_room_first_run_done_v1';
const MAX_ENTRIES = 10;
export const DEFAULT_FUND_NAME = 'Pixel Capital';

export type FirstRunTipId = 'pitch' | 'rival' | 'news';

export function isFirstRunActive(): boolean {
  try {
    return window.localStorage.getItem(FIRST_RUN_DONE_KEY) !== '1';
  } catch {
    return false;
  }
}

export function markFirstRunCompleted(): void {
  try {
    window.localStorage.setItem(FIRST_RUN_DONE_KEY, '1');
  } catch {
    // Ignore storage restrictions
  }
}

export function loadFundName(): string {
  try {
    const stored = window.localStorage.getItem(FUND_NAME_KEY);
    if (!stored) return DEFAULT_FUND_NAME;
    const cleaned = stored.trim().slice(0, 24);
    return cleaned || DEFAULT_FUND_NAME;
  } catch {
    return DEFAULT_FUND_NAME;
  }
}

export function saveFundName(name: string): string {
  const cleaned = name.trim().slice(0, 24) || DEFAULT_FUND_NAME;
  try {
    window.localStorage.setItem(FUND_NAME_KEY, cleaned);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
  return cleaned;
}

const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [
  { name: 'MONSOON CAPITAL', irrPct: 28.4, moic: 3.6, rating: 'Top Quartile Sniper', date: '2026-11' },
  { name: 'BANYAN VENTURES', irrPct: 19.2, moic: 2.5, rating: 'Top Quartile Price Hawk', date: '2026-10' },
  { name: 'INDUS SEED', irrPct: 11.4, moic: 1.7, rating: 'Survivor Founder Whisperer', date: '2026-09' },
];

function sanitizeEntries(raw: unknown): LeaderboardEntry[] {
  if (!Array.isArray(raw)) return [...DEFAULT_LEADERBOARD];
  const valid = raw
    .filter(
      (e): e is LeaderboardEntry =>
        Boolean(e) &&
        typeof e === 'object' &&
        typeof (e as LeaderboardEntry).name === 'string' &&
        Number.isFinite((e as LeaderboardEntry).irrPct) &&
        Number.isFinite((e as LeaderboardEntry).moic),
    )
    .sort((a, b) => b.irrPct - a.irrPct)
    .slice(0, MAX_ENTRIES);
  return valid.length > 0 ? valid : [...DEFAULT_LEADERBOARD];
}

export async function loadLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const stored = window.localStorage.getItem(LEADERBOARD_KEY);
    if (!stored) return [...DEFAULT_LEADERBOARD];
    const parsed: unknown = JSON.parse(stored);
    return sanitizeEntries(parsed);
  } catch {
    return [...DEFAULT_LEADERBOARD];
  }
}

export async function saveLeaderboardEntry(
  entry: LeaderboardEntry,
): Promise<LeaderboardEntry[]> {
  const current = await loadLeaderboard();
  const cleanName = entry.name.trim().slice(0, 24) || DEFAULT_FUND_NAME;
  const next: LeaderboardEntry[] = [
    ...current,
    { ...entry, name: cleanName.toUpperCase() },
  ]
    .sort((a, b) => b.irrPct - a.irrPct)
    .slice(0, MAX_ENTRIES);

  try {
    window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
  return next;
}
