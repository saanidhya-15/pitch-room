import {
  FundMode,
  GlobalLeaderboardResponse,
  LeaderboardEntry,
  LpSectorWarning,
  NewsFlashPayload,
  PitchDecision,
  PitchPhase,
  PortfolioMetrics,
  RivalOffer,
  StartupDeal,
  SubmitGlobalRunResponse,
} from './types';
import { gameAudio } from './audio';
import {
  buildChequeSliderStops,
  calculateStakePct,
  formatUsd,
  QUICK_FUND_M,
  round3,
} from './finance';
import { sharePortfolioCard } from './share';
import { getFounderPortraitDataUrl, MouthFrame } from './founderSprites';
import { DEFAULT_FUND_NAME } from './storage';

const COUNTRY_NAMES: Record<string, string> = {
  IN: 'India',
  US: 'United States',
  AU: 'Australia',
  CA: 'Canada',
  SE: 'Sweden',
  UK: 'United Kingdom',
  SG: 'Singapore',
  ID: 'Indonesia',
  BR: 'Brazil',
  AR: 'Argentina',
  CN: 'China',
  NG: 'Nigeria',
  DE: 'Germany',
};

export interface UIHandlers {
  onStartFromTitle: (fundName: string, mode: FundMode) => void;
  onOpenHomeLeaderboard: () => void;
  onFetchGlobalLeaderboard: (mode: FundMode) => Promise<GlobalLeaderboardResponse | null>;
  onHearPitch: () => void;
  onOpenFolder: () => void;
  onPassDeal: () => void;
  onOpenChequeDrawer: () => void;
  onCloseChequeDrawer: () => void;
  onConfirmCheque: (amountM: number) => void;
  onLpWarningInvest: () => void;
  onLpWarningPass: () => void;
  onRivalChoice: (choice: 'match' | 'topup' | 'walk' | 'founder_picked') => void;
  onCloseNewsFlash: () => void;
  onRequestCloseFund: () => void;
  onCancelCloseFund: () => void;
  onConfirmCloseFund: () => void;
  onSaveScore: (name: string) => Promise<LeaderboardEntry[]>;
  onPlayAgain: () => void;
  onRevealNextCard: () => void;
  onRevealAllCards: () => void;
  onLipSync: (speakerIdx: number, mouth: MouthFrame, speaking: boolean) => void;
  onPitchTypingComplete: () => void;
  onDismissHotDealIntro: () => void;
}

export class PitchRoomUI {
  private handlers: UIHandlers;

  // Title & mode elements
  private stageEl = document.getElementById('stage')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnModeQuick = document.getElementById('btn-mode-quick') as HTMLButtonElement;
  private btnModeFull = document.getElementById('btn-mode-full') as HTMLButtonElement;
  private titleFundNameInput = document.getElementById('title-fund-name-input') as HTMLInputElement;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnHomeLeaderboard = document.getElementById('btn-home-leaderboard') as HTMLButtonElement;

  private leaderboardModal = document.getElementById('leaderboard-modal')!;
  private btnLbTabGlobal = document.getElementById('btn-lb-tab-global') as HTMLButtonElement;
  private btnLbTabLocal = document.getElementById('btn-lb-tab-local') as HTMLButtonElement;
  private lbModeRow = document.getElementById('lb-mode-row')!;
  private btnLbModeQuick = document.getElementById('btn-lb-mode-quick') as HTMLButtonElement;
  private btnLbModeFull = document.getElementById('btn-lb-mode-full') as HTMLButtonElement;
  private lbStatusBanner = document.getElementById('lb-status-banner')!;
  private homeLbList = document.getElementById('home-lb-list')!;
  private btnCloseLeaderboard = document.getElementById('btn-close-leaderboard') as HTMLButtonElement;

  // Top HUD
  private topHud = document.getElementById('top-hud')!;
  private hudFundName = document.getElementById('hud-fund-name')!;
  private hudPitchLabel = document.getElementById('hud-pitch-label')!;
  private hudDealsLabel = document.getElementById('hud-deals-label')!;
  private hudFundLabel = document.getElementById('hud-fund-label')!;
  private hudValueMeter = document.getElementById('hud-value-meter')!;
  private hudValueLabel = document.getElementById('hud-value-label')!;
  private btnCloseFund = document.getElementById('btn-close-fund') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private firstRunTip = document.getElementById('first-run-tip')!;
  private deskEventBanner = document.getElementById('desk-event-banner')!;
  private deskEventText = document.getElementById('desk-event-text')!;
  private btnDeskEvent = document.getElementById('btn-desk-event') as HTMLButtonElement;
  private swipeIndicator = document.getElementById('swipe-indicator')!;

  // Bottom gameplay deck
  private bottomDeck = document.getElementById('bottom-deck')!;
  private speechBubble = document.getElementById('speech-bubble')!;
  private dealChips = document.getElementById('deal-chips')!;
  private speakerName = document.getElementById('speaker-name')!;
  private hotDealTag = document.getElementById('hot-deal-tag')!;
  private dealCodename = document.getElementById('deal-codename')!;
  private deepDiveKicker = document.getElementById('deep-dive-kicker')!;
  private deepDiveModel = document.getElementById('deep-dive-model')!;
  private speechText = document.getElementById('speech-text')!;
  private btnDeepDiveNext = document.getElementById('btn-deep-dive-next') as HTMLButtonElement;
  private deepDiveCard = document.getElementById('deep-dive-card')!;
  private ddSummaryModel = document.getElementById('dd-summary-model')!;
  private ddSummarySolution = document.getElementById('dd-summary-solution')!;
  private ddSummaryMoat = document.getElementById('dd-summary-moat')!;
  private ddSummaryInsight = document.getElementById('dd-summary-insight')!;
  private pitchExtraBubbles = document.getElementById('pitch-extra-bubbles')!;
  private pitchProblemText = document.getElementById('pitch-problem-text')!;
  private pitchMarketText = document.getElementById('pitch-market-text')!;
  private pitchToolsRow = document.getElementById('pitch-tools-row')!;
  private btnHearPitch = document.getElementById('btn-hear-pitch') as HTMLButtonElement;
  private btnOpenFolder = document.getElementById('btn-open-folder') as HTMLButtonElement;
  private btnDeepDive = document.getElementById('btn-deep-dive') as HTMLButtonElement;

  // Always-visible Pass/Invest bar & Cheque drawer
  private primaryActions = document.getElementById('primary-actions')!;
  private forcedDeployBanner = document.getElementById('forced-deploy-banner')!;
  private btnPassMain = document.getElementById('btn-pass-main') as HTMLButtonElement;
  private btnInvestMain = document.getElementById('btn-invest-main') as HTMLButtonElement;
  private investTimerWrap = document.getElementById('invest-timer-wrap')!;
  private investTimerSvg = document.getElementById('invest-timer-svg')!;
  private investTimerArc = document.getElementById('invest-timer-arc')!;
  private investTimerNum = document.getElementById('invest-timer-num')!;

  private chequeDrawer = document.getElementById('cheque-drawer')!;
  private chequeRangeLabel = document.getElementById('cheque-range-label')!;
  private liveStakeLabel = document.getElementById('live-stake-label')!;
  private chequeSlider = document.getElementById('cheque-slider') as HTMLInputElement;
  private chequeNumber = document.getElementById('cheque-number') as HTMLInputElement;
  private chequeCapLabel = document.getElementById('cheque-cap-label')!;
  private chequeCapNote = document.getElementById('cheque-cap-note')!;
  private btnChequeBack = document.getElementById('btn-cheque-back') as HTMLButtonElement;
  private btnConfirmCheque = document.getElementById('btn-confirm-cheque') as HTMLButtonElement;

  // Modals
  private dossierModal = document.getElementById('dossier-modal')!;
  private dossierTabs = document.getElementById('dossier-tabs')!;
  private dossierHeading = document.getElementById('dossier-heading')!;
  private dossierTimerPill = document.getElementById('dossier-timer-pill')!;
  private dossierBody = document.getElementById('dossier-body')!;
  private btnCloseDossier = document.getElementById('btn-close-dossier') as HTMLButtonElement;

  private intelModal = document.getElementById('intel-modal')!;
  private intelHeading = document.getElementById('intel-heading')!;
  private intelBody = document.getElementById('intel-body')!;
  private btnCloseIntel = document.getElementById('btn-close-intel') as HTMLButtonElement;

  private hotDealIntroModal = document.getElementById('hot-deal-intro-modal')!;
  private btnHotDealGotIt = document.getElementById('btn-hot-deal-got-it') as HTMLButtonElement;

  private rivalModal = document.getElementById('rival-modal')!;
  private rivalHeading = document.getElementById('rival-heading')!;
  private rivalFirstTip = document.getElementById('rival-first-tip')!;
  private rivalBody = document.getElementById('rival-body')!;

  private lpWarningModal = document.getElementById('lp-warning-modal')!;
  private lpWarningBody = document.getElementById('lp-warning-body')!;
  private lpWarningForcedNote = document.getElementById('lp-warning-forced-note')!;
  private btnLpInvest = document.getElementById('btn-lp-invest') as HTMLButtonElement;
  private btnLpPass = document.getElementById('btn-lp-pass') as HTMLButtonElement;

  private newsFlashModal = document.getElementById('news-flash-modal')!;
  private newsFlashSub = document.getElementById('news-flash-sub')!;
  private newsFirstTip = document.getElementById('news-first-tip')!;
  private newsFlashList = document.getElementById('news-flash-list')!;
  private newsValueDelta = document.getElementById('news-value-delta')!;
  private btnCloseNewsFlash = document.getElementById('btn-close-news-flash') as HTMLButtonElement;

  private closeFundModal = document.getElementById('close-fund-modal')!;
  private closeFundSummary = document.getElementById('close-fund-summary')!;
  private btnCancelCloseFund = document.getElementById('btn-cancel-close-fund') as HTMLButtonElement;
  private btnConfirmCloseFund = document.getElementById('btn-confirm-close-fund') as HTMLButtonElement;

  private endOverlay = document.getElementById('end-overlay')!;

  // UI state
  private selectedMode: FundMode = 'quick';
  private lbActiveTab: 'global' | 'local' = 'global';
  private lbGlobalMode: FundMode = 'quick';
  private localLeaderboardCache: LeaderboardEntry[] = [];
  private globalLbRequestId = 0;
  private activeDeskEvent: { title: string; body: string } | null = null;
  private scoreSavedThisRun = false;
  private activeDeal: StartupDeal | null = null;
  private currentPhase: PitchPhase = 'entering';
  private currentRemainingFundM = QUICK_FUND_M;
  private currentChequeM = 0.25;
  private chequeSliderStops: number[] = [0.25];
  private currentFundName = DEFAULT_FUND_NAME;
  private pitchExpanded = false;

  // Speaker rotation, typewriter & lip-sync state
  private speakerCursor = 0;
  private activeSpeakerIdx = 0;
  private typeTimer: number | null = null;
  private typingFullText = '';
  private typingTargetEl: HTMLElement | null = null;
  private typingOnDone: (() => void) | null = null;

  // Deep Dive flow state: 0 = idle, 1 = Solution, 2 = Moat, 3 = Insight, 4 = summary card
  private deepDiveStep = 0;
  private deepDiveCardOpen = false;

  // Touch swipe tracking on founders
  private swipeStartX = 0;
  private swipeStartY = 0;
  private swipeTracking = false;

  constructor(handlers: UIHandlers) {
    this.handlers = handlers;
    this.detectKeyboardCapability();
    this.bindEvents();
    this.bindSwipeGestures();
    this.bindKeyboardShortcuts();
    this.refreshMuteButton();
    window.addEventListener('resize', () => {
      if (this.activeDeal && !this.dealChips.classList.contains('hidden')) {
        this.fitDealStrip(this.activeDeal);
      }
    });
  }

  private detectKeyboardCapability(): void {
    if (window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      document.body.classList.add('has-keyboard');
    }
    window.addEventListener(
      'keydown',
      () => {
        document.body.classList.add('has-keyboard');
      },
      { passive: true },
    );
  }

  private bindEvents(): void {
    const selectMode = (mode: FundMode) => {
      gameAudio.unlockAndStart();
      gameAudio.playClick();
      this.selectedMode = mode;
      this.btnModeQuick.classList.toggle('active', mode === 'quick');
      this.btnModeFull.classList.toggle('active', mode === 'full');
    };

    this.btnModeQuick.addEventListener('click', () => selectMode('quick'));
    this.btnModeFull.addEventListener('click', () => selectMode('full'));

    this.btnStart.addEventListener('click', () => {
      gameAudio.unlockAndStart();
      gameAudio.playClick();
      const raw = this.titleFundNameInput.value.trim().slice(0, 24);
      this.handlers.onStartFromTitle(raw || this.currentFundName || DEFAULT_FUND_NAME, this.selectedMode);
    });

    this.titleFundNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !this.btnStart.disabled) {
        e.preventDefault();
        this.btnStart.click();
      }
    });

    this.btnHomeLeaderboard.addEventListener('click', () => {
      gameAudio.unlockAndStart();
      gameAudio.playClick();
      this.handlers.onOpenHomeLeaderboard();
    });

    this.btnCloseLeaderboard.addEventListener('click', () => {
      gameAudio.playClick();
      this.leaderboardModal.classList.add('hidden');
    });

    this.btnLbTabGlobal.addEventListener('click', () => {
      gameAudio.playClick();
      this.switchLeaderboardTab('global');
    });

    this.btnLbTabLocal.addEventListener('click', () => {
      gameAudio.playClick();
      this.switchLeaderboardTab('local');
    });

    this.btnLbModeQuick.addEventListener('click', () => {
      gameAudio.playClick();
      this.lbGlobalMode = 'quick';
      this.syncLeaderboardControls();
      if (this.lbActiveTab === 'global') {
        void this.loadAndRenderGlobalLeaderboard('quick');
      }
    });

    this.btnLbModeFull.addEventListener('click', () => {
      gameAudio.playClick();
      this.lbGlobalMode = 'full';
      this.syncLeaderboardControls();
      if (this.lbActiveTab === 'global') {
        void this.loadAndRenderGlobalLeaderboard('full');
      }
    });

    this.btnMute.addEventListener('click', () => {
      gameAudio.unlockAndStart();
      gameAudio.toggleMute();
      this.refreshMuteButton();
    });

    this.btnCloseFund.addEventListener('click', () => {
      gameAudio.playClick();
      this.handlers.onRequestCloseFund();
    });

    this.btnCancelCloseFund.addEventListener('click', () => {
      gameAudio.playClick();
      this.closeFundModal.classList.add('hidden');
      this.handlers.onCancelCloseFund();
    });

    this.btnConfirmCloseFund.addEventListener('click', () => {
      gameAudio.playClick();
      this.closeFundModal.classList.add('hidden');
      this.handlers.onConfirmCloseFund();
    });

    this.firstRunTip.addEventListener('click', () => {
      this.hideFirstRunTip();
    });

    this.btnHearPitch.addEventListener('click', () => {
      gameAudio.playClick();
      this.handlers.onHearPitch();
    });

    this.btnOpenFolder.addEventListener('click', () => {
      this.handlers.onOpenFolder();
    });

    this.btnDeepDive.addEventListener('click', () => {
      if (this.currentPhase !== 'pitching' || !this.activeDeal) return;
      gameAudio.playClick();
      this.hideFirstRunTip();
      this.handleDeepDiveButton();
    });

    this.btnDeepDiveNext.addEventListener('click', () => {
      if (this.currentPhase !== 'pitching' || !this.activeDeal) return;
      gameAudio.playClick();
      this.advanceDeepDive();
    });

    this.speechBubble.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button')) return;
      if (this.typeTimer !== null) {
        this.finishTypingImmediately();
      } else if (this.deepDiveStep >= 1 && this.deepDiveStep <= 3) {
        gameAudio.playClick();
        this.advanceDeepDive();
      }
    });

    this.btnPassMain.addEventListener('click', () => {
      if (this.btnPassMain.disabled) return;
      this.handlers.onPassDeal();
    });

    this.btnInvestMain.addEventListener('click', () => {
      if (this.btnInvestMain.disabled) return;
      gameAudio.playClick();
      this.handlers.onOpenChequeDrawer();
    });

    this.btnChequeBack.addEventListener('click', () => {
      gameAudio.playClick();
      this.handlers.onCloseChequeDrawer();
    });

    this.btnConfirmCheque.addEventListener('click', () => {
      if (!this.activeDeal) return;
      const amt = this.getClampedCheque();
      const { maxM } = this.getChequeCap();
      if (amt < this.activeDeal.minChequeM || amt > maxM) {
        return;
      }
      this.handlers.onConfirmCheque(amt);
    });

    this.chequeSlider.addEventListener('input', () => {
      const idx = Math.round(parseFloat(this.chequeSlider.value));
      const stopVal = this.chequeSliderStops[idx];
      if (Number.isFinite(stopVal)) {
        this.currentChequeM = round3(stopVal);
        this.chequeNumber.value = this.formatChequeInput(this.currentChequeM);
        this.showChequeCapNote(null);
        this.updateLiveStake();
      }
    });

    this.chequeNumber.addEventListener('input', () => {
      const val = parseFloat(this.chequeNumber.value);
      if (Number.isFinite(val)) {
        const { maxM, cappedByRound } = this.getChequeCap();
        if (val > maxM + 0.0005) {
          this.currentChequeM = maxM;
          this.chequeNumber.value = this.formatChequeInput(maxM);
          this.chequeSlider.value = String(this.findNearestSliderIndex(maxM));
          this.showChequeCapNote(
            cappedByRound ? "Can't invest more than the round size." : null,
          );
          this.updateLiveStake();
          return;
        }
        this.showChequeCapNote(null);
        const clamped = this.clampCheque(val);
        this.currentChequeM = clamped;
        this.chequeSlider.value = String(this.findNearestSliderIndex(clamped));
        this.updateLiveStake();
      }
    });

    this.chequeNumber.addEventListener('blur', () => {
      const val = parseFloat(this.chequeNumber.value);
      const { maxM, cappedByRound } = this.getChequeCap();
      if (Number.isFinite(val) && val > maxM + 0.0005 && cappedByRound) {
        this.showChequeCapNote("Can't invest more than the round size.");
      }
      const clamped = this.clampCheque(Number.isFinite(val) ? val : this.currentChequeM);
      this.currentChequeM = clamped;
      this.chequeNumber.value = this.formatChequeInput(clamped);
      this.chequeSlider.value = String(this.findNearestSliderIndex(clamped));
      this.updateLiveStake();
    });

    this.btnCloseDossier.addEventListener('click', () => {
      gameAudio.playClick();
      this.dossierModal.classList.add('hidden');
    });

    this.btnDeskEvent.addEventListener('click', () => {
      this.openActiveDeskEvent();
    });

    this.btnCloseIntel.addEventListener('click', () => {
      gameAudio.playClick();
      this.intelModal.classList.add('hidden');
    });

    this.btnHotDealGotIt.addEventListener('click', () => {
      gameAudio.playClick();
      this.handlers.onDismissHotDealIntro();
    });

    this.btnCloseNewsFlash.addEventListener('click', () => {
      gameAudio.playClick();
      this.newsFlashModal.classList.add('hidden');
      this.handlers.onCloseNewsFlash();
    });

    this.btnLpInvest.addEventListener('click', () => {
      gameAudio.playClick();
      this.handlers.onLpWarningInvest();
    });

    this.btnLpPass.addEventListener('click', () => {
      if (this.btnLpPass.disabled) return;
      gameAudio.playClick();
      this.handlers.onLpWarningPass();
    });
  }

  private hasAnyModalOpen(): boolean {
    return (
      !this.dossierModal.classList.contains('hidden') ||
      !this.intelModal.classList.contains('hidden') ||
      !this.hotDealIntroModal.classList.contains('hidden') ||
      !this.rivalModal.classList.contains('hidden') ||
      !this.lpWarningModal.classList.contains('hidden') ||
      !this.newsFlashModal.classList.contains('hidden') ||
      !this.closeFundModal.classList.contains('hidden') ||
      !this.leaderboardModal.classList.contains('hidden') ||
      !this.titleOverlay.classList.contains('hidden') ||
      !this.endOverlay.classList.contains('hidden')
    );
  }

  private bindSwipeGestures(): void {
    const onStart = (x: number, y: number, target: EventTarget | null) => {
      if (this.currentPhase !== 'pitching' || this.hasAnyModalOpen()) return;
      if (target instanceof HTMLElement && target.closest('button, input, #bottom-deck, #top-hud')) {
        return;
      }
      this.swipeTracking = true;
      this.swipeStartX = x;
      this.swipeStartY = y;
    };

    const onMove = (x: number, y: number) => {
      if (!this.swipeTracking) return;
      const dx = x - this.swipeStartX;
      const dy = y - this.swipeStartY;
      if (Math.abs(dx) > 22 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        this.swipeIndicator.classList.remove('hidden', 'swipe-pass', 'swipe-invest');
        if (dx < 0) {
          this.swipeIndicator.textContent = '← PASS';
          this.swipeIndicator.classList.add('swipe-pass');
        } else {
          this.swipeIndicator.textContent = 'INVEST →';
          this.swipeIndicator.classList.add('swipe-invest');
        }
      } else {
        this.swipeIndicator.classList.add('hidden');
      }
    };

    const onEnd = (x: number, y: number) => {
      if (!this.swipeTracking) return;
      this.swipeTracking = false;
      this.swipeIndicator.classList.add('hidden');
      const dx = x - this.swipeStartX;
      const dy = y - this.swipeStartY;
      if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0 && !this.btnPassMain.disabled) {
          this.handlers.onPassDeal();
        } else if (dx > 0 && !this.btnInvestMain.disabled) {
          gameAudio.playClick();
          this.handlers.onOpenChequeDrawer();
        }
      }
    };

    this.stageEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
        }
      },
      { passive: true },
    );
    this.stageEl.addEventListener(
      'touchmove',
      (e) => {
        if (this.swipeTracking && e.touches.length === 1) {
          onMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      },
      { passive: true },
    );
    this.stageEl.addEventListener(
      'touchend',
      (e) => {
        if (this.swipeTracking && e.changedTouches.length >= 1) {
          onEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
        }
      },
      { passive: true },
    );
  }

  private bindKeyboardShortcuts(): void {
    window.addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement | null;
      const isTextInput =
        target instanceof HTMLInputElement &&
        (target.type === 'text' || target.type === 'search');
      const isNumberInput =
        target instanceof HTMLInputElement && target.type === 'number';

      if (isTextInput) return;

      // Dismiss First Hot Deal intro pop-up with Enter or Space
      if (!this.hotDealIntroModal.classList.contains('hidden')) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.btnHotDealGotIt.click();
        }
        return;
      }

      // Close Newspaper Flash with Enter or Space
      if (!this.newsFlashModal.classList.contains('hidden')) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.btnCloseNewsFlash.click();
        }
        return;
      }

      // Close Dossier or Intel modal on Escape
      if (e.key === 'Escape') {
        if (!this.dossierModal.classList.contains('hidden')) {
          this.dossierModal.classList.add('hidden');
          return;
        }
        if (!this.intelModal.classList.contains('hidden')) {
          this.intelModal.classList.add('hidden');
          return;
        }
        if (this.currentPhase === 'cheque') {
          this.handlers.onCloseChequeDrawer();
          return;
        }
      }

      if (this.hasAnyModalOpen()) return;

      // Cheque drawer keyboard controls
      if (this.currentPhase === 'cheque') {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.btnConfirmCheque.click();
          return;
        }
        if (!isNumberInput && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
          const curIdx = this.findNearestSliderIndex(this.currentChequeM);
          const nextIdx = Math.max(
            0,
            Math.min(
              this.chequeSliderStops.length - 1,
              curIdx + (e.key === 'ArrowRight' ? 1 : -1),
            ),
          );
          const next = this.chequeSliderStops[nextIdx] ?? this.currentChequeM;
          this.currentChequeM = round3(next);
          this.chequeSlider.value = String(nextIdx);
          this.chequeNumber.value = this.formatChequeInput(this.currentChequeM);
          this.showChequeCapNote(null);
          this.updateLiveStake();
        }
        return;
      }

      // Pitching phase shortcuts: Left/P = Pass, Right/I = Invest, Space = Hear the pitch
      if (this.currentPhase === 'pitching') {
        if (e.key === 'ArrowLeft' || e.key === 'p' || e.key === 'P') {
          if (!this.btnPassMain.disabled) {
            e.preventDefault();
            this.handlers.onPassDeal();
          }
        } else if (e.key === 'ArrowRight' || e.key === 'i' || e.key === 'I') {
          if (!this.btnInvestMain.disabled) {
            e.preventDefault();
            gameAudio.playClick();
            this.handlers.onOpenChequeDrawer();
          }
        } else if (e.key === ' ') {
          if (!this.pitchExpanded && !this.btnHearPitch.classList.contains('hidden')) {
            e.preventDefault();
            gameAudio.playClick();
            this.handlers.onHearPitch();
          }
        }
      }
    });
  }

  private formatChequeInput(valM: number): string {
    return String(round3(valM));
  }

  private findNearestSliderIndex(valM: number): number {
    if (this.chequeSliderStops.length <= 1) return 0;
    let bestIdx = 0;
    let bestDiff = Math.abs(this.chequeSliderStops[0] - valM);
    for (let i = 1; i < this.chequeSliderStops.length; i++) {
      const diff = Math.abs(this.chequeSliderStops[i] - valM);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private getChequeCap(): { maxM: number; cappedByRound: boolean } {
    if (!this.activeDeal) {
      return { maxM: round3(this.currentRemainingFundM), cappedByRound: false };
    }
    const roundSize = this.activeDeal.roundSizeM;
    const cashLeft = this.currentRemainingFundM;
    const cappedByRound = roundSize <= cashLeft;
    const rawMax = Math.min(roundSize, cashLeft);
    const maxM = round3(Math.max(this.activeDeal.minChequeM, rawMax));
    return { maxM, cappedByRound };
  }

  private showChequeCapNote(msg: string | null): void {
    if (msg) {
      this.chequeCapNote.textContent = msg;
      this.chequeCapNote.classList.remove('hidden');
    } else {
      this.chequeCapNote.textContent = '';
      this.chequeCapNote.classList.add('hidden');
    }
  }

  private clampCheque(raw: number): number {
    if (!this.activeDeal) return round3(raw);
    const min = this.activeDeal.minChequeM;
    const { maxM } = this.getChequeCap();
    return round3(Math.max(min, Math.min(maxM, raw)));
  }

  private getClampedCheque(): number {
    const val = parseFloat(this.chequeNumber.value);
    return this.clampCheque(Number.isFinite(val) ? val : this.currentChequeM);
  }

  private updateLiveStake(): void {
    if (!this.activeDeal) return;
    const canAfford = this.currentRemainingFundM >= this.activeDeal.minChequeM;
    if (!canAfford) {
      this.liveStakeLabel.textContent = 'Min > Cash';
      this.btnConfirmCheque.disabled = true;
      this.btnConfirmCheque.innerHTML = 'CANNOT AFFORD';
      return;
    }
    const stake = calculateStakePct(this.currentChequeM, this.activeDeal.preMoneyM);
    this.liveStakeLabel.textContent = `Stake: ${stake.toFixed(1)}%`;
    this.btnConfirmCheque.disabled = false;
    this.btnConfirmCheque.innerHTML = `CONFIRM ${formatUsd(this.currentChequeM)} <span class="kbd-hint">↵</span>`;
  }

  public setReadyToStart(): void {
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'START';
  }

  public refreshMuteButton(): void {
    this.btnMute.textContent = gameAudio.isMuted() ? 'MUTE' : 'SFX';
  }

  public setFundName(name: string): void {
    this.currentFundName = name.trim().slice(0, 24) || DEFAULT_FUND_NAME;
    this.hudFundName.textContent = this.currentFundName.toUpperCase();
    if (this.currentFundName !== DEFAULT_FUND_NAME) {
      this.titleFundNameInput.value = this.currentFundName;
    }
  }

  public showTitle(): void {
    this.cancelTyping();
    this.updateDecisionTimer(null);
    this.setHotDealVisuals(false);
    this.titleOverlay.classList.remove('hidden');
    this.leaderboardModal.classList.add('hidden');
    this.topHud.classList.add('hidden');
    this.bottomDeck.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.dossierModal.classList.add('hidden');
    this.intelModal.classList.add('hidden');
    this.hotDealIntroModal.classList.add('hidden');
    this.rivalModal.classList.add('hidden');
    this.lpWarningModal.classList.add('hidden');
    this.newsFlashModal.classList.add('hidden');
    this.closeFundModal.classList.add('hidden');
  }

  public setHotDealVisuals(isHotDeal: boolean): void {
    this.hotDealTag.classList.toggle('hidden', !isHotDeal);
    this.speechBubble.classList.toggle('is-hot-deal', isHotDeal);
    this.investTimerWrap.classList.toggle('is-hot-deal', isHotDeal);
  }

  public openHotDealIntroModal(): void {
    this.hotDealIntroModal.classList.remove('hidden');
  }

  public closeHotDealIntroModal(): void {
    this.hotDealIntroModal.classList.add('hidden');
  }

  public openHomeLeaderboardModal(
    leaderboard: LeaderboardEntry[],
    defaultMode: FundMode = this.selectedMode,
  ): void {
    this.localLeaderboardCache = leaderboard;
    this.lbGlobalMode = defaultMode;
    this.leaderboardModal.classList.remove('hidden');
    this.switchLeaderboardTab('global');
  }

  private syncLeaderboardControls(): void {
    const isGlobal = this.lbActiveTab === 'global';
    this.btnLbTabGlobal.classList.toggle('active', isGlobal);
    this.btnLbTabGlobal.setAttribute('aria-selected', String(isGlobal));
    this.btnLbTabLocal.classList.toggle('active', !isGlobal);
    this.btnLbTabLocal.setAttribute('aria-selected', String(!isGlobal));
    this.lbModeRow.classList.toggle('hidden', !isGlobal);
    this.btnLbModeQuick.classList.toggle('active', this.lbGlobalMode === 'quick');
    this.btnLbModeFull.classList.toggle('active', this.lbGlobalMode === 'full');
  }

  private switchLeaderboardTab(tab: 'global' | 'local'): void {
    this.lbActiveTab = tab;
    this.syncLeaderboardControls();
    if (tab === 'local') {
      this.lbStatusBanner.classList.add('hidden');
      this.lbStatusBanner.classList.remove('unavailable');
      this.renderLocalLeaderboardList();
      return;
    }
    void this.loadAndRenderGlobalLeaderboard(this.lbGlobalMode);
  }

  private renderLocalLeaderboardList(): void {
    const list = this.localLeaderboardCache;
    if (list.length === 0) {
      this.homeLbList.innerHTML = `<div class="news-quiet">No runs saved yet. Finish a fund to post your first score!</div>`;
      return;
    }
    this.homeLbList.innerHTML = list
      .map((e, i) => {
        const modeTag = e.mode === 'full' ? '$60M' : e.mode === 'quick' ? '$25M' : '';
        const badgeText = e.rating ? this.escapeHtml(e.rating) : '';
        return `
          <div class="lb-global-row">
            <div class="lb-global-top">
              <span class="lb-global-name">#${i + 1} <b>${this.escapeHtml(e.name)}</b>${modeTag ? ` <span style="opacity:0.75;">(${modeTag})</span>` : ''}</span>
              <span class="lb-global-metrics"><b>${e.irrPct.toFixed(1)}%</b> • ${e.moic.toFixed(2)}x</span>
            </div>
            ${badgeText ? `<span class="lb-archetype-badge">${badgeText}</span>` : ''}
          </div>
        `;
      })
      .join('');
  }

  private async loadAndRenderGlobalLeaderboard(mode: FundMode): Promise<void> {
    const reqId = ++this.globalLbRequestId;
    const modeLabel = mode === 'full' ? 'Full Fund ($60M)' : 'Quick Fund ($25M)';

    this.lbStatusBanner.textContent = `Loading ${modeLabel} leaderboard...`;
    this.lbStatusBanner.classList.remove('hidden', 'unavailable');
    this.homeLbList.innerHTML = `<div class="news-quiet">Fetching global rankings...</div>`;

    const data = await this.handlers.onFetchGlobalLeaderboard(mode);
    if (reqId !== this.globalLbRequestId || this.leaderboardModal.classList.contains('hidden')) {
      return;
    }

    if (!data) {
      // Server unreachable (e.g. offline or preview): fall back to "My runs" only
      this.lbActiveTab = 'local';
      this.syncLeaderboardControls();
      this.lbStatusBanner.textContent = 'Global leaderboard unavailable right now';
      this.lbStatusBanner.classList.remove('hidden');
      this.lbStatusBanner.classList.add('unavailable');
      this.renderLocalLeaderboardList();
      return;
    }

    if (data.entries.length === 0) {
      this.lbStatusBanner.textContent = `${modeLabel} • 0 players ranked`;
      this.lbStatusBanner.classList.remove('hidden', 'unavailable');
      this.homeLbList.innerHTML = `<div class="news-quiet">No global runs yet for ${modeLabel}. Finish a run to claim #1!</div>`;
      return;
    }

    this.lbStatusBanner.textContent = `${modeLabel} • Top ${data.entries.length} of ${data.total.toLocaleString('en-US')} players`;
    this.lbStatusBanner.classList.remove('hidden', 'unavailable');
    this.homeLbList.innerHTML = data.entries
      .map(
        (e, i) => `
          <div class="lb-global-row">
            <div class="lb-global-top">
              <span class="lb-global-name">#${i + 1} <b>${this.escapeHtml(e.fundName)}</b></span>
              <span class="lb-global-metrics"><b>${e.irr.toFixed(1)}%</b> • ${e.moic.toFixed(2)}x</span>
            </div>
            <span class="lb-archetype-badge">${this.escapeHtml(e.archetype)}</span>
          </div>
        `,
      )
      .join('');
  }

  public showGameplay(): void {
    this.updateDecisionTimer(null);
    this.setHotDealVisuals(false);
    this.titleOverlay.classList.add('hidden');
    this.leaderboardModal.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.hotDealIntroModal.classList.add('hidden');
    this.rivalModal.classList.add('hidden');
    this.lpWarningModal.classList.add('hidden');
    this.newsFlashModal.classList.add('hidden');
    this.closeFundModal.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.bottomDeck.classList.remove('hidden');
    this.scoreSavedThisRun = false;
  }

  public updateHud(
    pitchIndex: number,
    dealsBacked: number,
    remainingFundM: number,
    estimatedFundValueM: number,
    valueDirection: 'flat' | 'up' | 'down' = 'flat',
  ): void {
    this.currentRemainingFundM = round3(remainingFundM);
    this.hudPitchLabel.textContent = `Pitch #${pitchIndex + 1}`;
    this.hudDealsLabel.textContent = `${dealsBacked} Backed`;
    this.hudFundLabel.textContent = formatUsd(this.currentRemainingFundM);

    const arrow = valueDirection === 'up' ? ' ▲' : valueDirection === 'down' ? ' ▼' : '';
    this.hudValueLabel.textContent = `${formatUsd(estimatedFundValueM)}${arrow}`;
    this.hudValueMeter.classList.toggle('val-up', valueDirection === 'up');
    this.hudValueMeter.classList.toggle('val-down', valueDirection === 'down');
  }

  public showFirstRunTip(text: string): void {
    this.firstRunTip.textContent = `💡 ${text}`;
    this.firstRunTip.classList.remove('hidden');
  }

  public hideFirstRunTip(): void {
    this.firstRunTip.classList.add('hidden');
  }

  public updateDecisionTimer(remainingSec: number | null, totalSec = 10): void {
    if (remainingSec === null || totalSec <= 0) {
      this.investTimerSvg.classList.add('hidden');
      this.investTimerNum.classList.add('hidden');
      this.investTimerWrap.classList.remove('timer-urgent');
      this.dossierTimerPill.classList.add('hidden');
      this.dossierTimerPill.classList.remove('timer-urgent');
      return;
    }

    const clamped = Math.max(0, Math.min(totalSec, remainingSec));
    const fraction = clamped / totalSec;
    const dashOffset = ((1 - fraction) * 100).toFixed(2);
    const displayNum = Math.max(1, Math.ceil(clamped));
    const isUrgent = clamped <= 3;

    this.investTimerSvg.classList.remove('hidden');
    this.investTimerArc.style.strokeDashoffset = dashOffset;
    this.investTimerNum.textContent = String(displayNum);
    this.investTimerNum.classList.remove('hidden');
    this.investTimerWrap.classList.toggle('timer-urgent', isUrgent);

    this.dossierTimerPill.textContent = `${displayNum}s`;
    this.dossierTimerPill.classList.remove('hidden');
    this.dossierTimerPill.classList.toggle('timer-urgent', isUrgent);
  }

  public closeReadingModalsForTimeout(): void {
    this.dossierModal.classList.add('hidden');
    this.intelModal.classList.add('hidden');
    this.closeFundModal.classList.add('hidden');
  }

  public renderDealChips(deal: StartupDeal): void {
    const raiseStr = formatUsd(deal.roundSizeM, { whole: true });
    const preStr = formatUsd(deal.preMoneyM, { whole: true });
    const minStr = formatUsd(deal.minChequeM);

    this.dealChips.innerHTML = `
      <span class="deal-strip-inner">
        <span class="deal-strip-part deal-strip-sector">${deal.sectorIcon} ${this.escapeHtml(deal.sector)}</span><span class="deal-strip-sep">·</span><span class="deal-strip-traction">${this.escapeHtml(deal.traction)}</span><span class="deal-strip-sep">·</span><span class="deal-strip-part">Raise ${raiseStr}</span><span class="deal-strip-sep">·</span><span class="deal-strip-pre">Pre ${preStr}</span><span class="deal-strip-sep">·</span><span class="deal-strip-part">Min ${minStr}</span>
      </span>
    `;
    this.dealChips.classList.remove('hidden', 'strip-tight');
    this.fitDealStrip(deal);
  }

  private fitDealStrip(deal: StartupDeal): void {
    const inner = this.dealChips.querySelector('.deal-strip-inner') as HTMLElement | null;
    const sectorEl = this.dealChips.querySelector('.deal-strip-sector') as HTMLElement | null;
    if (!inner || !sectorEl) return;

    const fullSector = `${deal.sectorIcon} ${deal.sector}`;
    const iconOnly = deal.sectorIcon;

    const cs = window.getComputedStyle(this.dealChips);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const availWidth = Math.max(0, this.dealChips.clientWidth - padX);
    if (availWidth <= 0) return;

    // Reset to full sector & default typography
    sectorEl.textContent = fullSector;
    this.dealChips.classList.remove('strip-tight');
    this.dealChips.style.letterSpacing = '';
    inner.classList.add('measuring');

    const trySizes = (sizes: number[]): boolean => {
      for (const sz of sizes) {
        this.dealChips.style.fontSize = `${sz}px`;
        if (inner.scrollWidth <= availWidth) {
          return true;
        }
      }
      return false;
    };

    // 1. Try full sector name from 13.5px down to 12px
    let fits = trySizes([13.5, 13, 12.5, 12]);

    // 2. If still overflowing, show sector as icon only and try 13.5px down to 12px
    if (!fits) {
      sectorEl.textContent = iconOnly;
      fits = trySizes([13.5, 13, 12.5, 12]);
    }

    // 3. If still slightly wide at 12px, tighten dot spacing and letter-spacing slightly (min font-size stays 12px)
    if (!fits) {
      this.dealChips.classList.add('strip-tight');
      this.dealChips.style.fontSize = '12px';
      this.dealChips.style.letterSpacing = '-0.45px';
    }

    inner.classList.remove('measuring');
  }

  public setDeskEvent(deal: StartupDeal | null): void {
    if (!deal || !deal.deskEvent) {
      this.activeDeskEvent = null;
      this.deskEventBanner.classList.add('hidden');
      return;
    }
    this.activeDeskEvent = {
      title: deal.deskEvent.title,
      body: deal.deskEvent.body,
    };
    this.deskEventText.textContent = deal.deskEvent.bannerText;
    this.btnDeskEvent.textContent = deal.deskEvent.buttonLabel;
    this.deskEventBanner.classList.remove('hidden');
  }

  public openActiveDeskEvent(): void {
    if (!this.activeDeskEvent) return;
    gameAudio.playClick();
    this.intelHeading.textContent = this.activeDeskEvent.title;
    this.intelBody.textContent = this.activeDeskEvent.body;
    this.intelModal.classList.remove('hidden');
    this.deskEventBanner.classList.add('hidden');
  }

  public openCloseFundModal(dealsBacked: number, remainingFundM: number): void {
    this.closeFundSummary.innerHTML = `
      <b>${this.escapeHtml(this.currentFundName)}</b><br>
      <b>${dealsBacked}</b> deals backed • <b>${formatUsd(remainingFundM)}</b> unspent.<br>
      Unspent cash returns at <b>1x</b> and drags down IRR.
    `;
    this.closeFundModal.classList.remove('hidden');
  }

  // =========================================================================
  // TYPEWRITER, SPEAKER ROTATION & 4-FRAME LIP-SYNC
  // =========================================================================
  private nextSpeakerIdx(): number {
    const count = this.activeDeal?.founders.length ?? 1;
    const idx = this.speakerCursor % Math.max(1, count);
    this.speakerCursor++;
    return idx;
  }

  private setActiveSpeakerUI(speakerIdx: number): void {
    this.activeSpeakerIdx = speakerIdx;
    const deal = this.activeDeal;
    if (!deal || deal.founders.length === 0) return;
    const count = deal.founders.length;
    const idx = speakerIdx % count;
    const f = deal.founders[idx];
    this.speakerName.textContent = `${f.name} (${f.role})`;

    const caretPositions =
      count >= 4
        ? ['21%', '40%', '60%', '79%']
        : count === 3
          ? ['25%', '50%', '75%']
          : count === 2
            ? ['35%', '65%']
            : ['50%'];
    this.speechBubble.style.setProperty('--caret-x', caretPositions[idx] ?? '50%');
  }

  private mapCharToMouth(ch: string, charIndex: number): { mouth: MouthFrame; delayMs: number } {
    if (ch === '.' || ch === '!' || ch === '?') {
      return { mouth: 'closed', delayMs: 170 };
    }
    if (ch === ',' || ch === ';' || ch === ':' || ch === '—' || ch === '–' || ch === '-') {
      return { mouth: 'closed', delayMs: 115 };
    }
    if (ch === ' ' || ch === '\n') {
      return { mouth: 'closed', delayMs: 24 };
    }
    const lower = ch.toLowerCase();
    if (lower === 'o' || lower === 'u' || lower === 'w') {
      return { mouth: 'round', delayMs: 28 };
    }
    if (lower === 'a' || lower === 'e' || lower === 'i') {
      return { mouth: 'open', delayMs: 28 };
    }
    // Consonants alternate mostly 'slight' with occasional 'open' for natural cadence
    const mouth: MouthFrame = charIndex % 5 === 0 ? 'open' : 'slight';
    return { mouth, delayMs: 26 };
  }

  private cancelTyping(): void {
    if (this.typeTimer !== null) {
      window.clearTimeout(this.typeTimer);
      this.typeTimer = null;
    }
    this.typingTargetEl = null;
    this.typingFullText = '';
    this.typingOnDone = null;
    this.handlers.onLipSync(this.activeSpeakerIdx, 'closed', false);
  }

  private finishTypingImmediately(): void {
    if (this.typeTimer !== null) {
      window.clearTimeout(this.typeTimer);
      this.typeTimer = null;
    }
    const target = this.typingTargetEl;
    const full = this.typingFullText;
    const onDone = this.typingOnDone;
    this.typingTargetEl = null;
    this.typingFullText = '';
    this.typingOnDone = null;
    if (target) {
      target.textContent = full;
    }
    this.handlers.onLipSync(this.activeSpeakerIdx, 'closed', false);
    onDone?.();
  }

  private typeIntoElement(
    el: HTMLElement,
    text: string,
    speakerIdx: number,
    onDone?: () => void,
  ): void {
    this.cancelTyping();
    this.setActiveSpeakerUI(speakerIdx);
    this.typingTargetEl = el;
    this.typingFullText = text;
    this.typingOnDone = onDone ?? null;
    el.textContent = '';

    let pos = 0;
    const step = () => {
      if (this.typingTargetEl !== el) return;
      if (pos >= text.length) {
        this.typeTimer = null;
        this.typingTargetEl = null;
        this.typingFullText = '';
        const cb = this.typingOnDone;
        this.typingOnDone = null;
        this.handlers.onLipSync(speakerIdx, 'closed', false);
        cb?.();
        return;
      }

      const ch = text[pos];
      pos++;
      el.textContent = text.slice(0, pos);

      const { mouth, delayMs } = this.mapCharToMouth(ch, pos);
      if (ch !== ' ' && ch !== '\n') {
        gameAudio.playTypewriter();
      }
      this.handlers.onLipSync(speakerIdx, mouth, true);
      this.typeTimer = window.setTimeout(step, delayMs);
    };

    step();
  }

  // =========================================================================
  // DEEP DIVE (3 SPEECH BUBBLES + REREADABLE SUMMARY CARD)
  // =========================================================================
  private handleDeepDiveButton(): void {
    if (!this.activeDeal) return;
    this.handlers.onPitchTypingComplete();
    if (!this.hotDealIntroModal.classList.contains('hidden')) return;
    if (this.deepDiveStep === 0) {
      this.startDeepDiveStep(1);
    } else if (this.deepDiveStep >= 1 && this.deepDiveStep <= 3) {
      this.advanceDeepDive();
    } else {
      // Already completed: toggle compact summary card so player can reread anytime
      this.deepDiveCardOpen = !this.deepDiveCardOpen;
      this.deepDiveCard.classList.toggle('hidden', !this.deepDiveCardOpen);
      this.btnDeepDive.textContent = this.deepDiveCardOpen ? '🔍 Hide Dive' : '🔍 Deep Dive';
    }
  }

  private startDeepDiveStep(step: 1 | 2 | 3): void {
    if (!this.activeDeal) return;
    this.deepDiveStep = step;
    this.deepDiveCardOpen = false;
    this.deepDiveCard.classList.add('hidden');
    this.pitchExtraBubbles.classList.add('hidden');

    const dd = this.activeDeal.deepDive;
    const speakerIdx = this.nextSpeakerIdx();

    if (step === 1) {
      this.deepDiveKicker.textContent = '🔍 DEEP DIVE 1/3 • SOLUTION';
      this.deepDiveKicker.classList.remove('hidden');
      this.deepDiveModel.textContent = `Model: ${this.activeDeal.businessModel}`;
      this.deepDiveModel.classList.remove('hidden');
      this.btnDeepDiveNext.textContent = 'Next: Moat (2/3) →';
      this.btnDeepDiveNext.classList.remove('hidden');
      this.btnDeepDive.textContent = '🔍 Dive (1/3)';
      this.typeIntoElement(this.speechText, dd.solution, speakerIdx);
    } else if (step === 2) {
      this.deepDiveKicker.textContent = '🔍 DEEP DIVE 2/3 • MOAT';
      this.deepDiveKicker.classList.remove('hidden');
      this.deepDiveModel.classList.add('hidden');
      this.btnDeepDiveNext.textContent = 'Next: Founder Insight (3/3) →';
      this.btnDeepDiveNext.classList.remove('hidden');
      this.btnDeepDive.textContent = '🔍 Dive (2/3)';
      this.typeIntoElement(this.speechText, dd.moat, speakerIdx);
    } else {
      this.deepDiveKicker.textContent = '🔍 DEEP DIVE 3/3 • FOUNDER INSIGHT';
      this.deepDiveKicker.classList.remove('hidden');
      this.deepDiveModel.classList.add('hidden');
      this.btnDeepDiveNext.textContent = 'View Deep Dive Card ✓';
      this.btnDeepDiveNext.classList.remove('hidden');
      this.btnDeepDive.textContent = '🔍 Dive (3/3)';
      this.typeIntoElement(this.speechText, dd.insight, speakerIdx);
    }
  }

  private advanceDeepDive(): void {
    if (!this.activeDeal) return;
    if (this.deepDiveStep === 1) {
      this.startDeepDiveStep(2);
    } else if (this.deepDiveStep === 2) {
      this.startDeepDiveStep(3);
    } else if (this.deepDiveStep === 3) {
      this.finishDeepDiveToCard();
    }
  }

  private finishDeepDiveToCard(): void {
    if (!this.activeDeal) return;
    this.cancelTyping();
    this.deepDiveStep = 4;
    this.deepDiveCardOpen = true;

    this.deepDiveKicker.classList.add('hidden');
    this.deepDiveModel.classList.add('hidden');
    this.btnDeepDiveNext.classList.add('hidden');
    this.speechText.textContent = this.activeDeal.oneLiner;

    this.ddSummaryModel.textContent = this.activeDeal.businessModel;
    this.ddSummarySolution.textContent = this.activeDeal.deepDive.solution;
    this.ddSummaryMoat.textContent = this.activeDeal.deepDive.moat;
    this.ddSummaryInsight.textContent = this.activeDeal.deepDive.insight;
    this.deepDiveCard.classList.remove('hidden');
    this.btnDeepDive.textContent = '🔍 Hide Dive';
    if (this.pitchExpanded) {
      this.pitchExtraBubbles.classList.remove('hidden');
    }
  }

  public showPitchOverview(
    deal: StartupDeal,
    remainingFundM: number,
    forcedDeployment: boolean,
  ): void {
    this.cancelTyping();
    this.activeDeal = deal;
    this.currentPhase = 'pitching';
    this.currentRemainingFundM = round3(remainingFundM);
    this.pitchExpanded = false;
    this.speakerCursor = 0;
    this.deepDiveStep = 0;
    this.deepDiveCardOpen = false;

    this.dealCodename.textContent = deal.codeName;
    this.setHotDealVisuals(Boolean(deal.isHotDeal));

    this.deepDiveKicker.classList.add('hidden');
    this.deepDiveModel.classList.add('hidden');
    this.btnDeepDiveNext.classList.add('hidden');
    this.deepDiveCard.classList.add('hidden');
    this.btnDeepDive.textContent = '🔍 Deep Dive';

    this.pitchProblemText.textContent = deal.problemLine;
    this.pitchMarketText.textContent = deal.marketLine;
    this.pitchExtraBubbles.classList.add('hidden');
    this.pitchToolsRow.classList.remove('hidden');
    this.btnHearPitch.classList.remove('hidden');

    this.renderDealChips(deal);
    this.chequeDrawer.classList.add('hidden');
    this.primaryActions.classList.remove('hidden');

    const canAfford = this.currentRemainingFundM >= deal.minChequeM;
    const mustInvest = forcedDeployment && canAfford;
    this.btnPassMain.disabled = mustInvest;
    this.btnInvestMain.disabled = !canAfford;
    this.forcedDeployBanner.classList.toggle('hidden', !mustInvest);

    // Type out the opening pitch line with live lip-sync from founder 0; start hot-deal timer once done
    const openerIdx = this.nextSpeakerIdx();
    this.typeIntoElement(this.speechText, deal.oneLiner, openerIdx, () => {
      if (this.activeDeal === deal && this.currentPhase === 'pitching') {
        this.handlers.onPitchTypingComplete();
      }
    });
  }

  public expandPitchDetails(): void {
    if (!this.activeDeal) return;
    const deal = this.activeDeal;
    this.pitchExpanded = true;
    this.btnHearPitch.classList.add('hidden');

    // If mid-Deep Dive, restore one-liner cleanly before showing Problem & Market
    if (this.deepDiveStep >= 1 && this.deepDiveStep <= 3) {
      this.deepDiveKicker.classList.add('hidden');
      this.deepDiveModel.classList.add('hidden');
      this.btnDeepDiveNext.classList.add('hidden');
      this.deepDiveStep = 0;
      this.btnDeepDive.textContent = '🔍 Deep Dive';
      this.speechText.textContent = deal.oneLiner;
    }

    this.pitchExtraBubbles.classList.remove('hidden');
    this.pitchMarketText.textContent = '';

    // Rotate speaker for Problem bubble, then rotate again for Market bubble
    const probSpeaker = this.nextSpeakerIdx();
    this.typeIntoElement(this.pitchProblemText, deal.problemLine, probSpeaker, () => {
      if (this.activeDeal !== deal || this.currentPhase !== 'pitching') return;
      const mktSpeaker = this.nextSpeakerIdx();
      this.typeIntoElement(this.pitchMarketText, deal.marketLine, mktSpeaker);
    });
  }

  public openChequeDrawer(deal: StartupDeal, remainingFundM: number): void {
    this.cancelTyping();
    this.activeDeal = deal;
    this.currentPhase = 'cheque';
    this.currentRemainingFundM = round3(remainingFundM);

    const canAfford = this.currentRemainingFundM >= deal.minChequeM;
    const min = deal.minChequeM;
    const { maxM: max, cappedByRound } = this.getChequeCap();

    // Build piecewise USD slider stops ($50K up to $1M, $250K up to $10M, $1M above $10M)
    this.chequeSliderStops = buildChequeSliderStops(min, max);
    this.currentChequeM = min;
    this.chequeSlider.min = '0';
    this.chequeSlider.max = String(Math.max(0, this.chequeSliderStops.length - 1));
    this.chequeSlider.step = '1';
    this.chequeSlider.value = '0';
    this.chequeSlider.disabled = !canAfford;

    this.chequeNumber.min = String(min);
    this.chequeNumber.max = String(max);
    this.chequeNumber.step = 'any';
    this.chequeNumber.value = this.formatChequeInput(min);
    this.chequeNumber.disabled = !canAfford;

    this.chequeRangeLabel.textContent = canAfford
      ? `Min ${formatUsd(min)} • Max ${formatUsd(max)}`
      : `Need ${formatUsd(min)} (Cash ${formatUsd(this.currentRemainingFundM)})`;
    this.chequeCapLabel.textContent = cappedByRound
      ? `Max: ${formatUsd(deal.roundSizeM)} (full round)`
      : `Max: ${formatUsd(this.currentRemainingFundM)} (cash left)`;
    this.showChequeCapNote(null);
    this.updateLiveStake();

    this.pitchExtraBubbles.classList.add('hidden');
    this.deepDiveCard.classList.add('hidden');
    this.deepDiveModel.classList.add('hidden');
    this.btnDeepDiveNext.classList.add('hidden');
    this.primaryActions.classList.add('hidden');
    this.chequeDrawer.classList.remove('hidden');
  }

  public closeChequeDrawer(): void {
    this.currentPhase = 'pitching';
    this.chequeDrawer.classList.add('hidden');
    this.primaryActions.classList.remove('hidden');
    if (this.pitchExpanded) {
      this.pitchExtraBubbles.classList.remove('hidden');
    }
    if (this.deepDiveCardOpen) {
      this.deepDiveCard.classList.remove('hidden');
    }
    if (this.deepDiveStep === 1) {
      this.deepDiveModel.classList.remove('hidden');
    }
    if (this.deepDiveStep >= 1 && this.deepDiveStep <= 3) {
      this.btnDeepDiveNext.classList.remove('hidden');
    }
  }

  public setPhaseState(phase: PitchPhase): void {
    this.currentPhase = phase;
    if (phase === 'entering') {
      this.setHotDealVisuals(false);
    }
    if (phase === 'lp_warning') {
      this.cancelTyping();
      this.chequeDrawer.classList.add('hidden');
      return;
    }
    if (
      phase === 'entering' ||
      phase === 'reacting' ||
      phase === 'rival_offer' ||
      phase === 'news_flash'
    ) {
      this.cancelTyping();
      this.chequeDrawer.classList.add('hidden');
      this.pitchToolsRow.classList.add('hidden');
      this.btnDeepDiveNext.classList.add('hidden');
      this.deepDiveKicker.classList.add('hidden');
      this.deepDiveModel.classList.add('hidden');
      this.btnPassMain.disabled = true;
      this.btnInvestMain.disabled = true;
    }
  }

  public showReactionText(speaker: string, codeName: string, text: string): void {
    this.cancelTyping();
    this.dealCodename.textContent = codeName;
    this.pitchExtraBubbles.classList.add('hidden');
    this.deepDiveCard.classList.add('hidden');
    this.deepDiveKicker.classList.add('hidden');
    this.deepDiveModel.classList.add('hidden');
    this.btnDeepDiveNext.classList.add('hidden');
    this.pitchToolsRow.classList.add('hidden');

    if (this.activeDeal && this.activeDeal.founders.length > 0) {
      const spIdx = this.nextSpeakerIdx();
      this.typeIntoElement(this.speechText, text, spIdx);
    } else {
      this.speakerName.textContent = speaker;
      this.speechText.textContent = text;
    }
  }

  public openDossierModal(deal: StartupDeal): void {
    this.dossierHeading.textContent = `FOUNDER PROFILES • ${deal.codeName.toUpperCase()}`;
    this.dossierTabs.innerHTML = '';
    const countryName = COUNTRY_NAMES[deal.countryCode] ?? deal.countryCode;

    const renderFounderIndex = (idx: number) => {
      const f = deal.founders[idx];
      const portraitUrl = getFounderPortraitDataUrl(deal.id, deal.countryCode, f, idx);
      Array.from(this.dossierTabs.children).forEach((el, i) => {
        el.classList.toggle('active', i === idx);
      });

      this.dossierBody.innerHTML = `
        <div class="founder-card">
          <div class="founder-card-head">
            <div class="founder-portrait-frame">
              <img class="founder-portrait-img" src="${portraitUrl}" alt="${this.escapeHtml(f.name)}" />
            </div>
            <div class="founder-head-meta">
              <div class="founder-head-name">${this.escapeHtml(f.name)}</div>
              <div class="founder-head-sub"><b>${this.escapeHtml(f.role)}</b> • Age ${f.age}</div>
              <div class="founder-head-sub">${this.escapeHtml(f.education)}</div>
            </div>
          </div>
          <div class="founder-row">
            <span class="f-icon">📍</span>
            <div><span class="f-label">Based in:</span> ${deal.countryFlag} ${this.escapeHtml(countryName)}</div>
          </div>
          <div class="founder-row">
            <span class="f-icon">💼</span>
            <div><span class="f-label">Experience:</span> ${f.totalExpYears} ${f.totalExpYears === 1 ? 'yr' : 'yrs'} total</div>
          </div>
          <div class="founder-row">
            <span class="f-icon">🏭</span>
            <div><span class="f-label">Sectors:</span> ${this.escapeHtml(f.sectorsWorked)}</div>
          </div>
          <div class="founder-row">
            <span class="f-icon">🪪</span>
            <div><span class="f-label">Past Roles:</span> ${this.escapeHtml(f.pastRoles)}</div>
          </div>
          <div class="founder-row">
            <span class="f-icon">🚀</span>
            <div><span class="f-label">Prior Startups:</span> ${this.escapeHtml(f.priorStartups)}</div>
          </div>
          <div class="founder-row">
            <span class="f-icon">🤝</span>
            <div><span class="f-label">Co-Founders:</span> ${this.escapeHtml(f.cofounderDynamic)}</div>
          </div>
        </div>
      `;
    };

    deal.founders.forEach((f, idx) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = `folder-tab-btn${idx === 0 ? ' active' : ''}`;
      tab.textContent = deal.founders.length > 1 ? `F${idx + 1}: ${f.name.split(' ')[0]}` : f.name.split(' ')[0];
      tab.addEventListener('click', () => {
        gameAudio.playClick();
        renderFounderIndex(idx);
      });
      this.dossierTabs.appendChild(tab);
    });

    renderFounderIndex(0);
    this.dossierModal.classList.remove('hidden');
  }

  public openRivalOfferModal(
    deal: StartupDeal,
    offer: RivalOffer,
    remainingFundM: number,
    firstRunTipText?: string,
  ): void {
    if (firstRunTipText) {
      this.rivalFirstTip.textContent = `💡 ${firstRunTipText}`;
      this.rivalFirstTip.classList.remove('hidden');
    } else {
      this.rivalFirstTip.classList.add('hidden');
    }

    if (offer.founderPickedYou) {
      this.rivalHeading.textContent = '🤝 FOUNDER PICKED YOU!';
      this.rivalBody.innerHTML = `
        <div class="rival-stats-grid">
          <div>
            <div>RIVAL OFFER</div>
            <div class="money-val">${formatUsd(offer.rivalPreMoneyM)} Pre</div>
          </div>
          <div>
            <div>YOUR TERMS</div>
            <div class="money-val" style="color:#1e6b3f;">${formatUsd(offer.originalPreMoneyM)} Pre</div>
          </div>
        </div>
        <div style="font-size:12px;text-align:center;font-weight:700;color:#1e6b3f;">
          ${offer.rivalName} bid ${offer.multiplier}x higher — founder honoured your first offer!
        </div>
        <button id="btn-rival-picked" class="px-btn px-btn-green rival-choice-btn" type="button">
          <span>SIGN AT ORIGINAL TERMS</span>
          <span class="rival-choice-sub">${formatUsd(offer.originalAmountM)} • ${offer.originalStakePct.toFixed(1)}% Stake</span>
        </button>
      `;
      this.rivalModal.classList.remove('hidden');
      document.getElementById('btn-rival-picked')?.addEventListener('click', () => {
        this.rivalModal.classList.add('hidden');
        this.handlers.onRivalChoice('founder_picked');
      });
      return;
    }

    const canTopUp = offer.topUpAmountM <= remainingFundM;
    this.rivalHeading.textContent = `📱 RIVAL BID ON ${deal.codeName.toUpperCase()}`;
    this.rivalBody.innerHTML = `
      <div style="font-size:11px;text-align:center;font-weight:700;color:#a12b29;">
        ${offer.rivalName} offered ${offer.multiplier}x higher valuation!
      </div>
      <div class="rival-stats-grid">
        <div>
          <div>YOUR OFFER</div>
          <div class="money-val">${formatUsd(offer.originalPreMoneyM)} Pre</div>
          <div style="font-size:10px;">${offer.originalStakePct.toFixed(1)}% Stake</div>
        </div>
        <div>
          <div>RIVAL OFFER</div>
          <div class="money-val" style="color:#b52c2a;">${formatUsd(offer.rivalPreMoneyM)} Pre</div>
          <div style="font-size:10px;">${offer.multiplier}x Higher</div>
        </div>
      </div>

      <button id="btn-rival-match" class="px-btn px-btn-teal rival-choice-btn" type="button">
        <span>MATCH VALUATION</span>
        <span class="rival-choice-sub">${formatUsd(offer.originalAmountM)} (+$0) • New Stake: ${offer.matchStakePct.toFixed(1)}%</span>
      </button>

      <button id="btn-rival-topup" class="px-btn px-btn-gold rival-choice-btn" type="button" ${canTopUp ? '' : 'disabled'}>
        <span>TOP UP TO KEEP STAKE</span>
        <span class="rival-choice-sub">
          ${
            canTopUp
              ? `${formatUsd(offer.topUpAmountM)} (+${formatUsd(offer.topUpExtraM)}) • Keep ${offer.originalStakePct.toFixed(1)}% Stake`
              : `Need +${formatUsd(offer.topUpExtraM)} (Only ${formatUsd(Math.max(0, remainingFundM - offer.originalAmountM))} left)`
          }
        </span>
      </button>

      <button id="btn-rival-walk" class="px-btn px-btn-red rival-choice-btn" type="button">
        <span>WALK AWAY</span>
        <span class="rival-choice-sub">$0 invested • 0.0% Stake</span>
      </button>
    `;

    this.rivalModal.classList.remove('hidden');

    document.getElementById('btn-rival-match')?.addEventListener('click', () => {
      this.rivalModal.classList.add('hidden');
      this.handlers.onRivalChoice('match');
    });
    document.getElementById('btn-rival-topup')?.addEventListener('click', () => {
      if (!canTopUp) return;
      this.rivalModal.classList.add('hidden');
      this.handlers.onRivalChoice('topup');
    });
    document.getElementById('btn-rival-walk')?.addEventListener('click', () => {
      this.rivalModal.classList.add('hidden');
      this.handlers.onRivalChoice('walk');
    });
  }

  public openLpWarningModal(
    warning: LpSectorWarning,
    forcedDeployment: boolean,
  ): void {
    this.lpWarningBody.textContent = `LP note: You took a hit on ${warning.codeName} in ${warning.sector}. Sure you want another bet here?`;
    this.btnLpPass.disabled = forcedDeployment;
    this.lpWarningForcedNote.classList.toggle('hidden', !forcedDeployment);
    this.lpWarningModal.classList.remove('hidden');
  }

  public closeLpWarningModal(): void {
    this.lpWarningModal.classList.add('hidden');
  }

  public openNewsFlashModal(payload: NewsFlashPayload, firstRunTipText?: string): void {
    this.newsFlashSub.textContent = `THE VENTURE CHRONICLE • YEAR ${payload.yearNumber}`;
    if (firstRunTipText) {
      this.newsFirstTip.textContent = `💡 ${firstRunTipText}`;
      this.newsFirstTip.classList.remove('hidden');
    } else {
      this.newsFirstTip.classList.add('hidden');
    }

    if (payload.items.length === 0) {
      this.newsFlashList.innerHTML = `<div class="news-quiet">Quiet year. No news.</div>`;
    } else {
      this.newsFlashList.innerHTML = payload.items
        .map((item) => {
          if (item.isPassedMiss || item.sentiment === 'missed') {
            return `
              <div class="news-headline-row news-missed">
                <span>📰 ${this.escapeHtml(item.headline)}</span>
                <span class="news-passed-stamp">You passed</span>
              </div>
            `;
          }
          const cls =
            item.sentiment === 'recovery'
              ? 'news-recovery'
              : item.sentiment === 'good'
                ? 'news-good'
                : 'news-bad';
          const icon =
            item.sentiment === 'recovery' ? '🔥' : item.sentiment === 'good' ? '▲' : '▼';
          const deltaStr = formatUsd(item.valueDeltaM, { signed: true });
          return `
            <div class="news-headline-row ${cls}">
              <span>${icon} ${this.escapeHtml(item.headline)}</span>
              <span class="news-delta">${deltaStr}</span>
            </div>
          `;
        })
        .join('');
    }

    const diff = round3(payload.fundValueAfterM - payload.fundValueBeforeM);
    const diffCol = diff > 0 ? '#7bed9f' : diff < 0 ? '#ff8787' : '#ffe08a';
    const diffArrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '•';
    this.newsValueDelta.innerHTML = `${formatUsd(payload.fundValueBeforeM)} → <span style="color:${diffCol};">${formatUsd(payload.fundValueAfterM)} ${diffArrow}</span>`;

    this.newsFlashModal.classList.remove('hidden');
  }

  private formatGlobalRankHtml(result: SubmitGlobalRunResponse): string {
    const rankLine = `🏆 #${result.rank.toLocaleString('en-US')} of ${result.total.toLocaleString('en-US')} players`;
    const subLine = result.isNewBest
      ? `<div class="global-rank-sub is-new-best">★ New personal best!</div>`
      : `<div class="global-rank-sub">Your best: ${result.bestIrr.toFixed(1)}% IRR</div>`;
    return `<div>${rankLine}</div>${subLine}`;
  }

  public updateEndScreenGlobalRank(result: SubmitGlobalRunResponse | null): void {
    const banner = document.getElementById('global-rank-banner');
    if (!banner) return;
    if (!result) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
      return;
    }
    banner.innerHTML = this.formatGlobalRankHtml(result);
    banner.classList.remove('hidden');
  }

  public renderNewspaperReveal(
    decisions: PitchDecision[],
    revealedCount: number,
    metrics: PortfolioMetrics,
    leaderboard: LeaderboardEntry[],
    fundName: string,
    globalRank: SubmitGlobalRunResponse | null = null,
  ): void {
    this.cancelTyping();
    this.setHotDealVisuals(false);
    this.topHud.classList.add('hidden');
    this.bottomDeck.classList.add('hidden');
    this.dossierModal.classList.add('hidden');
    this.intelModal.classList.add('hidden');
    this.hotDealIntroModal.classList.add('hidden');
    this.rivalModal.classList.add('hidden');
    this.lpWarningModal.classList.add('hidden');
    this.newsFlashModal.classList.add('hidden');
    this.closeFundModal.classList.add('hidden');
    this.endOverlay.classList.remove('hidden');

    const safeFund = this.escapeHtml(fundName.toUpperCase());
    const isRevealing = revealedCount < decisions.length;

    if (isRevealing) {
      const current = decisions[revealedCount];
      const { deal, investedM, returnedM, effectiveMultiple } = current;

      let stampText = current.timedOut ? 'TIMED OUT' : 'PASSED';
      let stampClass = current.timedOut ? 'stamp-fail' : 'stamp-pass';
      if (investedM > 0) {
        if (effectiveMultiple >= 8) {
          stampText = `${effectiveMultiple}x UNICORN!`;
          stampClass = 'stamp-unicorn';
        } else if (effectiveMultiple >= 1) {
          stampText = `${effectiveMultiple}x RETURN`;
          stampClass = 'stamp-win';
        } else {
          stampText = effectiveMultiple === 0 ? 'SHUTDOWN 0x' : `DOWN ${effectiveMultiple}x`;
          stampClass = 'stamp-fail';
        }
      } else if (deal.exitMultiple >= 8) {
        stampText = `MISSED ${deal.exitMultiple}x!`;
        stampClass = 'stamp-fail';
      }

      // Compute running calls streak up to this revealed card
      let runningStreak = 0;
      for (let i = 0; i <= revealedCount; i++) {
        const d = decisions[i];
        if (d.investedM > 0) {
          if (d.effectiveMultiple >= 1) runningStreak++;
          else runningStreak = 0;
        }
      }

      const isComeback = metrics.comebackDealIds.includes(deal.id);
      const isSpotted = metrics.spottedTwinWinnerIds.includes(deal.id);

      const bonusPills: string[] = [];
      if (deal.isHotDeal) {
        bonusPills.push(`<span class="bonus-stamp-pill stamp-hot-deal">🔥 HOT DEAL</span>`);
      }
      if (isComeback) {
        bonusPills.push(`<span class="bonus-stamp-pill stamp-comeback">🔄 COMEBACK</span>`);
      }
      if (isSpotted) {
        bonusPills.push(`<span class="bonus-stamp-pill stamp-spotted">👁️ SPOTTED THE REAL ONE</span>`);
      }
      if (runningStreak >= 2 && investedM > 0 && effectiveMultiple >= 1) {
        bonusPills.push(`<span class="bonus-stamp-pill" style="color:#d69e2e;border-color:#d69e2e;">🔥 ${runningStreak} CALLS STREAK</span>`);
      }

      const hotIconPrefix = deal.isHotDeal ? '🔥 ' : '';

      this.endOverlay.innerHTML = `
        <div class="px-box reveal-card">
          <div class="newspaper-masthead">
            <div class="newspaper-title">THE VENTURE CHRONICLE</div>
            <div class="newspaper-sub">${safeFund} • ${deal.countryFlag} ${deal.year}</div>
          </div>
          <div class="reveal-top-row">
            <div class="reveal-meta">${hotIconPrefix}${deal.codeName} → <b>${deal.realName}</b></div>
            <div class="reveal-stamp ${stampClass}">${stampText}</div>
          </div>
          ${bonusPills.length > 0 ? `<div class="bonus-stamps-row">${bonusPills.join('')}</div>` : ''}
          <div class="reveal-headline">${deal.headline}</div>
          <div class="reveal-tag">${deal.sectorIcon} ${deal.outcomeTag}</div>
          <div class="reveal-money">
            <div>
              <div>CASH IN</div>
              <div class="money-val">${formatUsd(investedM)}</div>
            </div>
            <div>
              <div>EXIT (${deal.yearsToExit}Y)</div>
              <div class="money-val">${investedM > 0 ? effectiveMultiple : deal.exitMultiple}x</div>
            </div>
            <div>
              <div>CASH OUT</div>
              <div class="money-val">${formatUsd(returnedM)}</div>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:4px;">
            <button id="btn-reveal-next" class="px-btn px-btn-gold" style="flex:2;" type="button">
              ${revealedCount + 1 < decisions.length ? 'NEXT HEADLINE →' : 'VIEW FINAL REPORT →'}
            </button>
            <button id="btn-reveal-all" class="px-btn" style="flex:1;font-size:11px;" type="button">SKIP ALL</button>
          </div>
        </div>
      `;

      document.getElementById('btn-reveal-next')?.addEventListener('click', () => {
        this.handlers.onRevealNextCard();
      });
      document.getElementById('btn-reveal-all')?.addEventListener('click', () => {
        this.handlers.onRevealAllCards();
      });
      return;
    }

    // Final Portfolio Summary
    const arch = metrics.archetype;
    const modeLabel = metrics.fundMode === 'full' ? 'FULL FUND' : 'QUICK FUND';
    const bestLabel = metrics.bestCall
      ? `${metrics.bestCall.deal.realName} (${metrics.bestCall.effectiveMultiple}x)`
      : 'None';
    const worstLabel = metrics.worstCall
      ? `${metrics.worstCall.deal.realName} (${metrics.worstCall.effectiveMultiple}x)`
      : 'None';
    const missedLabel = metrics.oneThatGotAway
      ? `${metrics.oneThatGotAway.deal.realName} (${metrics.oneThatGotAway.deal.exitMultiple}x)`
      : 'None!';
    const lpOverruleLabel =
      metrics.lpOverruleCount > 0
        ? `Overruled your LPs ${metrics.lpOverruleCount} ${metrics.lpOverruleCount === 1 ? 'time' : 'times'}. ${metrics.lpOverruleCount === 1 ? 'That bet' : 'Those bets'} returned ${(metrics.lpOverruleMoic ?? 0).toFixed(1)}x.`
        : 'Overruled your LPs 0 times.';
    const hotDealsLabel =
      `Hot deals: backed ${metrics.hotDealsBackedCount} of ${metrics.hotDealsTotalCount}, returned ${metrics.hotDealsMoic.toFixed(1)}x` +
      (metrics.hotDealsTimedOutCount > 0
        ? `. Missed on the clock: ${metrics.hotDealsTimedOutCount}`
        : '');

    const comebackSet = new Set(metrics.comebackDealIds);
    const spottedSet = new Set(metrics.spottedTwinWinnerIds);

    const specialStampsHtml = [
      ...metrics.comebackDealIds.map((id) => {
        const d = decisions.find((x) => x.deal.id === id);
        return `<span class="bonus-stamp-pill stamp-comeback">🔄 COMEBACK: ${d?.deal.realName ?? id}</span>`;
      }),
      ...metrics.spottedTwinWinnerIds.map((id) => {
        const d = decisions.find((x) => x.deal.id === id);
        return `<span class="bonus-stamp-pill stamp-spotted">👁️ SPOTTED THE REAL ONE: ${d?.deal.realName ?? id}</span>`;
      }),
    ].join('');

    const dealRowsHtml = decisions
      .map((d) => {
        const badges: string[] = [];
        if (d.deal.isHotDeal) badges.push('🔥');
        if (comebackSet.has(d.deal.id)) badges.push('🔄');
        if (spottedSet.has(d.deal.id)) badges.push('👁️');
        const badgeStr = badges.length > 0 ? ` ${badges.join('')}` : '';
        const status =
          d.investedM === 0
            ? d.timedOut
              ? `Timed out (${d.deal.exitMultiple}x)`
              : `Pass (${d.deal.exitMultiple}x)`
            : `${formatUsd(d.investedM)} → ${formatUsd(d.returnedM)} (${d.effectiveMultiple}x)`;
        return `<div class="lb-row"><span>${d.deal.countryFlag} <b>${d.deal.realName}</b>${badgeStr}</span><span>${status}</span></div>`;
      })
      .join('');

    const lbRowsHtml =
      leaderboard.length === 0
        ? `<div class="news-quiet">No runs saved yet. Save your score to top the board!</div>`
        : leaderboard
            .map(
              (e, i) =>
                `<div class="lb-row"><span>#${i + 1} ${this.escapeHtml(e.name)}</span><span><b>${e.irrPct.toFixed(1)}%</b> • ${e.moic.toFixed(2)}x</span></div>`,
            )
            .join('');

    const topStyleBarsHtml = arch.topStyles
      .slice(0, 2)
      .map(
        (s) => `
          <div class="style-bar-row">
            <div class="style-bar-head">
              <span>${s.icon} ${s.name}</span>
              <span>${s.score}/100</span>
            </div>
            <div class="style-bar-track">
              <div class="style-bar-fill" style="width:${s.score}%;background:${s.colour};"></div>
            </div>
          </div>
        `,
      )
      .join('');

    const globalRankHtml = globalRank ? this.formatGlobalRankHtml(globalRank) : '';

    this.endOverlay.innerHTML = `
      <div class="px-box" style="padding:10px;display:flex;flex-direction:column;gap:8px;">
        <div class="newspaper-masthead">
          <div class="newspaper-title">${safeFund}</div>
          <div class="newspaper-sub">${modeLabel} • ${formatUsd(metrics.startingFundM)} FUND</div>
        </div>
        <div id="global-rank-banner" class="global-rank-banner${globalRank ? '' : ' hidden'}" role="status">${globalRankHtml}</div>
        <div class="archetype-badge" style="border-color:${arch.colour};">
          <div class="archetype-icon-box" style="background:${arch.colour};">${arch.icon}</div>
          <div style="min-width:0;">
            <div style="font-size:9px;color:#d6c3a5;">INVESTOR ARCHETYPE • ${arch.resultLabel.toUpperCase()}</div>
            <div class="archetype-title">${arch.title.toUpperCase()}</div>
            <div class="archetype-desc">${arch.description}</div>
          </div>
        </div>
        ${specialStampsHtml ? `<div class="bonus-stamps-row">${specialStampsHtml}</div>` : ''}
        <div class="style-bars-box">
          <div style="font-size:9px;color:#d6c3a5;letter-spacing:0.4px;">TOP STYLE SCORES</div>
          ${topStyleBarsHtml}
        </div>

        <div class="metrics-grid">
          <div class="metric-tile">
            <div>PORTFOLIO IRR</div>
            <div class="metric-val" style="color:${metrics.irrPct >= 0 ? '#1e6b3f' : '#a12b29'};">${metrics.irrPct.toFixed(1)}%</div>
          </div>
          <div class="metric-tile">
            <div>FUND MOIC</div>
            <div class="metric-val">${metrics.moic.toFixed(2)}x</div>
          </div>
          <div class="metric-tile">
            <div>INVESTED / UNSPENT</div>
            <div class="metric-val">${formatUsd(metrics.totalInvestedM)} / ${formatUsd(metrics.remainingFundM)}</div>
          </div>
          <div class="metric-tile">
            <div>TOTAL RETURNED</div>
            <div class="metric-val">${formatUsd(metrics.totalReturnedM)}</div>
          </div>
          <div class="metric-tile">
            <div>HIT RATE</div>
            <div class="metric-val">${metrics.hitRatePct}% (${metrics.profitableDealsCount}/${metrics.dealsInvestedCount})</div>
          </div>
          <div class="metric-tile">
            <div>CALLS STREAK</div>
            <div class="metric-val">🔥 ${metrics.bestCallsStreak} in a row</div>
          </div>
          <div class="metric-tile">
            <div>BEST CALL</div>
            <div class="metric-val" style="font-size:11px;">${bestLabel}</div>
          </div>
          <div class="metric-tile">
            <div>WORST CALL</div>
            <div class="metric-val" style="font-size:11px;">${worstLabel}</div>
          </div>
          <div class="metric-tile" style="grid-column:1 / -1;">
            <div>ONE THAT GOT AWAY</div>
            <div class="metric-val" style="font-size:11px;">${missedLabel}</div>
          </div>
          <div class="metric-tile" style="grid-column:1 / -1;">
            <div>🔥 HOT DEALS</div>
            <div class="metric-val" style="font-size:11px;">${hotDealsLabel}</div>
          </div>
          <div class="metric-tile" style="grid-column:1 / -1;">
            <div>LP RELATIONS</div>
            <div class="metric-val" style="font-size:11px;">${lpOverruleLabel}</div>
          </div>
        </div>

        <div style="display:flex;gap:6px;">
          <button id="btn-share-card" class="px-btn px-btn-teal" style="flex:1;" type="button">📤 SHARE BADGE PNG</button>
          <button id="btn-play-again" class="px-btn px-btn-gold" style="flex:1;" type="button">🔄 PLAY AGAIN</button>
        </div>
        <div id="share-status" style="font-size:10px;text-align:center;color:#1e6b3f;font-weight:700;" class="hidden"></div>

        <div style="border-top:2px dashed #9d8b70;padding-top:6px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
            <span style="font-size:11px;font-weight:700;">MY RUNS (BY IRR)</span>
            <button id="btn-end-global-lb" class="px-btn px-btn-gold" style="min-height:36px;padding:4px 8px;font-size:10px;" type="button">🌐 GLOBAL</button>
          </div>
          <div id="lb-list">${lbRowsHtml}</div>
          ${
            this.scoreSavedThisRun
              ? `<div style="font-size:10px;color:#1e6b3f;font-weight:700;margin-top:4px;">${safeFund} saved to My runs!</div>`
              : `<button id="btn-save-lb" class="px-btn px-btn-teal" style="width:100%;margin-top:6px;" type="button">SAVE ${safeFund} TO MY RUNS</button>`
          }
        </div>

        <details style="font-size:11px;">
          <summary style="cursor:pointer;font-weight:700;padding:4px 0;">Full Deal Ledger</summary>
          <div style="margin-top:4px;">${dealRowsHtml}</div>
        </details>
      </div>
    `;

    document.getElementById('btn-share-card')?.addEventListener('click', async () => {
      gameAudio.playClick();
      const ok = await sharePortfolioCard(metrics, fundName);
      const statusEl = document.getElementById('share-status');
      if (statusEl) {
        statusEl.textContent = ok
          ? 'Saved PNG card with fund name, IRR & MOIC!'
          : 'Could not export image in this browser.';
        statusEl.classList.remove('hidden');
      }
    });

    document.getElementById('btn-end-global-lb')?.addEventListener('click', () => {
      gameAudio.playClick();
      this.handlers.onOpenHomeLeaderboard();
    });

    document.getElementById('btn-save-lb')?.addEventListener('click', async () => {
      gameAudio.playClick();
      const updated = await this.handlers.onSaveScore(fundName);
      this.scoreSavedThisRun = true;
      this.renderNewspaperReveal(decisions, decisions.length, metrics, updated, fundName, globalRank);
    });

    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      gameAudio.playClick();
      this.handlers.onPlayAgain();
    });
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
