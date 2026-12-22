import { StartupDeal } from './types';
import { INDIA_DEALS, RawStartupDeal } from './dealsDataIndia';
import { GLOBAL_DEALS } from './dealsDataGlobal';
import { DEAL_EXTRAS, TWIN_PAIRS } from './dealExtras';
import { INDIA_DEAL_CONTENT } from './deepDiveIndia';
import { GLOBAL_DEAL_CONTENT } from './deepDiveGlobal';
import { round1 } from './finance';

/**
 * Cumulative early-stage dilution factor applied to headline exit multiples
 * across later funding rounds (Series A through IPO/exit).
 */
export const EXIT_DILUTION_FACTOR = 0.3;

/**
 * Pre-money valuation multiplier (1.28x -> ~22% smaller stakes for the same cheque).
 */
export const VALUATION_MULTIPLIER = 1.28;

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
    preMoneyCr: Math.round(raw.preMoneyCr * VALUATION_MULTIPLIER),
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
 * Returns a freshly shuffled copy of the full global deal pool,
 * with 3–4 real winner+twin pairs placed back-to-back and tagged with "Déjà vu?".
 */
export function drawRunDeals(rng: () => number = Math.random): StartupDeal[] {
  const byId = new Map<string, StartupDeal>();
  for (const d of DEAL_LIBRARY) {
    byId.set(d.id, { ...d, twinPairId: undefined, isTwinWinner: undefined, isDejaVu: undefined });
  }

  // Shuffle candidate twin pairs and pick 4 pairs to feature back-to-back
  const shuffledPairs = [...TWIN_PAIRS];
  for (let i = shuffledPairs.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledPairs[i], shuffledPairs[j]] = [shuffledPairs[j], shuffledPairs[i]];
  }
  const chosenPairs = shuffledPairs.slice(0, 4);
  const pairedIds = new Set<string>();
  const pairedBlocks: [StartupDeal, StartupDeal][] = [];

  for (const [winnerId, twinId] of chosenPairs) {
    const w = byId.get(winnerId);
    const t = byId.get(twinId);
    if (!w || !t) continue;
    pairedIds.add(winnerId);
    pairedIds.add(twinId);

    const pairId = `${winnerId}__${twinId}`;
    const winnerFirst = rng() < 0.5;
    const first: StartupDeal = winnerFirst
      ? { ...w, twinPairId: pairId, isTwinWinner: true, isDejaVu: false }
      : { ...t, twinPairId: pairId, isTwinWinner: false, isDejaVu: false };
    const second: StartupDeal = winnerFirst
      ? { ...t, twinPairId: pairId, isTwinWinner: false, isDejaVu: true }
      : { ...w, twinPairId: pairId, isTwinWinner: true, isDejaVu: true };
    pairedBlocks.push([first, second]);
  }

  // Shuffle remaining unpaired deals
  const singles: StartupDeal[] = [];
  for (const [id, d] of byId.entries()) {
    if (!pairedIds.has(id)) {
      singles.push(d);
    }
  }
  for (let i = singles.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [singles[i], singles[j]] = [singles[j], singles[i]];
  }

  // Insert the 4 back-to-back twin pairs at well-spaced positions (first pair early: pitch 3–6)
  const targetSlots = [
    2 + Math.floor(rng() * 4),
    10 + Math.floor(rng() * 5),
    20 + Math.floor(rng() * 6),
    32 + Math.floor(rng() * 8),
  ];

  const result: StartupDeal[] = [...singles];
  // Insert from highest index to lowest so earlier indices don't shift later targets
  for (let p = pairedBlocks.length - 1; p >= 0; p--) {
    const slot = Math.min(result.length, targetSlots[p] ?? result.length);
    result.splice(slot, 0, pairedBlocks[p][0], pairedBlocks[p][1]);
  }

  return result;
}
