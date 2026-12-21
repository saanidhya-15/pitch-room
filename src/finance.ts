import {
  InvestorArchetype,
  PitchDecision,
  PortfolioMetrics,
  ResultTierId,
  RivalOffer,
  StartupDeal,
  StyleId,
  StyleScore,
} from './types';

export const STARTING_FUND_CR = 500;
export const RIVAL_OFFER_BASE_CHANCE = 0.4;
export const RIVAL_OFFER_GUARANTEE_AFTER_MISSES = 2;

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Stake % = amount / (preMoney + amount) * 100 */
export function calculateStakePct(amountCr: number, preMoneyCr: number): number {
  if (amountCr <= 0 || preMoneyCr + amountCr <= 0) return 0;
  return round2((amountCr / (preMoneyCr + amountCr)) * 100);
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
  offerAmountCr: number,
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
  const rivalPreMoneyCr = Math.max(
    deal.preMoneyCr + 1,
    Math.round(deal.preMoneyCr * mult),
  );
  const originalStakePct = calculateStakePct(offerAmountCr, deal.preMoneyCr);
  const matchStakePct = calculateStakePct(offerAmountCr, rivalPreMoneyCr);

  // Exact amount needed to keep original stake at rivalPreMoneyCr:
  // topUp / (rivalPre + topUp) = orig / (origPre + orig) => topUp = orig * (rivalPre / origPre)
  const rawTopUp = offerAmountCr * (rivalPreMoneyCr / deal.preMoneyCr);
  const topUpAmountCr = Math.max(offerAmountCr + 0.5, round1(rawTopUp));
  const topUpExtraCr = round1(topUpAmountCr - offerAmountCr);

  const founderPickedYou = rng() < 0.2;
  const rivalName = RIVAL_FUNDS[Math.floor(rng() * RIVAL_FUNDS.length)];

  return {
    rivalName,
    multiplier: round2(rivalPreMoneyCr / deal.preMoneyCr),
    originalAmountCr: offerAmountCr,
    originalPreMoneyCr: deal.preMoneyCr,
    originalStakePct,
    rivalPreMoneyCr,
    matchStakePct,
    topUpAmountCr,
    topUpExtraCr,
    founderPickedYou,
  };
}

/**
 * Computes annualised portfolio IRR from the full INR 200 Cr fund cash flows:
 * - Year 0: -STARTING_FUND_CR (-200 Cr)
 * - Year t = deal.yearsToExit: +returnedCr for each invested deal
 * - Year horizon = max(5, max exit year): +remainingFundCr (uninvested cash returns at 1x, dragging down IRR)
 * Solved with Newton-Raphson refined by bisection for guaranteed stability.
 */
export function calculatePortfolioIrrPct(
  decisions: PitchDecision[],
  remainingFundCr: number,
): number {
  const investedDeals = decisions.filter((d) => d.investedCr > 0);
  const cashFlows: { year: number; amount: number }[] = [];

  let maxYear = 5;
  for (const d of investedDeals) {
    const yr = Math.max(1, d.deal.yearsToExit);
    if (yr > maxYear) maxYear = yr;
    if (d.returnedCr > 0) {
      cashFlows.push({ year: yr, amount: d.returnedCr });
    }
  }

  if (remainingFundCr > 0.001) {
    cashFlows.push({ year: maxYear, amount: remainingFundCr });
  }

  const totalInflow = cashFlows.reduce((sum, cf) => sum + cf.amount, 0);
  if (totalInflow <= 0.0001) {
    return -100;
  }

  const npv = (rate: number): number => {
    let val = -STARTING_FUND_CR;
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

  // Try Newton-Raphson from initial guess based on MOIC
  const moic = totalInflow / STARTING_FUND_CR;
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

  // Fallback / guaranteed bisection over [-0.95, 5.0]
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

/**
 * Maps a value onto 0..100 starting at `floor` and reaching 100 at `full`,
 * with an optional power exponent to prevent average play from maxing out.
 */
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
 * Computes 0–100 scores for all 10 investor styles.
 */
export function scoreInvestorStyles(
  decisions: PitchDecision[],
  hitRatePct: number,
): StyleScore[] {
  const invested = decisions.filter((d) => d.investedCr > 0);
  const totalInvestedCr = invested.reduce((s, d) => s + d.investedCr, 0);
  const dealsCount = invested.length;
  const pitchesSeen = decisions.length;

  // 1. The All-In: largest single cheque as % of fund (full score at 40%+)
  const largestChequeCr = invested.reduce(
    (max, d) => Math.max(max, d.investedCr),
    0,
  );
  const largestChequePct = (largestChequeCr / STARTING_FUND_CR) * 100;
  const allInScore = rampScore(largestChequePct, 12, 40, 1.05);

  // 2. The Spray and Pray: number of deals done (full score at 12+)
  const sprayScore = rampScore(dealsCount, 5, 12, 1.15);

  // 3. The Sniper: 4 to 6 deals with each cheque at 10% to 30% of the fund
  let sniperScore = 0;
  if (dealsCount >= 4 && dealsCount <= 6) {
    let chequeFitSum = 0;
    for (const d of invested) {
      const sharePct = (d.investedCr / STARTING_FUND_CR) * 100;
      if (sharePct >= 10 && sharePct <= 30) {
        chequeFitSum += 1;
      } else if (sharePct >= 8 && sharePct < 10) {
        chequeFitSum += (sharePct - 8) / 2;
      } else if (sharePct > 30 && sharePct <= 35) {
        chequeFitSum += (35 - sharePct) / 5;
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

  const fomoScore =
    rivalChoices >= 2
      ? rampScore((matchedOrTopped / rivalChoices) * 100, 40, 100, 1.25)
      : 0;
  const priceHawkScore =
    rivalChoices >= 2
      ? rampScore((walkedAway / rivalChoices) * 100, 35, 100, 1.15)
      : 0;

  // 6. The Founder Whisperer: % of pitches where Founder File was opened * hit rate
  const openedCount = decisions.filter((d) => d.openedFolder).length;
  const openRate = pitchesSeen > 0 ? openedCount / pitchesSeen : 0;
  const hitRate = hitRatePct / 100;
  const whispererProduct = openRate * hitRate * 100;
  const whispererScore =
    dealsCount > 0 ? rampScore(whispererProduct, 18, 70, 1.05) : 0;

  // 7 & 8. Geography: Globetrotter (% outside India) & Home Turf (% in India)
  const indiaInvestedCr = invested
    .filter((d) => d.deal.countryCode === 'IN')
    .reduce((s, d) => s + d.investedCr, 0);
  const nonIndiaInvestedCr = totalInvestedCr - indiaInvestedCr;
  const indiaPct =
    totalInvestedCr > 0 ? (indiaInvestedCr / totalInvestedCr) * 100 : 0;
  const nonIndiaPct =
    totalInvestedCr > 0 ? (nonIndiaInvestedCr / totalInvestedCr) * 100 : 0;

  // Deal pool is ~62% non-India / ~38% India, so Globetrotter ramps from a higher floor
  // and 2-deal portfolios are lightly dampened so random pairs don't skew geographic styles.
  const geoDealWeight = dealsCount >= 3 ? 1 : dealsCount === 2 ? 0.75 : 0;
  const globetrotterScore = clampScore(
    rampScore(nonIndiaPct, 62, 92, 1.3) * geoDealWeight,
  );
  const homeTurfScore = clampScore(
    rampScore(indiaPct, 38, 72, 1.15) * geoDealWeight,
  );

  // 9. The Sector Specialist: % of capital in a single sector (full score at 60%+)
  let maxSectorPct = 0;
  if (totalInvestedCr > 0 && dealsCount >= 2) {
    const sectorTotals = new Map<string, number>();
    for (const d of invested) {
      sectorTotals.set(
        d.deal.sector,
        (sectorTotals.get(d.deal.sector) ?? 0) + d.investedCr,
      );
    }
    let maxSectorCr = 0;
    for (const amt of sectorTotals.values()) {
      if (amt > maxSectorCr) maxSectorCr = amt;
    }
    maxSectorPct = (maxSectorCr / totalInvestedCr) * 100;
  }
  const sectorScore =
    dealsCount >= 2 ? rampScore(maxSectorPct, 25, 60, 1.05) : 0;

  // 10. The Picky One: % of pitches purely passed on (excludes rival walk-aways)
  const passedCount = decisions.filter(
    (d) => d.investedCr === 0 && d.rivalOutcome === 'none',
  ).length;
  const passPct = pitchesSeen > 0 ? (passedCount / pitchesSeen) * 100 : 0;
  const pickyScore =
    pitchesSeen >= 6 ? rampScore(passPct, 58, 88, 1.35) : 0;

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

/**
 * Determines the two-part Investor Archetype (Result + Style).
 * Picks the highest-scoring style; if two or more top styles are within 5 points,
 * picks at random among them.
 */
export function determineArchetype(
  decisions: PitchDecision[],
  moic: number,
  hitRatePct: number,
  rng: () => number = Math.random,
): InvestorArchetype {
  const result = getResultTier(moic);
  const allStyles = scoreInvestorStyles(decisions, hitRatePct);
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
  remainingFundCr: number,
  rng: () => number = Math.random,
): PortfolioMetrics {
  const invested = decisions.filter((d) => d.investedCr > 0);
  const passed = decisions.filter((d) => d.investedCr === 0);

  const cleanRemaining = round1(Math.max(0, remainingFundCr));
  const totalInvestedCr = round1(
    invested.reduce((s, d) => s + d.investedCr, 0),
  );
  const totalDealReturnsCr = round1(
    invested.reduce((s, d) => s + d.returnedCr, 0),
  );
  // Uninvested cash comes back at 1x
  const totalReturnedCr = round1(totalDealReturnsCr + cleanRemaining);
  const moic = round2(totalReturnedCr / STARTING_FUND_CR);
  const irrPct = calculatePortfolioIrrPct(decisions, cleanRemaining);

  const profitableDealsCount = invested.filter(
    (d) => d.effectiveMultiple >= 1,
  ).length;
  const hitRatePct =
    invested.length > 0
      ? Math.round((profitableDealsCount / invested.length) * 100)
      : 0;

  let bestCall: PitchDecision | null = null;
  let worstCall: PitchDecision | null = null;
  for (const d of invested) {
    const netGain = d.returnedCr - d.investedCr;
    if (!bestCall || netGain > bestCall.returnedCr - bestCall.investedCr) {
      bestCall = d;
    }
    if (!worstCall || netGain < worstCall.returnedCr - worstCall.investedCr) {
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

  const archetype = determineArchetype(decisions, moic, hitRatePct, rng);

  return {
    totalInvestedCr,
    totalDealReturnsCr,
    totalReturnedCr,
    remainingFundCr: cleanRemaining,
    moic,
    irrPct,
    hitRatePct,
    dealsInvestedCount: invested.length,
    profitableDealsCount,
    pitchesSeenCount: decisions.length,
    bestCall,
    worstCall,
    oneThatGotAway,
    archetype,
  };
}
