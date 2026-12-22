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
  roundSizeCr: number;
  preMoneyCr: number;
  minChequeCr: number;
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
  /** Twin pair metadata for "Beat the System" Déjà vu moments */
  twinPairId?: string;
  isTwinWinner?: boolean;
  isDejaVu?: boolean;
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

export interface NewsFlashItem {
  dealId: string;
  codeName: string;
  sector: string;
  headline: string;
  sentiment: 'good' | 'bad' | 'recovery' | 'missed';
  valueDeltaCr: number;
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
  fundValueBeforeCr: number;
  fundValueAfterCr: number;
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
  /** True if this company received a negative headline in a Newspaper Flash */
  hadBadHeadline: boolean;
  /** Tracks last newspaper flash sentiment so final headline matches outcome */
  lastHeadlineSentiment?: 'good' | 'bad' | 'recovery';
  /** True if the player overruled an LP sector warning to complete this investment */
  overruledLp: boolean;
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
  startingFundCr: number;
  fundMode: FundMode;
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
  bestCallsStreak: number;
  comebackDealIds: string[];
  spottedTwinWinnerIds: string[];
  bestCall: PitchDecision | null;
  worstCall: PitchDecision | null;
  oneThatGotAway: PitchDecision | null;
  lpOverruleCount: number;
  lpOverruleMoic: number | null;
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
    startingFundCr: number;
    estimatedFundValueCr: number;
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
  startRun?(fundName?: string, mode?: FundMode): void;
  quickFinishForTest?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
