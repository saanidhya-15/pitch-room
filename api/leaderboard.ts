import { Redis } from '@upstash/redis';

type FundMode = 'quick' | 'full';

interface StoredRun {
  id: string;
  fundName: string;
  irr: number;
  moic: number;
  archetype: string;
  mode: FundMode;
  dealsCount: number;
  date: string;
}

// Derived from the 94-deal pool after EXIT_DILUTION_FACTOR (0.3):
// - Max diluted exit multiple (MOIC): ByteDance = 65 * 0.3 = 19.5x
// - Max annualised IRR: Postman = 15.6x in 6 years -> 58.1% (capped at 59% for rounding)
const MIN_POSSIBLE_IRR = -100;
const MAX_POSSIBLE_IRR = 59;
const MIN_POSSIBLE_MOIC = 0;
const MAX_POSSIBLE_MOIC = 19.5;
const MAX_DEALS_COUNT = 94;

const MAX_FUND_NAME_LEN = 24;
const MAX_ARCHETYPE_LEN = 64;
const TOP_LIMIT = 50;
const RATE_LIMIT_MAX_PER_HOUR = 10;
const RATE_LIMIT_WINDOW_SECONDS = 3600;

const PROFANITY_REGEX =
  /\b(fuck\w*|shit\w*|bitch\w*|asshole\w*|bastard\w*|cunt\w*|dick\w*|cock\w*|pussy\w*|slut\w*|whore\w*|faggot\w*|nigger\w*|nigga\w*|retard\w*|chutiya\w*|madarchod\w*|bhenchod\w*|bhosd\w*|gandu\w*|randi\w*)\b/gi;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function getRedisClient(): Redis | null {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) {
    return null;
  }
  return new Redis({ url, token });
}

function getLeaderboardKey(mode: FundMode): string {
  return mode === 'full' ? 'lb:full' : 'lb:quick';
}

function parseMode(raw: unknown): FundMode | null {
  if (raw === 'quick' || raw === 'full') return raw;
  return null;
}

function sanitizeText(raw: unknown, maxLen: number, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  let cleaned = raw
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Strip script/code-like characters
    .replace(/[<>{}`\\;]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return fallback;
  cleaned = cleaned.replace(PROFANITY_REGEX, '***');
  cleaned = cleaned.slice(0, maxLen).trim();
  return cleaned || fallback;
}

function getClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'unknown';
}

function generateRunId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function parseStoredRun(item: unknown): StoredRun | null {
  let obj: unknown = item;
  if (typeof item === 'string') {
    try {
      obj = JSON.parse(item);
    } catch {
      return null;
    }
  }
  if (!obj || typeof obj !== 'object') return null;
  const r = obj as Record<string, unknown>;
  const mode = parseMode(r.mode);
  if (
    typeof r.id !== 'string' ||
    typeof r.fundName !== 'string' ||
    typeof r.irr !== 'number' ||
    !Number.isFinite(r.irr) ||
    typeof r.moic !== 'number' ||
    !Number.isFinite(r.moic) ||
    typeof r.archetype !== 'string' ||
    !mode ||
    typeof r.dealsCount !== 'number' ||
    typeof r.date !== 'string'
  ) {
    return null;
  }
  return {
    id: r.id,
    fundName: r.fundName,
    irr: r.irr,
    moic: r.moic,
    archetype: r.archetype,
    mode,
    dealsCount: r.dealsCount,
    date: r.date,
  };
}

export async function GET(request: Request): Promise<Response> {
  const redis = getRedisClient();
  if (!redis) {
    return jsonResponse({ error: 'Leaderboard service not configured' }, 503);
  }

  const url = new URL(request.url);
  const mode = parseMode(url.searchParams.get('mode') ?? 'quick');
  if (!mode) {
    return jsonResponse({ error: 'Invalid mode. Use "quick" or "full".' }, 400);
  }

  try {
    const key = getLeaderboardKey(mode);
    const [rawEntries, total] = await Promise.all([
      redis.zrange(key, 0, TOP_LIMIT - 1, { rev: true }),
      redis.zcard(key),
    ]);

    const entries: StoredRun[] = [];
    if (Array.isArray(rawEntries)) {
      for (const item of rawEntries) {
        const parsed = parseStoredRun(item);
        if (parsed) entries.push(parsed);
      }
    }

    return jsonResponse({
      entries,
      total: typeof total === 'number' ? total : entries.length,
    });
  } catch {
    return jsonResponse({ error: 'Failed to load leaderboard' }, 500);
  }
}

export async function POST(request: Request): Promise<Response> {
  const redis = getRedisClient();
  if (!redis) {
    return jsonResponse({ error: 'Leaderboard service not configured' }, 503);
  }

  // Rate limit per IP: 10 submissions per hour
  try {
    const ip = getClientIp(request);
    const rateKey = `lb:rl:${ip}`;
    const count = await redis.incr(rateKey);
    if (count === 1) {
      await redis.expire(rateKey, RATE_LIMIT_WINDOW_SECONDS);
    }
    if (count > RATE_LIMIT_MAX_PER_HOUR) {
      return jsonResponse(
        { error: 'Too many submissions. Please try again in an hour.' },
        429,
      );
    }
  } catch {
    return jsonResponse({ error: 'Rate limit check failed' }, 500);
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== 'object') {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const mode = parseMode(body.mode);
  if (!mode) {
    return jsonResponse({ error: 'Invalid mode. Use "quick" or "full".' }, 400);
  }

  const irr = typeof body.irr === 'number' ? Math.round(body.irr * 10) / 10 : NaN;
  const moic = typeof body.moic === 'number' ? Math.round(body.moic * 100) / 100 : NaN;
  const dealsCount = typeof body.dealsCount === 'number' ? Math.floor(body.dealsCount) : NaN;

  if (!Number.isFinite(irr) || irr < MIN_POSSIBLE_IRR || irr > MAX_POSSIBLE_IRR) {
    return jsonResponse({ error: 'IRR out of valid range' }, 400);
  }
  if (!Number.isFinite(moic) || moic < MIN_POSSIBLE_MOIC || moic > MAX_POSSIBLE_MOIC) {
    return jsonResponse({ error: 'MOIC out of valid range' }, 400);
  }
  if (!Number.isFinite(dealsCount) || dealsCount <= 0 || dealsCount > MAX_DEALS_COUNT) {
    return jsonResponse({ error: 'Deals count out of valid range' }, 400);
  }

  const fundName = sanitizeText(body.fundName, MAX_FUND_NAME_LEN, 'Anonymous Fund');
  const archetype = sanitizeText(body.archetype, MAX_ARCHETYPE_LEN, 'VC Partner');
  const rawDate = typeof body.date === 'string' ? body.date.trim().slice(0, 16) : '';
  const date = /^\d{4}-\d{2}(-\d{2})?$/.test(rawDate)
    ? rawDate
    : new Date().toISOString().slice(0, 10);

  const entry: StoredRun = {
    id: generateRunId(),
    fundName,
    irr,
    moic,
    archetype,
    mode,
    dealsCount,
    date,
  };

  try {
    const key = getLeaderboardKey(mode);
    const serialized = JSON.stringify(entry);

    await redis.zadd(key, { score: irr, member: serialized });

    const [revRank, total] = await Promise.all([
      redis.zrevrank(key, serialized),
      redis.zcard(key),
    ]);

    let rank: number;
    if (typeof revRank === 'number') {
      rank = revRank + 1;
    } else {
      const higherCount = await redis.zcount(key, `(${irr}`, '+inf');
      rank = (typeof higherCount === 'number' ? higherCount : 0) + 1;
    }

    return jsonResponse(
      {
        rank,
        total: typeof total === 'number' ? total : rank,
      },
      201,
    );
  } catch {
    return jsonResponse({ error: 'Failed to save run' }, 500);
  }
}
