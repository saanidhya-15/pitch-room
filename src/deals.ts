import { StartupDeal } from './types';
import { INDIA_DEALS, RawStartupDeal } from './dealsDataIndia';
import { GLOBAL_DEALS } from './dealsDataGlobal';
import { round1 } from './finance';

/**
 * Cumulative early-stage dilution factor applied to headline exit multiples
 * across later funding rounds (Series A through IPO/exit), tuned to match
 * realistic venture return distributions.
 */
export const EXIT_DILUTION_FACTOR = 0.3;

function applyDilution(raw: RawStartupDeal): StartupDeal {
  const { grossExitMultiple, ...rest } = raw;
  const diluted =
    grossExitMultiple > 1
      ? round1(grossExitMultiple * EXIT_DILUTION_FACTOR)
      : grossExitMultiple;
  return {
    ...rest,
    exitMultiple: diluted,
  };
}

export const DEAL_LIBRARY: StartupDeal[] = [
  ...INDIA_DEALS,
  ...GLOBAL_DEALS,
].map(applyDilution);

/**
 * Returns a freshly shuffled copy of the full global deal pool.
 */
export function drawRunDeals(): StartupDeal[] {
  const pool = [...DEAL_LIBRARY];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}
