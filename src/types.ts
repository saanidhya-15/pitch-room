export type FounderGender = 'male' | 'female';

export type FundMode = 'quick' | 'full';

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
  eyeColorIndex: number;
  hairStyle: number;
  hairColorIndex: number;
  outfit: OutfitStyle;
  outfitColorIndex: number;
  accessory: AccessoryStyle;
  facialHair: 'none' | 'stubble' | 'beard' | 'mustache';
  poseStyle: 'standing' | 'seated';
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

export interface DeepDiveData {
  /** <= 30 words: how the product actually works, step by step */
  solution: string;
  /** <= 30 words: why it is hard for a competitor to copy */
  moat: string;
  /** <= 30 words: what the founders understood about the market that others missed */
  insight: string;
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
  roundSizeM: number;
  preMoneyM: number;
  minChequeM: number;
  founders: FounderProfile[];
  /** Strictly 3 short speech bubbles: [Problem, Solution, Market] */
  pitchLines: [string, string, string];
  /** Opening 1-line summary of what they're building (<= 20 words) */
  oneLiner: string;
  /** Concise revenue model shown on fact chips */
  businessModel: string;
  /** Optional free Deep Dive explanation (Solution, Moat, Founder insight) */
  deepDive: DeepDiveData;
  /** Problem bubble (<= 15 words) */
  problemLine: string;
  /** Market + tailwind bubble (<= 15 words) */
  marketLine: string;
  exitMultiple: number;
  yearsToExit: number;
  headline: string;
  outcomeTag: string;
  deskEvent?: DeskEvent;
  /** Big, well-known household-name winner (used for pacing in deck shuffling) */
  famous?: boolean;
  /** Twin pair metadata for end-screen "Spotted the real one" badge */
  twinPairId?: string;
  isTwinWinner?: boolean;
  /** True if this pitch is a Hot Deal (10-second decision timer) */
  isHotDeal?: boolean;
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
  originalAmountM: number;
  originalPreMoneyM: number;
  originalStakePct: number;
  rivalPreMoneyM: number;
  matchStakePct: number;
  topUpAmountM: number;
  topUpExtraM: number;
  founderPickedYou: boolean;
}

export interface NewsFlashItem {
  dealId: string;
  codeName: string;
  sector: string;
  headline: string;
  sentiment: 'good' | 'bad' | 'recovery' | 'missed';
  valueDeltaM: number;
  isPassedMiss?: boolean;
}

export interface LpSectorWarning {
  dealId: string;
  codeName: string;
  sector: string;
}

export interface NewsFlashPayload {
  yearNumber: number;
  items: NewsFlashItem[];
  fundValueBeforeM: number;
  fundValueAfterM: number;
}

export interface PitchDecision {
  deal: StartupDeal;
  investedM: number;
  effectivePreMoneyM: number;
  stakePct: number;
  effectiveMultiple: number;
  returnedM: number;
  openedFolder: boolean;
  rivalOutcome: RivalOutcome;
  /** True if this company received a negative headline in a Newspaper Flash */
  hadBadHeadline: boolean;
  /** Tracks last newspaper flash sentiment so final headline matches outcome */
  lastHeadlineSentiment?: 'good' | 'bad' | 'recovery';
  /** True if the player overruled an LP sector warning to complete this investment */
  overruledLp: boolean;
  /** True if the 10-second hot-deal decision timer expired and forced a pass */
  timedOut?: boolean;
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
  startingFundM: number;
  fundMode: FundMode;
  totalInvestedM: number;
  totalDealReturnsM: number;
  totalReturnedM: number;
  remainingFundM: number;
  moic: number;
  irrPct: number;
  hitRatePct: number;
  dealsInvestedCount: number;
  profitableDealsCount: number;
  pitchesSeenCount: number;
  bestCallsStreak: number;
  comebackDealIds: string[];
  spottedTwinWinnerIds: string[];
  bestCall: PitchDecision | null;
  worstCall: PitchDecision | null;
  oneThatGotAway: PitchDecision | null;
  lpOverruleCount: number;
  lpOverruleMoic: number | null;
  hotDealsTotalCount: number;
  hotDealsBackedCount: number;
  hotDealsMoic: number;
  hotDealsTimedOutCount: number;
  archetype: InvestorArchetype;
}

export interface LeaderboardEntry {
  name: string;
  irrPct: number;
  moic: number;
  rating: string;
  date: string;
  mode?: FundMode;
}

export interface GlobalLeaderboardEntry {
  id: string;
  fundName: string;
  irr: number;
  moic: number;
  archetype: string;
  mode: FundMode;
  dealsCount: number;
  date: string;
}

export interface GlobalLeaderboardResponse {
  entries: GlobalLeaderboardEntry[];
  total: number;
}

export interface SubmitGlobalRunPayload {
  playerId: string;
  fundName: string;
  irr: number;
  moic: number;
  archetype: string;
  mode: FundMode;
  dealsCount: number;
  date: string;
}

export interface SubmitGlobalRunResponse {
  rank: number;
  total: number;
  isNewBest: boolean;
  bestIrr: number;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export type PitchPhase =
  | 'entering'
  | 'pitching'
  | 'lp_warning'
  | 'cheque'
  | 'rival_offer'
  | 'news_flash'
  | 'reacting';

export interface GameHandle {
  state: {
    screen: GameScreen;
    fundName: string;
    fundMode: FundMode;
    startingFundM: number;
    estimatedFundValueM: number;
    score: number;
    lives: number;
    pitchIndex: number;
    remainingFundM: number;
    consecutivePasses: number;
    phase: PitchPhase;
    isHotDeal: boolean;
    decisionTimerRemaining: number | null;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startRun?(fundName?: string, mode?: FundMode): void;
  quickFinishForTest?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
