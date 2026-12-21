export type FounderGender = 'male' | 'female';

export type OutfitStyle =
  | 'hoodie'
  | 'blazer'
  | 'kurta'
  | 'labcoat'
  | 'tee'
  | 'oxford'
  | 'turtleneck'
  | 'jacket';

export type AccessoryStyle =
  | 'none'
  | 'glasses_rect'
  | 'glasses_round'
  | 'headphones'
  | 'laptop_bag'
  | 'glasses_headphones'
  | 'glasses_bag';

export interface FounderAppearance {
  id: string;
  gender: FounderGender;
  ageGroup: 'young' | 'mid' | 'senior';
  skinIndex: number;
  hairStyle: number;
  hairColorIndex: number;
  outfit: OutfitStyle;
  outfitColorIndex: number;
  accessory: AccessoryStyle;
  facialHair: 'none' | 'stubble' | 'beard' | 'mustache';
}

export interface FounderProfile {
  name: string;
  role: string;
  age: number;
  gender: FounderGender;
  styleHint?: OutfitStyle;
  education: string;
  totalExpYears: number;
  sectorsWorked: string;
  pastRoles: string;
  priorStartups: string;
  cofounderDynamic: string;
}

export type DeskEventType = 'reference_call' | 'partner_pushback';

export interface DeskEvent {
  type: DeskEventType;
  bannerText: string;
  buttonLabel: string;
  title: string;
  body: string;
}

export interface StartupDeal {
  id: string;
  codeName: string;
  realName: string;
  sector: string;
  sectorIcon: string;
  countryFlag: string;
  countryCode: string;
  year: number;
  yearRange: string;
  traction: string;
  roundSizeCr: number;
  preMoneyCr: number;
  minChequeCr: number;
  founders: FounderProfile[];
  /** Strictly 3 short speech bubbles (<= 15 words each): [Problem, Solution, Market] */
  pitchLines: [string, string, string];
  exitMultiple: number;
  yearsToExit: number;
  headline: string;
  outcomeTag: string;
  deskEvent?: DeskEvent;
}

export type RivalOutcome =
  | 'none'
  | 'founder_picked_you'
  | 'matched'
  | 'topped_up'
  | 'walked_away';

export interface RivalOffer {
  rivalName: string;
  multiplier: number;
  originalAmountCr: number;
  originalPreMoneyCr: number;
  originalStakePct: number;
  rivalPreMoneyCr: number;
  matchStakePct: number;
  topUpAmountCr: number;
  topUpExtraCr: number;
  founderPickedYou: boolean;
}

export interface PitchDecision {
  deal: StartupDeal;
  investedCr: number;
  effectivePreMoneyCr: number;
  stakePct: number;
  effectiveMultiple: number;
  returnedCr: number;
  openedFolder: boolean;
  rivalOutcome: RivalOutcome;
}

export type ResultTierId =
  | 'lost_the_fund'
  | 'survivor'
  | 'top_quartile'
  | 'legendary';

export type StyleId =
  | 'all_in'
  | 'spray_and_pray'
  | 'sniper'
  | 'fomo_chaser'
  | 'price_hawk'
  | 'founder_whisperer'
  | 'globetrotter'
  | 'home_turf'
  | 'sector_specialist'
  | 'picky_one';

export interface StyleScore {
  id: StyleId;
  name: string;
  shortName: string;
  score: number;
  icon: string;
  colour: string;
  description: string;
}

export interface InvestorArchetype {
  id: string;
  resultId: ResultTierId;
  resultLabel: string;
  styleId: StyleId;
  styleName: string;
  styleShortName: string;
  title: string;
  icon: string;
  colour: string;
  description: string;
  topStyles: StyleScore[];
  allStyles: StyleScore[];
}

export interface PortfolioMetrics {
  totalInvestedCr: number;
  totalDealReturnsCr: number;
  totalReturnedCr: number;
  remainingFundCr: number;
  moic: number;
  irrPct: number;
  hitRatePct: number;
  dealsInvestedCount: number;
  profitableDealsCount: number;
  pitchesSeenCount: number;
  bestCall: PitchDecision | null;
  worstCall: PitchDecision | null;
  oneThatGotAway: PitchDecision | null;
  archetype: InvestorArchetype;
}

export interface LeaderboardEntry {
  name: string;
  irrPct: number;
  moic: number;
  rating: string;
  date: string;
}

export type GameScreen = 'title' | 'fund_name' | 'playing' | 'gameover';

export type PitchPhase =
  | 'entering'
  | 'pitching'
  | 'deciding'
  | 'rival_offer'
  | 'reacting';

export interface GameHandle {
  state: {
    screen: GameScreen;
    fundName: string;
    score: number;
    lives: number;
    pitchIndex: number;
    remainingFundCr: number;
    consecutivePasses: number;
    phase: PitchPhase;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startRun?(fundName?: string): void;
  quickFinishForTest?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
