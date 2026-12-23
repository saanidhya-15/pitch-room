import { StartupDeal } from './types';
import { INDIA_DEALS, RawStartupDeal } from './dealsDataIndia';
import { GLOBAL_DEALS } from './dealsDataGlobal';
import { DEAL_EXTRAS, TWIN_PAIRS } from './dealExtras';
import { INDIA_DEAL_CONTENT } from './deepDiveIndia';
import { GLOBAL_DEAL_CONTENT } from './deepDiveGlobal';
import { round1, round3 } from './finance';

/**
 * Cumulative early-stage dilution factor applied to headline exit multiples
 * across later funding rounds (Series A through IPO/exit).
 */
export const EXIT_DILUTION_FACTOR = 0.3;

/**
 * Pre-money valuation multiplier (1.28x -> kept unchanged so the same cheque buys roughly the same stake).
 */
export const VALUATION_MULTIPLIER = 1.28;

/**
 * Round size and minimum cheque multiplier (2.5x) so Quick Fund ($25M) deploys in ~8-10 deals
 * and Full Fund ($60M) deploys in ~12-15 deals.
 */
export const ROUND_SIZE_MULTIPLIER = 2.5;
export const MIN_CHEQUE_MULTIPLIER = 2.5;

const ALL_DEAL_CONTENT = {
  ...INDIA_DEAL_CONTENT,
  ...GLOBAL_DEAL_CONTENT,
};

function prepareDeal(raw: RawStartupDeal): StartupDeal {
  const { grossExitMultiple, ...rest } = raw;
  const diluted =
    grossExitMultiple > 1
      ? round1(grossExitMultiple * EXIT_DILUTION_FACTOR)
      : grossExitMultiple;
  const roundSizeM = round1(raw.roundSizeM * ROUND_SIZE_MULTIPLIER);
  let minChequeM = round3(
    Math.max(0.05, Math.round(raw.minChequeM * MIN_CHEQUE_MULTIPLIER * 20) / 20),
  );
  if (minChequeM > roundSizeM) {
    minChequeM = round3(
      Math.max(0.05, Math.round(roundSizeM * 0.5 * 20) / 20),
    );
  }
  const extra = DEAL_EXTRAS[raw.id];
  const content = ALL_DEAL_CONTENT[raw.id];
  const oneLiner = content?.oneLiner ?? extra?.oneLiner ?? raw.pitchLines[1];
  const businessModel = content?.businessModel ?? 'Transaction fee';
  const deepDive = content?.deepDive ?? {
    solution: raw.pitchLines[1],
    moat: raw.pitchLines[0],
    insight: raw.pitchLines[2],
  };
  const problemLine = raw.pitchLines[0];
  const marketLine = raw.pitchLines[2];
  return {
    ...rest,
    roundSizeM,
    minChequeM,
    preMoneyM: round1(raw.preMoneyM * VALUATION_MULTIPLIER),
    oneLiner,
    businessModel,
    deepDive,
    problemLine,
    marketLine,
    exitMultiple: diluted,
  };
}

export const DEAL_LIBRARY: StartupDeal[] = [
  ...INDIA_DEALS,
  ...GLOBAL_DEALS,
].map(prepareDeal);

/**
 * Creates a fresh seeded Mulberry32 PRNG per run using crypto entropy + time + Math.random,
 * so no two runs start the same way.
 */
function createFreshRng(): () => number {
  let seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(2);
    crypto.getRandomValues(buf);
    seed = (seed ^ buf[0] ^ Math.imul(buf[1], 2654435761)) >>> 0;
  }
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    seed = (seed ^ Math.floor(performance.now() * 1000)) >>> 0;
  }
  let state = seed || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard in-place Fisher-Yates shuffle. */
function fisherYates<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Orders a list so deals NOT seen in the last 2 runs appear first (shuffled),
 * and recently seen deals are pushed later (also shuffled).
 */
function shuffleFreshFirst(
  deals: StartupDeal[],
  recentSeenIds: Set<string>,
  rng: () => number,
): StartupDeal[] {
  const fresh: StartupDeal[] = [];
  const recent: StartupDeal[] = [];
  for (const d of deals) {
    if (recentSeenIds.has(d.id)) {
      recent.push(d);
    } else {
      fresh.push(d);
    }
  }
  fisherYates(fresh, rng);
  fisherYates(recent, rng);
  return [...fresh, ...recent];
}

/**
 * Builds a freshly shuffled deal deck for a run satisfying all pacing rules:
 * 1. Fresh-seeded Fisher-Yates shuffle on every run.
 * 2. No `famous: true` winner in the first 3 pitches (indices 0, 1, 2).
 * 3. At most 1 `famous: true` winner in any 5 consecutive pitches (min gap >= 5).
 * 4. Busts and winners spread evenly throughout the run, matching the pool's ~1:2 ratio.
 * 5. For famous winners with a twin in TWIN_PAIRS, serve the failed twin first ~70% of
 *    the time and the famous winner first ~30% of the time, with 1 to 4 pitches between them
 *    (index distance 2..5). No "Déjà vu?" tag is set.
 * 6. Deals seen in the player's last 2 runs are pushed later so repeat players see fresh pitches first.
 */
export function drawRunDeals(
  recentSeenIds: Set<string> = new Set(),
  customRng?: () => number,
): StartupDeal[] {
  const rng = customRng ?? createFreshRng();
  const total = DEAL_LIBRARY.length;

  // Clone all deals cleanly without previous run's pair/hot-deal metadata
  const allDeals = DEAL_LIBRARY.map((d) => ({
    ...d,
    twinPairId: undefined as string | undefined,
    isTwinWinner: undefined as boolean | undefined,
    isHotDeal: false,
  }));
  const byId = new Map<string, StartupDeal>();
  for (const d of allDeals) {
    byId.set(d.id, d);
  }

  // Build twin lookup maps from TWIN_PAIRS
  const winnerToTwin = new Map<string, string>();
  const twinToWinner = new Map<string, string>();
  for (const [winnerId, twinId] of TWIN_PAIRS) {
    if (byId.has(winnerId) && byId.has(twinId)) {
      winnerToTwin.set(winnerId, twinId);
      twinToWinner.set(twinId, winnerId);
    }
  }

  // Classify pool into famous winners, regular winners, and busts
  const famousWinners: StartupDeal[] = [];
  const regularWinners: StartupDeal[] = [];
  const allBusts: StartupDeal[] = [];

  for (const d of allDeals) {
    if (d.exitMultiple >= 1) {
      if (d.famous) {
        famousWinners.push(d);
      } else {
        regularWinners.push(d);
      }
    } else {
      allBusts.push(d);
    }
  }

  const orderedFamous = shuffleFreshFirst(famousWinners, recentSeenIds, rng);
  const orderedRegular = shuffleFreshFirst(regularWinners, recentSeenIds, rng);

  // Step 1: Pick `famousCount` indices in [3 .. total - 1] with gap >= 5 between any two.
  // With 17 famous winners in [3..93], span = 90, min span = 16 * 5 = 80, slack = 10.
  const famousCount = orderedFamous.length;
  const minStart = 3;
  const minGap = 5;
  const maxSpan = total - 1 - minStart;
  const minNeededSpan = Math.max(0, (famousCount - 1) * minGap);
  const slack = Math.max(0, maxSpan - minNeededSpan);

  // Distribute `slack` units randomly across (famousCount + 1) gaps
  const gapExtra = new Array<number>(famousCount + 1).fill(0);
  for (let s = 0; s < slack; s++) {
    const bucket = Math.floor(rng() * (famousCount + 1));
    gapExtra[bucket]++;
  }

  const famousSlots: number[] = [];
  let cursor = minStart + gapExtra[0];
  for (let i = 0; i < famousCount; i++) {
    famousSlots.push(cursor);
    cursor += minGap + gapExtra[i + 1];
  }

  // Step 2: Place regular winners so overall winners (famous + regular) are evenly spread (~1:2 ratio).
  // Partition [0..total-1] into `totalWinners` contiguous windows (~3 slots each).
  const totalWinners = famousCount + orderedRegular.length;
  const famousSlotSet = new Set<number>(famousSlots);
  const regularSlots: number[] = [];

  // Build balanced windows covering [0..total-1]
  const emptyWindows: [number, number][] = [];
  for (let w = 0; w < totalWinners; w++) {
    const start = Math.floor((w * total) / totalWinners);
    const end = Math.floor(((w + 1) * total) / totalWinners) - 1;
    let hasFamous = false;
    for (let idx = start; idx <= end; idx++) {
      if (famousSlotSet.has(idx)) {
        hasFamous = true;
        break;
      }
    }
    if (!hasFamous) {
      emptyWindows.push([start, end]);
    }
  }

  // Always put a regular winner in window 0 ([0..2]) so the opening 3 pitches keep the 1:2 ratio
  const pickedRegularWindows: [number, number][] = [];
  if (emptyWindows.length > 0 && emptyWindows[0][0] === 0) {
    pickedRegularWindows.push(emptyWindows.shift()!);
  }

  // Evenly pick remaining regular windows from emptyWindows
  const remainingNeeded = orderedRegular.length - pickedRegularWindows.length;
  if (remainingNeeded > 0 && emptyWindows.length > 0) {
    if (emptyWindows.length <= remainingNeeded) {
      pickedRegularWindows.push(...emptyWindows);
    } else {
      // Stratified selection across emptyWindows to keep spacing smooth
      for (let k = 0; k < remainingNeeded; k++) {
        const idx = Math.floor(((k + 0.5) * emptyWindows.length) / remainingNeeded);
        pickedRegularWindows.push(emptyWindows[idx]);
      }
    }
  }

  const winnerSlotSet = new Set<number>(famousSlots);
  for (const [start, end] of pickedRegularWindows) {
    const candidates: number[] = [];
    for (let idx = start; idx <= end; idx++) {
      if (!winnerSlotSet.has(idx)) candidates.push(idx);
    }
    if (candidates.length > 0) {
      const chosen = candidates[Math.floor(rng() * candidates.length)];
      regularSlots.push(chosen);
      winnerSlotSet.add(chosen);
    }
  }

  // Fallback in case any regular winner still needs a slot
  if (regularSlots.length < orderedRegular.length) {
    const fallbackCandidates: number[] = [];
    for (let idx = 0; idx < total; idx++) {
      if (!winnerSlotSet.has(idx)) fallbackCandidates.push(idx);
    }
    fisherYates(fallbackCandidates, rng);
    while (regularSlots.length < orderedRegular.length && fallbackCandidates.length > 0) {
      const chosen = fallbackCandidates.pop()!;
      regularSlots.push(chosen);
      winnerSlotSet.add(chosen);
    }
  }

  regularSlots.sort((a, b) => a - b);

  // Step 3: Populate slots with famous winners & regular winners
  const deck = new Array<StartupDeal | null>(total).fill(null);
  for (let i = 0; i < famousCount; i++) {
    deck[famousSlots[i]] = orderedFamous[i];
  }
  for (let i = 0; i < orderedRegular.length; i++) {
    deck[regularSlots[i]] = orderedRegular[i];
  }

  // Step 4: Place failed twins of famous winners within 1..4 pitches between them (distance 2..5).
  // 70% chance failed twin FIRST (before winner), 30% chance famous winner FIRST (after winner).
  const placedBustIds = new Set<string>();
  const famousTwinPairs: { winner: StartupDeal; wIdx: number; twin: StartupDeal }[] = [];
  for (let i = 0; i < famousCount; i++) {
    const w = orderedFamous[i];
    const twinId = winnerToTwin.get(w.id);
    if (!twinId) continue;
    const twin = byId.get(twinId);
    if (!twin || twin.exitMultiple >= 1) continue;
    famousTwinPairs.push({ winner: w, wIdx: famousSlots[i], twin });
  }

  // Process pairs in shuffled order so earlier placements don't bias specific deals
  fisherYates(famousTwinPairs, rng);

  for (const { winner, wIdx, twin } of famousTwinPairs) {
    const twinFirst = rng() < 0.7;
    const distances = fisherYates([2, 3, 4, 5], rng); // 1 to 4 pitches strictly between them

    const trySide = (before: boolean): number | null => {
      for (const d of distances) {
        const cand = before ? wIdx - d : wIdx + d;
        if (cand >= 0 && cand < total && deck[cand] === null) {
          return cand;
        }
      }
      return null;
    };

    let tIdx = trySide(twinFirst);
    if (tIdx === null) {
      tIdx = trySide(!twinFirst);
    }

    if (tIdx !== null) {
      const pairId = `${winner.id}__${twin.id}`;
      winner.twinPairId = pairId;
      winner.isTwinWinner = true;
      twin.twinPairId = pairId;
      twin.isTwinWinner = false;
      deck[tIdx] = twin;
      placedBustIds.add(twin.id);
    }
  }

  // Also tag non-famous twin pairs so end-screen "Spotted the real one" works whenever both are seen
  for (const [winnerId, twinId] of TWIN_PAIRS) {
    const w = byId.get(winnerId);
    const t = byId.get(twinId);
    if (!w || !t || w.twinPairId || t.twinPairId) continue;
    const pairId = `${winnerId}__${twinId}`;
    w.twinPairId = pairId;
    w.isTwinWinner = true;
    t.twinPairId = pairId;
    t.isTwinWinner = false;
  }

  // Step 5: Fill all remaining empty (bust) slots with remaining busts, fresh-first
  const remainingBusts = shuffleFreshFirst(
    allBusts.filter((b) => !placedBustIds.has(b.id)),
    recentSeenIds,
    rng,
  );

  let bustCursor = 0;
  for (let i = 0; i < total; i++) {
    if (deck[i] === null) {
      deck[i] = remainingBusts[bustCursor++];
    }
  }

  const finalDeck = deck.filter((d): d is StartupDeal => d !== null);

  // Step 6: Tag ~1 in every 3 to 4 pitches as a "Hot deal" (never two in a row),
  // targeting ~40% to 50% winners (exitMultiple > 1) and the rest fails (<= 1).
  let blockStart = 0;
  let lastHotIdx = -2;
  let hotTotal = 0;
  let hotWinners = 0;

  while (blockStart < finalDeck.length) {
    const blockSize = rng() < 0.5 ? 3 : 4;
    const blockEnd = Math.min(finalDeck.length - 1, blockStart + blockSize - 1);

    // Choose whether this hot deal should be a winner (>1x) or fail (<=1x) to stay near 40-50%
    let wantWinner: boolean;
    if (hotTotal > 0 && hotWinners / hotTotal < 0.4) {
      wantWinner = true;
    } else if (hotTotal > 0 && hotWinners / hotTotal > 0.5) {
      wantWinner = false;
    } else {
      wantWinner = rng() < 0.45;
    }

    const matching: number[] = [];
    const fallback: number[] = [];
    for (let idx = blockStart; idx <= blockEnd; idx++) {
      if (idx - lastHotIdx < 2) continue; // Never two hot deals in a row
      const isWinner = finalDeck[idx].exitMultiple > 1;
      if (isWinner === wantWinner) {
        matching.push(idx);
      } else {
        fallback.push(idx);
      }
    }

    const pool = matching.length > 0 ? matching : fallback;
    if (pool.length > 0) {
      const chosen = pool[Math.floor(rng() * pool.length)];
      finalDeck[chosen].isHotDeal = true;
      lastHotIdx = chosen;
      hotTotal++;
      if (finalDeck[chosen].exitMultiple > 1) {
        hotWinners++;
      }
    }

    blockStart = blockEnd + 1;
  }

  return finalDeck;
}
