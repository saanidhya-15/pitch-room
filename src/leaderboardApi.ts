import {
  FundMode,
  GlobalLeaderboardEntry,
  GlobalLeaderboardResponse,
  SubmitGlobalRunPayload,
  SubmitGlobalRunResponse,
} from './types';

const API_BASE = '/api/leaderboard';
const REQUEST_TIMEOUT_MS = 5000;

async function fetchWithTimeout(
  url: string,
  init?: RequestInit,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

function isValidEntry(raw: unknown): raw is GlobalLeaderboardEntry {
  if (!raw || typeof raw !== 'object') return false;
  const e = raw as Record<string, unknown>;
  return (
    typeof e.id === 'string' &&
    typeof e.fundName === 'string' &&
    typeof e.irr === 'number' &&
    Number.isFinite(e.irr) &&
    typeof e.moic === 'number' &&
    Number.isFinite(e.moic) &&
    typeof e.archetype === 'string' &&
    (e.mode === 'quick' || e.mode === 'full')
  );
}

/**
 * Fetches the top 50 global runs for the given mode.
 * Returns null if the server cannot be reached or returns a non-JSON / error response.
 */
export async function fetchGlobalLeaderboard(
  mode: FundMode,
): Promise<GlobalLeaderboardResponse | null> {
  try {
    const res = await fetchWithTimeout(
      `${API_BASE}?mode=${encodeURIComponent(mode)}`,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      },
    );
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;

    const data: unknown = await res.json();
    if (!data || typeof data !== 'object') return null;
    const obj = data as Record<string, unknown>;
    if (!Array.isArray(obj.entries) || typeof obj.total !== 'number') {
      return null;
    }

    const entries = obj.entries.filter(isValidEntry);
    return {
      entries,
      total: obj.total,
    };
  } catch {
    return null;
  }
}

/**
 * Submits a completed run to the global leaderboard.
 * Returns { rank, total, isNewBest, bestIrr } on success, or null if offline / unreachable / rejected.
 */
export async function submitGlobalRun(
  payload: SubmitGlobalRunPayload,
): Promise<SubmitGlobalRunResponse | null> {
  if (payload.dealsCount <= 0 || !payload.playerId) return null;
  try {
    const res = await fetchWithTimeout(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;

    const data: unknown = await res.json();
    if (!data || typeof data !== 'object') return null;
    const obj = data as Record<string, unknown>;
    if (
      typeof obj.rank !== 'number' ||
      !Number.isFinite(obj.rank) ||
      typeof obj.total !== 'number' ||
      !Number.isFinite(obj.total) ||
      typeof obj.isNewBest !== 'boolean' ||
      typeof obj.bestIrr !== 'number' ||
      !Number.isFinite(obj.bestIrr)
    ) {
      return null;
    }
    return {
      rank: Math.max(1, Math.round(obj.rank)),
      total: Math.max(1, Math.round(obj.total)),
      isNewBest: obj.isNewBest,
      bestIrr: obj.bestIrr,
    };
  } catch {
    return null;
  }
}
