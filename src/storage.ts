import { LeaderboardEntry } from './types';

const LEADERBOARD_KEY = 'pitch_room_leaderboard_usd_v1';
const LEGACY_LEADERBOARD_KEY = 'pitch_room_leaderboard_v3';
const FUND_NAME_KEY = 'pitch_room_fund_name_v1';
const PLAYER_ID_KEY = 'pitch_room_player_id_v1';
const FIRST_RUN_DONE_KEY = 'pitch_room_first_run_done_v1';
const FIRST_HOT_DEAL_SEEN_KEY = 'pitch_room_first_hot_deal_seen_v1';
const MAX_ENTRIES = 10;
export const DEFAULT_FUND_NAME = 'Pixel Capital';

const PLAYER_ID_PATTERN = /^[a-zA-Z0-9_-]{8,64}$/;
let cachedPlayerId: string | null = null;

function generatePlayerId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback below if randomUUID is unavailable
  }
  const randPart = () => Math.random().toString(36).slice(2, 10);
  return `p_${Date.now().toString(36)}_${randPart()}${randPart()}`;
}

export function getOrCreatePlayerId(): string {
  if (cachedPlayerId) return cachedPlayerId;
  try {
    const stored = window.localStorage.getItem(PLAYER_ID_KEY)?.trim();
    if (stored && PLAYER_ID_PATTERN.test(stored)) {
      cachedPlayerId = stored;
      return stored;
    }
  } catch {
    // Ignore storage restrictions
  }

  const created = generatePlayerId();
  cachedPlayerId = created;
  try {
    window.localStorage.setItem(PLAYER_ID_KEY, created);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
  return created;
}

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

export function hasSeenFirstHotDealPopup(): boolean {
  try {
    return window.localStorage.getItem(FIRST_HOT_DEAL_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markFirstHotDealPopupSeen(): void {
  try {
    window.localStorage.setItem(FIRST_HOT_DEAL_SEEN_KEY, '1');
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

const DEFAULT_LEADERBOARD: LeaderboardEntry[] = [];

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
  return valid;
}

export async function loadLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    window.localStorage.removeItem(LEGACY_LEADERBOARD_KEY);
    const stored = window.localStorage.getItem(LEADERBOARD_KEY);
    if (!stored) return [...DEFAULT_LEADERBOARD];
    const parsed: unknown = JSON.parse(stored);
    return sanitizeEntries(parsed);
  } catch {
    return [...DEFAULT_LEADERBOARD];
  }
}

const RECENT_RUNS_KEY = 'pitch_room_recent_runs_v1';
const MAX_RECENT_RUNS = 2;

export function loadRecentSeenDealIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(RECENT_RUNS_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const result = new Set<string>();
    for (const run of parsed.slice(-MAX_RECENT_RUNS)) {
      if (!Array.isArray(run)) continue;
      for (const id of run) {
        if (typeof id === 'string' && id) {
          result.add(id);
        }
      }
    }
    return result;
  } catch {
    return new Set();
  }
}

export function recordSeenDealIds(dealIds: string[]): void {
  const cleaned = Array.from(new Set(dealIds.filter((id) => typeof id === 'string' && id.length > 0)));
  if (cleaned.length === 0) return;
  try {
    const raw = window.localStorage.getItem(RECENT_RUNS_KEY);
    let history: string[][] = [];
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        history = parsed.filter((r): r is string[] => Array.isArray(r));
      }
    }
    history.push(cleaned);
    const trimmed = history.slice(-MAX_RECENT_RUNS);
    window.localStorage.setItem(RECENT_RUNS_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota or private-mode restrictions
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
