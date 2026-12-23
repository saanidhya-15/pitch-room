import {
  FundMode,
  InvestorArchetype,
  NewsFlashItem,
  NewsFlashPayload,
  PitchDecision,
  PortfolioMetrics,
  ResultTierId,
  RivalOffer,
  StartupDeal,
  StyleId,
  StyleScore,
} from './types';
import { DEAL_EXTRAS } from './dealExtras';

export const QUICK_FUND_M = 25;
export const FULL_FUND_M = 60;
export const STARTING_FUND_M = QUICK_FUND_M;
export const RIVAL_OFFER_BASE_CHANCE = 0.4;
export const RIVAL_OFFER_GUARANTEE_AFTER_MISSES = 2;

export function getFundSizeForMode(mode: FundMode): number {
  return mode === 'full' ? FULL_FUND_M : QUICK_FUND_M;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * Formats an amount in USD millions using $K, $M, and $B with at most one decimal.
 * Examples: 0.85 -> "$850K", 3.4 -> "$3.4M", 1200 -> "$1.2B".
 * When `whole: true`, amounts >= $1M are rounded to whole $M (e.g. "$4M", "$18M").
 */
export function formatUsd(
  amountM: number,
  opts?: { whole?: boolean; signed?: boolean },
): string {
  const neg = amountM < -0.0005;
  const abs = Math.abs(amountM);
  const prefix = neg ? '-' : opts?.signed ? '+' : '';

  if (abs < 0.0005) {
    return `${prefix}$0`;
  }

  if (abs < 1) {
    const k = Math.round(abs * 1000);
    if (k < 1000) {
      return `${prefix}$${k}K`;
    }
    return `${prefix}$1M`;
  }

  if (abs < 1000) {
    if (opts?.whole) {
      const wholeM = Math.round(abs);
      if (wholeM < 1000) {
        return `${prefix}$${wholeM}M`;
      }
      return `${prefix}$1B`;
    }
    const m = Math.round(abs * 10) / 10;
    if (m < 1000) {
      const str = Number.isInteger(m) ? String(m) : m.toFixed(1);
      return `${prefix}$${str}M`;
    }
    return `${prefix}$1B`;
  }

  const b = Math.round((abs / 1000) * 10) / 10;
  const str = Number.isInteger(b) ? String(b) : b.toFixed(1);
  return `${prefix}$${str}B`;
}

/**
 * Builds ordered slider stops (in USD millions) between minM and maxM:
 * - $50K (0.05M) steps up to $1M
 * - $250K (0.25M) steps up to $10M
 * - $1M (1.0M) steps above $10M
 */
export function buildChequeSliderStops(minM: number, maxM: number): number[] {
  const lo = round3(Math.max(0.05, minM));
  const hi = round3(Math.max(lo, maxM));
  const stops: number[] = [lo];

  const pushIfInside = (v: number) => {
    const clean = round3(v);
    if (clean > lo + 0.001 && clean < hi - 0.001) {
      stops.push(clean);
    }
  };

  for (let i = 1; i <= 20; i++) {
    pushIfInside(i * 0.05); // $50K .. $1M
  }
  for (let i = 5; i <= 40; i++) {
    pushIfInside(i * 0.25); // $1.25M .. $10M
  }
  const maxWhole = Math.floor(hi);
  for (let m = 11; m <= maxWhole; m++) {
    pushIfInside(m); // $11M .. $60M+
  }

  if (hi > lo + 0.001) {
    stops.push(hi);
  }
  return stops;
}

/** Stake % = amount / (preMoney + amount) * 100 */
export function calculateStakePct(amountM: number, preMoneyM: number): number {
  if (amountM <= 0 || preMoneyM + amountM <= 0) return 0;
  return round2((amountM / (preMoneyM + amountM)) * 100);
}

const RIVAL_FUNDS = [
  'Sequoia-style Tier-1',
  'Tiger-pace Crossover',
  'Apex Rival Partners',
  'Sand Hill Syndicate',
  'Global Growth Capital',
  'Summit Ventures',
];

const RIVAL_MULTIPLIERS = [1.3, 1.4, 1.5, 1.6, 1.75, 1.9, 2.0];

/**
 * Rolls whether a competing term sheet arrives after sending an offer.
 * - Flat 40% chance rolled fresh on every single offer of any size.
 * - Guarantee: if 2 offers in a row get no rival term sheet, the 3rd offer ALWAYS gets one.
 */
export function maybeCreateRivalOffer(
  deal: StartupDeal,
  offerAmountM: number,
  consecutiveOffersWithoutRival = 0,
  rng: () => number = Math.random,
): RivalOffer | null {
  const guaranteed =
    consecutiveOffersWithoutRival >= RIVAL_OFFER_GUARANTEE_AFTER_MISSES;
  if (!guaranteed && rng() >= RIVAL_OFFER_BASE_CHANCE) {
    return null;
  }

  const mult =
    RIVAL_MULTIPLIERS[Math.floor(rng() * RIVAL_MULTIPLIERS.length)];
  const rivalPreMoneyM = Math.max(
    round1(deal.preMoneyM + 0.2),
    round1(deal.preMoneyM * mult),
  );
  const originalStakePct = calculateStakePct(offerAmountM, deal.preMoneyM);
  const matchStakePct = calculateStakePct(offerAmountM, rivalPreMoneyM);

  const rawTopUp = offerAmountM * (rivalPreMoneyM / deal.preMoneyM);
  const snappedTopUp = Math.round(rawTopUp * 20) / 20; // nearest $50K
  const topUpAmountM = Math.max(round3(offerAmountM + 0.05), round3(snappedTopUp));
  const topUpExtraM = round3(topUpAmountM - offerAmountM);

  const founderPickedYou = rng() < 0.2;
  const rivalName = RIVAL_FUNDS[Math.floor(rng() * RIVAL_FUNDS.length)];

  return {
    rivalName,
    multiplier: round2(rivalPreMoneyM / deal.preMoneyM),
    originalAmountM: offerAmountM,
    originalPreMoneyM: deal.preMoneyM,
    originalStakePct,
    rivalPreMoneyM,
    matchStakePct,
    topUpAmountM,
    topUpExtraM,
    founderPickedYou,
  };
}

function formatHeadline(codeName: string, suffix: string): string {
  return suffix.startsWith(':') ? `${codeName}${suffix}` : `${codeName} ${suffix}`;
}

/**
 * Builds a "1 year later" Newspaper Flash covering the player's last 4 investments
 * (plus possible comeback recovery headlines for earlier bad-patch winners).
 * Enforces that a 0x company never gets a positive headline and shuts down plainly.
 */
export function buildNewspaperFlash(
  allInvestedDecisions: PitchDecision[],
  yearNumber: number,
  currentFundValueM: number,
  passedDecisions: PitchDecision[] = [],
  shownMissedDealIds: Set<string> = new Set(),
  rng: () => number = Math.random,
): NewsFlashPayload {
  const recent4 = allInvestedDecisions.slice(-4);
  const earlier = allInvestedDecisions.slice(0, -4);

  // Vary headline count: sometimes 0 ("Quiet year. No news."), 1, 2, or all 4
  const roll = rng();
  let targetCount: number;
  if (roll < 0.14) targetCount = 0;
  else if (roll < 0.42) targetCount = 1;
  else if (roll < 0.76) targetCount = 2;
  else targetCount = Math.min(4, recent4.length);

  const items: NewsFlashItem[] = [];
  let runningValue = currentFundValueM;

  // Check if any earlier comeback winner had a bad headline and hasn't recovered yet
  const pendingRecovery = earlier.find((d) => {
    const extra = DEAL_EXTRAS[d.deal.id];
    return (
      d.hadBadHeadline &&
      d.lastHeadlineSentiment === 'bad' &&
      d.effectiveMultiple > 3 &&
      Boolean(extra?.news.recovery)
    );
  });

  if (targetCount > 0) {
    // Shuffle indices of recent4 to pick which companies make the paper
    const candidates = [...recent4];
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    // Include pending recovery if we have room
    const picked: { decision: PitchDecision; isRecovery: boolean }[] = [];
    if (pendingRecovery) {
      picked.push({ decision: pendingRecovery, isRecovery: true });
    }
    for (const d of candidates) {
      if (picked.length >= targetCount) break;
      picked.push({ decision: d, isRecovery: false });
    }

    for (const { decision, isRecovery } of picked) {
      const extra = DEAL_EXTRAS[decision.deal.id];
      const mult = decision.effectiveMultiple;

      let sentiment: 'good' | 'bad' | 'recovery';
      let suffix: string;
      let deltaM: number;

      if (isRecovery && extra?.news.recovery) {
        sentiment = 'recovery';
        suffix = extra.news.recovery;
        // Rebound adds back prior markdown + positive momentum
        deltaM = round3(decision.investedM * Math.min(3.2, Math.max(1.2, mult * 0.25)));
        decision.lastHeadlineSentiment = 'recovery';
      } else if (mult === 0) {
        // Strict invariant: 0x companies must NEVER have a positive headline and must state shutdown plainly
        sentiment = 'bad';
        suffix = extra?.news.bad && /shut|collaps|fold|bankrupt/i.test(extra.news.bad)
          ? extra.news.bad
          : 'shuts down';
        deltaM = round3(-decision.investedM);
        decision.hadBadHeadline = true;
        decision.lastHeadlineSentiment = 'bad';
      } else if (mult < 1) {
        sentiment = 'bad';
        suffix = extra?.news.bad ?? 'struggling badly';
        deltaM = round3(-decision.investedM * (1 - mult));
        decision.hadBadHeadline = true;
        decision.lastHeadlineSentiment = 'bad';
      } else {
        // Winner (mult >= 1): if it's a real comeback company, 45% chance it shows its rough patch first
        const canShowComebackPatch = Boolean(extra?.news.earlyBad) && !decision.hadBadHeadline && mult > 3;
        if (canShowComebackPatch && rng() < 0.45) {
          sentiment = 'bad';
          suffix = extra!.news.earlyBad!;
          deltaM = round3(-decision.investedM * 0.45);
          decision.hadBadHeadline = true;
          decision.lastHeadlineSentiment = 'bad';
        } else {
          sentiment = 'good';
          suffix = extra?.news.good ?? 'raises big round';
          deltaM = round3(decision.investedM * Math.min(2.8, Math.max(0.6, mult * 0.22)));
          decision.lastHeadlineSentiment = 'good';
        }
      }

      runningValue = round3(Math.max(0, runningValue + deltaM));
      items.push({
        dealId: decision.deal.id,
        codeName: decision.deal.codeName,
        sector: decision.deal.sector,
        headline: formatHeadline(decision.deal.codeName, suffix),
        sentiment,
        valueDeltaM: deltaM,
      });
    }
  }

  // In about half of flashes, add at most 1 "You passed" headline for a big (5x+) passed startup
  const qualifyingMissed = passedDecisions.filter(
    (d) =>
      d.investedM === 0 &&
      d.deal.exitMultiple >= 5 &&
      !shownMissedDealIds.has(d.deal.id),
  );
  if (qualifyingMissed.length > 0 && rng() < 0.5) {
    const chosen =
      qualifyingMissed[Math.floor(rng() * qualifyingMissed.length)];
    shownMissedDealIds.add(chosen.deal.id);
    const extra = DEAL_EXTRAS[chosen.deal.id];
    const suffix = extra?.news.good ?? 'raises big round';
    items.push({
      dealId: chosen.deal.id,
      codeName: chosen.deal.codeName,
      sector: chosen.deal.sector,
      headline: formatHeadline(chosen.deal.codeName, suffix),
      sentiment: 'missed',
      valueDeltaM: 0,
      isPassedMiss: true,
    });
  }

  return {
    yearNumber,
    items,
    fundValueBeforeM: round3(currentFundValueM),
    fundValueAfterM: round3(runningValue),
  };
}

/**
 * Computes annualised portfolio IRR from the full fund cash flows:
 * - Year 0: -startingFundM
 * - Year t = deal.yearsToExit: +returnedM for each invested deal
 * - Year horizon = max(5, max exit year): +remainingFundM (uninvested cash returns at 1x)
 */
export function calculatePortfolioIrrPct(
  decisions: PitchDecision[],
  remainingFundM: number,
  startingFundM: number = STARTING_FUND_M,
): number {
  const investedDeals = decisions.filter((d) => d.investedM > 0);
  const cashFlows: { year: number; amount: number }[] = [];

  let maxYear = 5;
  for (const d of investedDeals) {
    const yr = Math.max(1, d.deal.yearsToExit);
    if (yr > maxYear) maxYear = yr;
    if (d.returnedM > 0) {
      cashFlows.push({ year: yr, amount: d.returnedM });
    }
  }

  if (remainingFundM > 0.0005) {
    cashFlows.push({ year: maxYear, amount: remainingFundM });
  }

  const totalInflow = cashFlows.reduce((sum, cf) => sum + cf.amount, 0);
  if (totalInflow <= 0.0001) {
    return -100;
  }

  const npv = (rate: number): number => {
    let val = -startingFundM;
    for (const cf of cashFlows) {
      val += cf.amount / Math.pow(1 + rate, cf.year);
    }
    return val;
  };

  const dNpv = (rate: number): number => {
    let val = 0;
    for (const cf of cashFlows) {
      val -= (cf.year * cf.amount) / Math.pow(1 + rate, cf.year + 1);
    }
    return val;
  };

  const moic = totalInflow / startingFundM;
  let guess = Math.pow(Math.max(0.01, moic), 1 / maxYear) - 1;
  guess = Math.max(-0.9, Math.min(4.5, guess));

  for (let i = 0; i < 20; i++) {
    const f = npv(guess);
    if (Math.abs(f) < 1e-6) {
      return round1(guess * 100);
    }
    const df = dNpv(guess);
    if (Math.abs(df) < 1e-9) break;
    const next = guess - f / df;
    if (!Number.isFinite(next) || next <= -0.98 || next > 10) break;
    guess = next;
  }

  let low = -0.95;
  let high = 5.0;
  if (npv(low) < 0) return -95;
  if (npv(high) > 0) return 500;

  for (let i = 0; i < 64; i++) {
    const mid = (low + high) * 0.5;
    if (npv(mid) > 0) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return round1(((low + high) * 0.5) * 100);
}

interface StyleMeta {
  id: StyleId;
  name: string;
  shortName: string;
  icon: string;
  colour: string;
  description: string;
}

const STYLE_META: Record<StyleId, StyleMeta> = {
  all_in: {
    id: 'all_in',
    name: 'The All-In',
    shortName: 'All-In',
    icon: '🎲',
    colour: '#d9534f',
    description: 'Backed your biggest conviction with a massive share of the fund.',
  },
  spray_and_pray: {
    id: 'spray_and_pray',
    name: 'The Spray and Pray',
    shortName: 'Spray and Pray',
    icon: '🌧️',
    colour: '#6c5ce7',
    description: 'Spread capital wide across a large basket of startup bets.',
  },
  sniper: {
    id: 'sniper',
    name: 'The Sniper',
    shortName: 'Sniper',
    icon: '🎯',
    colour: '#1e824c',
    description: 'Concentrated 4–6 disciplined cheques right in the sweet spot.',
  },
  fomo_chaser: {
    id: 'fomo_chaser',
    name: 'The FOMO Chaser',
    shortName: 'FOMO Chaser',
    icon: '⚡',
    colour: '#f39c12',
    description: 'Never met a rival bidding war you refused to chase.',
  },
  price_hawk: {
    id: 'price_hawk',
    name: 'The Price Hawk',
    shortName: 'Price Hawk',
    icon: '🦅',
    colour: '#2d8a8a',
    description: 'Held the line on valuation and walked away from hype.',
  },
  founder_whisperer: {
    id: 'founder_whisperer',
    name: 'The Founder Whisperer',
    shortName: 'Founder Whisperer',
    icon: '📁',
    colour: '#38a169',
    description: 'Studied the Founder Profiles closely and spotted real winners.',
  },
  globetrotter: {
    id: 'globetrotter',
    name: 'The Globetrotter',
    shortName: 'Globetrotter',
    icon: '🌍',
    colour: '#2980b9',
    description: 'Chased breakout founders across international markets.',
  },
  home_turf: {
    id: 'home_turf',
    name: 'The Home Turf Bet',
    shortName: 'Home Turf Bet',
    icon: '🇮🇳',
    colour: '#e67e22',
    description: 'Backed India’s breakout builders with home-field conviction.',
  },
  sector_specialist: {
    id: 'sector_specialist',
    name: 'The Sector Specialist',
    shortName: 'Sector Specialist',
    icon: '🔬',
    colour: '#8e44ad',
    description: 'Went deep into a single sector with focused thesis bets.',
  },
  picky_one: {
    id: 'picky_one',
    name: 'The Picky One',
    shortName: 'Picky One',
    icon: '🧐',
    colour: '#5c6b73',
    description: 'Passed on most pitches and waited patiently for your spot.',
  },
};

function clampScore(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function rampScore(
  value: number,
  floor: number,
  full: number,
  exponent = 1,
): number {
  if (value <= floor) return 0;
  if (value >= full) return 100;
  const t = (value - floor) / (full - floor);
  return clampScore(Math.pow(t, exponent) * 100);
}

export function getResultTier(moic: number): {
  id: ResultTierId;
  label: string;
} {
  if (moic < 1) {
    return { id: 'lost_the_fund', label: 'Lost the Fund' };
  }
  if (moic < 2) {
    return { id: 'survivor', label: 'Survivor' };
  }
  if (moic <= 5) {
    return { id: 'top_quartile', label: 'Top Quartile' };
  }
  return { id: 'legendary', label: 'Legendary' };
}

/**
 * Computes 0–100 scores for all 10 investor styles. All cheque rules are % of startingFundM.
 */
export function scoreInvestorStyles(
  decisions: PitchDecision[],
  hitRatePct: number,
  startingFundM: number = STARTING_FUND_M,
): StyleScore[] {
  const invested = decisions.filter((d) => d.investedM > 0);
  const totalInvestedM = invested.reduce((s, d) => s + d.investedM, 0);
  const dealsCount = invested.length;
  const pitchesSeen = decisions.length;

  const isFullFund = startingFundM >= 50;

  // 1. The All-In: maxing out rounds + big single conviction cheque relative to fund
  const largestChequeM = invested.reduce(
    (max, d) => Math.max(max, d.investedM),
    0,
  );
  const largestChequePct = (largestChequeM / startingFundM) * 100;
  const avgRoundFillPct =
    dealsCount > 0
      ? (invested.reduce(
          (sum, d) =>
            sum + Math.min(1.25, d.investedM / Math.max(0.05, d.deal.roundSizeM)),
          0,
        ) /
          dealsCount) *
        100
      : 0;
  const fillScore = rampScore(avgRoundFillPct, 62, 98, 1.35);
  const bigChequeScore = rampScore(
    largestChequePct,
    isFullFund ? 12 : 20,
    isFullFund ? 28 : 42,
    1.15,
  );
  const allInScore =
    dealsCount > 0
      ? clampScore(fillScore * 0.55 + bigChequeScore * 0.45)
      : 0;

  // 2. The Spray and Pray: many deals scaled to fund size
  const sprayFloor = isFullFund ? 15 : 9;
  const sprayFull = isFullFund ? 24 : 15;
  const sprayScore = rampScore(dealsCount, sprayFloor, sprayFull, 1.2);

  // 3. The Sniper: concentrated 4–6 (Quick) or 6–10 (Full) disciplined high-conviction cheques
  let sniperScore = 0;
  const sniperMinDeals = isFullFund ? 6 : 4;
  const sniperMaxDeals = isFullFund ? 10 : 6;
  if (dealsCount >= sniperMinDeals && dealsCount <= sniperMaxDeals) {
    let chequeFitSum = 0;
    for (const d of invested) {
      const fillPct = (d.investedM / Math.max(0.05, d.deal.roundSizeM)) * 100;
      const sharePct = (d.investedM / startingFundM) * 100;
      const minShare = isFullFund ? 7 : 13;
      if (fillPct >= 65 || sharePct >= minShare) {
        chequeFitSum += 1;
      } else if (fillPct >= 45) {
        chequeFitSum += (fillPct - 45) / 20;
      }
    }
    const avgFit = chequeFitSum / dealsCount;
    sniperScore = clampScore(Math.pow(avgFit, 1.35) * 100);
  }

  // 4 & 5. Rival Term Sheet Styles (require at least 2 rival term sheets with a choice)
  const matchedOrTopped = decisions.filter(
    (d) => d.rivalOutcome === 'matched' || d.rivalOutcome === 'topped_up',
  ).length;
  const walkedAway = decisions.filter(
    (d) => d.rivalOutcome === 'walked_away',
  ).length;
  const rivalChoices = matchedOrTopped + walkedAway;
  const rivalWeight =
    rivalChoices >= 4 ? 1 : rivalChoices === 3 ? 0.90 : rivalChoices === 2 ? 0.68 : 0;

  const fomoScore =
    rivalWeight > 0
      ? clampScore(
          rampScore((matchedOrTopped / rivalChoices) * 100, 62, 100, 1.55) *
            rivalWeight,
        )
      : 0;
  const priceHawkScore =
    rivalWeight > 0
      ? clampScore(
          rampScore((walkedAway / rivalChoices) * 100, 48, 100, 1.25) *
            rivalWeight,
        )
      : 0;

  // 6. The Founder Whisperer
  const openedCount = decisions.filter((d) => d.openedFolder).length;
  const openRate = pitchesSeen > 0 ? openedCount / pitchesSeen : 0;
  const hitRate = hitRatePct / 100;
  const whispererProduct = openRate * hitRate * 100;
  const whispererScore =
    dealsCount > 0 ? rampScore(whispererProduct, 14, 52, 1.0) : 0;

  // 7 & 8. Geography
  const indiaInvestedM = invested
    .filter((d) => d.deal.countryCode === 'IN')
    .reduce((s, d) => s + d.investedM, 0);
  const nonIndiaInvestedM = totalInvestedM - indiaInvestedM;
  const indiaPct =
    totalInvestedM > 0 ? (indiaInvestedM / totalInvestedM) * 100 : 0;
  const nonIndiaPct =
    totalInvestedM > 0 ? (nonIndiaInvestedM / totalInvestedM) * 100 : 0;

  const geoDealWeight = dealsCount >= 3 ? 1 : dealsCount === 2 ? 0.75 : 0;
  const globetrotterScore = clampScore(
    rampScore(nonIndiaPct, 72, 95, 1.4) * geoDealWeight,
  );
  const homeTurfScore = clampScore(
    rampScore(indiaPct, 40, 72, 1.15) * geoDealWeight,
  );

  // 9. The Sector Specialist
  let maxSectorPct = 0;
  if (totalInvestedM > 0 && dealsCount >= 2) {
    const sectorTotals = new Map<string, number>();
    for (const d of invested) {
      sectorTotals.set(
        d.deal.sector,
        (sectorTotals.get(d.deal.sector) ?? 0) + d.investedM,
      );
    }
    let maxSectorM = 0;
    for (const amt of sectorTotals.values()) {
      if (amt > maxSectorM) maxSectorM = amt;
    }
    maxSectorPct = (maxSectorM / totalInvestedM) * 100;
  }
  const sectorScore =
    dealsCount >= 2 ? rampScore(maxSectorPct, 22, 50, 1.05) : 0;

  // 10. The Picky One
  const passedCount = decisions.filter(
    (d) => d.investedM === 0 && d.rivalOutcome === 'none',
  ).length;
  const passPct = pitchesSeen > 0 ? (passedCount / pitchesSeen) * 100 : 0;
  const pickyScore =
    pitchesSeen >= 6 ? rampScore(passPct, 52, 78, 1.15) : 0;

  const rawScores: Record<StyleId, number> = {
    all_in: allInScore,
    spray_and_pray: sprayScore,
    sniper: sniperScore,
    fomo_chaser: fomoScore,
    price_hawk: priceHawkScore,
    founder_whisperer: whispererScore,
    globetrotter: globetrotterScore,
    home_turf: homeTurfScore,
    sector_specialist: sectorScore,
    picky_one: pickyScore,
  };

  return (Object.keys(STYLE_META) as StyleId[]).map((id) => ({
    ...STYLE_META[id],
    score: rawScores[id],
  }));
}

export function determineArchetype(
  decisions: PitchDecision[],
  moic: number,
  hitRatePct: number,
  startingFundM: number = STARTING_FUND_M,
  rng: () => number = Math.random,
): InvestorArchetype {
  const result = getResultTier(moic);
  const allStyles = scoreInvestorStyles(decisions, hitRatePct, startingFundM);
  const sorted = [...allStyles].sort((a, b) => b.score - a.score);

  const topScore = sorted[0].score;
  const contenders = sorted.filter((s) => topScore - s.score <= 5);
  const winner = contenders[Math.floor(rng() * contenders.length)];

  const runnerUp =
    sorted.find((s) => s.id !== winner.id) ?? sorted[1] ?? winner;
  const topStyles = [winner, runnerUp];

  return {
    id: `${result.id}_${winner.id}`,
    resultId: result.id,
    resultLabel: result.label,
    styleId: winner.id,
    styleName: winner.name,
    styleShortName: winner.shortName,
    title: `${result.label} ${winner.shortName}`,
    icon: winner.icon,
    colour: winner.colour,
    description: winner.description,
    topStyles,
    allStyles: sorted,
  };
}

export function computePortfolioMetrics(
  decisions: PitchDecision[],
  remainingFundM: number,
  startingFundM: number = STARTING_FUND_M,
  fundMode: FundMode = 'quick',
  rng: () => number = Math.random,
): PortfolioMetrics {
  const invested = decisions.filter((d) => d.investedM > 0);
  const passed = decisions.filter((d) => d.investedM === 0);

  const cleanRemaining = round3(Math.max(0, remainingFundM));
  const totalInvestedM = round3(
    invested.reduce((s, d) => s + d.investedM, 0),
  );
  const totalDealReturnsM = round3(
    invested.reduce((s, d) => s + d.returnedM, 0),
  );
  const totalReturnedM = round3(totalDealReturnsM + cleanRemaining);
  const moic = round2(totalReturnedM / startingFundM);
  const irrPct = calculatePortfolioIrrPct(decisions, cleanRemaining, startingFundM);

  const profitableDealsCount = invested.filter(
    (d) => d.effectiveMultiple >= 1,
  ).length;
  const hitRatePct =
    invested.length > 0
      ? Math.round((profitableDealsCount / invested.length) * 100)
      : 0;

  // Calls streak: longest consecutive run of good investments (>= 1x)
  let bestCallsStreak = 0;
  let currentStreak = 0;
  for (const d of invested) {
    if (d.effectiveMultiple >= 1) {
      currentStreak++;
      if (currentStreak > bestCallsStreak) bestCallsStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }

  // Comeback deals: had a bad headline during the run and still ended above 3x
  const comebackDealIds = invested
    .filter((d) => d.hadBadHeadline && d.effectiveMultiple > 3)
    .map((d) => d.deal.id);

  // Spotted the real one: twin pairs where player backed the winner and skipped the twin
  const pairMap = new Map<string, { winner?: PitchDecision; twin?: PitchDecision }>();
  for (const d of decisions) {
    if (!d.deal.twinPairId) continue;
    const entry = pairMap.get(d.deal.twinPairId) ?? {};
    if (d.deal.isTwinWinner) entry.winner = d;
    else entry.twin = d;
    pairMap.set(d.deal.twinPairId, entry);
  }
  const spottedTwinWinnerIds: string[] = [];
  for (const pair of pairMap.values()) {
    if (
      pair.winner &&
      pair.twin &&
      pair.winner.investedM > 0 &&
      pair.twin.investedM === 0
    ) {
      spottedTwinWinnerIds.push(pair.winner.deal.id);
    }
  }

  let bestCall: PitchDecision | null = null;
  let worstCall: PitchDecision | null = null;
  for (const d of invested) {
    const netGain = d.returnedM - d.investedM;
    if (!bestCall || netGain > bestCall.returnedM - bestCall.investedM) {
      bestCall = d;
    }
    if (!worstCall || netGain < worstCall.returnedM - worstCall.investedM) {
      worstCall = d;
    }
  }

  let oneThatGotAway: PitchDecision | null = null;
  for (const d of passed) {
    if (
      d.deal.exitMultiple >= 2 &&
      (!oneThatGotAway ||
        d.deal.exitMultiple > oneThatGotAway.deal.exitMultiple)
    ) {
      oneThatGotAway = d;
    }
  }

  const lpOverruledDeals = invested.filter((d) => d.overruledLp);
  const lpOverruleCount = lpOverruledDeals.length;
  let lpOverruleMoic: number | null = null;
  if (lpOverruleCount > 0) {
    const overruleInvested = lpOverruledDeals.reduce((s, d) => s + d.investedM, 0);
    const overruleReturned = lpOverruledDeals.reduce((s, d) => s + d.returnedM, 0);
    lpOverruleMoic =
      overruleInvested > 0 ? round1(overruleReturned / overruleInvested) : 0;
  }

  const hotDeals = decisions.filter((d) => Boolean(d.deal.isHotDeal));
  const hotDealsTotalCount = hotDeals.length;
  const backedHotDeals = hotDeals.filter((d) => d.investedM > 0);
  const hotDealsBackedCount = backedHotDeals.length;
  const hotInvestedM = backedHotDeals.reduce((s, d) => s + d.investedM, 0);
  const hotReturnedM = backedHotDeals.reduce((s, d) => s + d.returnedM, 0);
  const hotDealsMoic =
    hotInvestedM > 0 ? round1(hotReturnedM / hotInvestedM) : 0;
  const hotDealsTimedOutCount = hotDeals.filter((d) => Boolean(d.timedOut)).length;

  const archetype = determineArchetype(decisions, moic, hitRatePct, startingFundM, rng);

  return {
    startingFundM,
    fundMode,
    totalInvestedM,
    totalDealReturnsM,
    totalReturnedM,
    remainingFundM: cleanRemaining,
    moic,
    irrPct,
    hitRatePct,
    dealsInvestedCount: invested.length,
    profitableDealsCount,
    pitchesSeenCount: decisions.length,
    bestCallsStreak,
    comebackDealIds,
    spottedTwinWinnerIds,
    bestCall,
    worstCall,
    oneThatGotAway,
    lpOverruleCount,
    lpOverruleMoic,
    hotDealsTotalCount,
    hotDealsBackedCount,
    hotDealsMoic,
    hotDealsTimedOutCount,
    archetype,
  };
}
