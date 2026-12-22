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

export const QUICK_FUND_CR = 300;
export const FULL_FUND_CR = 500;
export const STARTING_FUND_CR = QUICK_FUND_CR;
export const RIVAL_OFFER_BASE_CHANCE = 0.4;
export const RIVAL_OFFER_GUARANTEE_AFTER_MISSES = 2;

export function getFundSizeForMode(mode: FundMode): number {
  return mode === 'full' ? FULL_FUND_CR : QUICK_FUND_CR;
}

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
  currentFundValueCr: number,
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
  let runningValue = currentFundValueCr;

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
      let deltaCr: number;

      if (isRecovery && extra?.news.recovery) {
        sentiment = 'recovery';
        suffix = extra.news.recovery;
        // Rebound adds back prior markdown + positive momentum
        deltaCr = round1(decision.investedCr * Math.min(3.2, Math.max(1.2, mult * 0.25)));
        decision.lastHeadlineSentiment = 'recovery';
      } else if (mult === 0) {
        // Strict invariant: 0x companies must NEVER have a positive headline and must state shutdown plainly
        sentiment = 'bad';
        suffix = extra?.news.bad && /shut|collaps|fold|bankrupt/i.test(extra.news.bad)
          ? extra.news.bad
          : 'shuts down';
        deltaCr = round1(-decision.investedCr);
        decision.hadBadHeadline = true;
        decision.lastHeadlineSentiment = 'bad';
      } else if (mult < 1) {
        sentiment = 'bad';
        suffix = extra?.news.bad ?? 'struggling badly';
        deltaCr = round1(-decision.investedCr * (1 - mult));
        decision.hadBadHeadline = true;
        decision.lastHeadlineSentiment = 'bad';
      } else {
        // Winner (mult >= 1): if it's a real comeback company, 45% chance it shows its rough patch first
        const canShowComebackPatch = Boolean(extra?.news.earlyBad) && !decision.hadBadHeadline && mult > 3;
        if (canShowComebackPatch && rng() < 0.45) {
          sentiment = 'bad';
          suffix = extra!.news.earlyBad!;
          deltaCr = round1(-decision.investedCr * 0.45);
          decision.hadBadHeadline = true;
          decision.lastHeadlineSentiment = 'bad';
        } else {
          sentiment = 'good';
          suffix = extra?.news.good ?? 'raises big round';
          deltaCr = round1(decision.investedCr * Math.min(2.8, Math.max(0.6, mult * 0.22)));
          decision.lastHeadlineSentiment = 'good';
        }
      }

      runningValue = round1(Math.max(0, runningValue + deltaCr));
      items.push({
        dealId: decision.deal.id,
        codeName: decision.deal.codeName,
        sector: decision.deal.sector,
        headline: formatHeadline(decision.deal.codeName, suffix),
        sentiment,
        valueDeltaCr: deltaCr,
      });
    }
  }

  // In about half of flashes, add at most 1 "You passed" headline for a big (5x+) passed startup
  const qualifyingMissed = passedDecisions.filter(
    (d) =>
      d.investedCr === 0 &&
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
      valueDeltaCr: 0,
      isPassedMiss: true,
    });
  }

  return {
    yearNumber,
    items,
    fundValueBeforeCr: round1(currentFundValueCr),
    fundValueAfterCr: round1(runningValue),
  };
}

/**
 * Computes annualised portfolio IRR from the full fund cash flows:
 * - Year 0: -startingFundCr
 * - Year t = deal.yearsToExit: +returnedCr for each invested deal
 * - Year horizon = max(5, max exit year): +remainingFundCr (uninvested cash returns at 1x)
 */
export function calculatePortfolioIrrPct(
  decisions: PitchDecision[],
  remainingFundCr: number,
  startingFundCr: number = STARTING_FUND_CR,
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
    let val = -startingFundCr;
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

  const moic = totalInflow / startingFundCr;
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
 * Computes 0–100 scores for all 10 investor styles. All cheque rules are % of startingFundCr.
 */
export function scoreInvestorStyles(
  decisions: PitchDecision[],
  hitRatePct: number,
  startingFundCr: number = STARTING_FUND_CR,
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
  const largestChequePct = (largestChequeCr / startingFundCr) * 100;
  const allInScore = rampScore(largestChequePct, 12, 40, 1.05);

  // 2. The Spray and Pray: number of deals done (full score at 12+)
  const sprayScore = rampScore(dealsCount, 5, 12, 1.15);

  // 3. The Sniper: 4 to 6 deals with each cheque at 10% to 30% of the fund
  let sniperScore = 0;
  if (dealsCount >= 4 && dealsCount <= 6) {
    let chequeFitSum = 0;
    for (const d of invested) {
      const sharePct = (d.investedCr / startingFundCr) * 100;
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

  // 6. The Founder Whisperer
  const openedCount = decisions.filter((d) => d.openedFolder).length;
  const openRate = pitchesSeen > 0 ? openedCount / pitchesSeen : 0;
  const hitRate = hitRatePct / 100;
  const whispererProduct = openRate * hitRate * 100;
  const whispererScore =
    dealsCount > 0 ? rampScore(whispererProduct, 18, 70, 1.05) : 0;

  // 7 & 8. Geography
  const indiaInvestedCr = invested
    .filter((d) => d.deal.countryCode === 'IN')
    .reduce((s, d) => s + d.investedCr, 0);
  const nonIndiaInvestedCr = totalInvestedCr - indiaInvestedCr;
  const indiaPct =
    totalInvestedCr > 0 ? (indiaInvestedCr / totalInvestedCr) * 100 : 0;
  const nonIndiaPct =
    totalInvestedCr > 0 ? (nonIndiaInvestedCr / totalInvestedCr) * 100 : 0;

  const geoDealWeight = dealsCount >= 3 ? 1 : dealsCount === 2 ? 0.75 : 0;
  const globetrotterScore = clampScore(
    rampScore(nonIndiaPct, 62, 92, 1.3) * geoDealWeight,
  );
  const homeTurfScore = clampScore(
    rampScore(indiaPct, 38, 72, 1.15) * geoDealWeight,
  );

  // 9. The Sector Specialist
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

  // 10. The Picky One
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

export function determineArchetype(
  decisions: PitchDecision[],
  moic: number,
  hitRatePct: number,
  startingFundCr: number = STARTING_FUND_CR,
  rng: () => number = Math.random,
): InvestorArchetype {
  const result = getResultTier(moic);
  const allStyles = scoreInvestorStyles(decisions, hitRatePct, startingFundCr);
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
  startingFundCr: number = STARTING_FUND_CR,
  fundMode: FundMode = 'quick',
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
  const totalReturnedCr = round1(totalDealReturnsCr + cleanRemaining);
  const moic = round2(totalReturnedCr / startingFundCr);
  const irrPct = calculatePortfolioIrrPct(decisions, cleanRemaining, startingFundCr);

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
      pair.winner.investedCr > 0 &&
      pair.twin.investedCr === 0
    ) {
      spottedTwinWinnerIds.push(pair.winner.deal.id);
    }
  }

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

  const lpOverruledDeals = invested.filter((d) => d.overruledLp);
  const lpOverruleCount = lpOverruledDeals.length;
  let lpOverruleMoic: number | null = null;
  if (lpOverruleCount > 0) {
    const overruleInvested = lpOverruledDeals.reduce((s, d) => s + d.investedCr, 0);
    const overruleReturned = lpOverruledDeals.reduce((s, d) => s + d.returnedCr, 0);
    lpOverruleMoic =
      overruleInvested > 0 ? round1(overruleReturned / overruleInvested) : 0;
  }

  const archetype = determineArchetype(decisions, moic, hitRatePct, startingFundCr, rng);

  return {
    startingFundCr,
    fundMode,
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
    bestCallsStreak,
    comebackDealIds,
    spottedTwinWinnerIds,
    bestCall,
    worstCall,
    oneThatGotAway,
    lpOverruleCount,
    lpOverruleMoic,
    archetype,
  };
}
