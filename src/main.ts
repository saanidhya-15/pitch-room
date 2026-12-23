import Phaser from 'phaser';
import { drawRunDeals } from './deals';
import { OfficeScene } from './scenes/OfficeScene';
import { PitchRoomUI } from './ui';
import { gameAudio } from './audio';
import {
  buildNewspaperFlash,
  calculateStakePct,
  computePortfolioMetrics,
  formatUsd,
  getFundSizeForMode,
  maybeCreateRivalOffer,
  QUICK_FUND_M,
  round1,
  round3,
} from './finance';
import {
  DEFAULT_FUND_NAME,
  getOrCreatePlayerId,
  hasSeenFirstHotDealPopup,
  isFirstRunActive,
  loadFundName,
  loadLeaderboard,
  loadRecentSeenDealIds,
  markFirstHotDealPopupSeen,
  markFirstRunCompleted,
  recordSeenDealIds,
  saveFundName,
  saveLeaderboardEntry,
} from './storage';
import {
  fetchGlobalLeaderboard,
  submitGlobalRun,
} from './leaderboardApi';
import {
  FundMode,
  GameScreen,
  LeaderboardEntry,
  LpSectorWarning,
  PitchDecision,
  PitchPhase,
  PortfolioMetrics,
  RivalOffer,
  RivalOutcome,
  StartupDeal,
  SubmitGlobalRunResponse,
} from './types';

const FORCED_DEPLOYMENT_PASS_LIMIT = 5;
const DECISION_TIMER_SECONDS = 10;

class PitchRoomController {
  private game!: Phaser.Game;
  private scene!: OfficeScene;
  private ui!: PitchRoomUI;

  private screen: GameScreen = 'title';
  private playerId = '';
  private fundName = DEFAULT_FUND_NAME;
  private fundMode: FundMode = 'quick';
  private startingFundM = QUICK_FUND_M;
  private deals: StartupDeal[] = [];
  private pitchIndex = 0;
  private remainingFundM = QUICK_FUND_M;
  private estimatedFundValueM = QUICK_FUND_M;
  private valueDirection: 'flat' | 'up' | 'down' = 'flat';
  private newsFlashCount = 0;
  private consecutivePasses = 0;
  private phase: PitchPhase = 'entering';
  private folderOpened = false;
  private consecutiveOffersWithoutRival = 0;
  private pendingRivalOffer: RivalOffer | null = null;
  private decisions: PitchDecision[] = [];
  private seenDealIdsThisRun: string[] = [];
  private recordedRunSeen = false;
  private shownMissedDealIds = new Set<string>();
  private sectorLpWarnings = new Map<string, LpSectorWarning>();
  private overruledLpThisPitch = false;
  private revealedCount = 0;
  private lastMetrics: PortfolioMetrics | null = null;
  private leaderboard: LeaderboardEntry[] = [];
  private globalRankResult: SubmitGlobalRunResponse | null = null;
  private runSequence = 0;

  // First-run contextual 1-line tips (shown once per player's very first run)
  private firstRunActive = false;
  private waitingForHotDealIntro = false;
  private shownTipRival = false;
  private shownTipNews = false;

  // 10-second decision timer state (Hot Deals only)
  private decisionTimerActive = false;
  private decisionTimerPaused = false;
  private decisionTimerRemaining = 0;
  private decisionTimerLastTickSec = 0;
  private decisionTimerRafId: number | null = null;
  private decisionTimerLastFrameTs = 0;
  private decisionTimerStartedForPitch = false;

  public async init(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    this.playerId = getOrCreatePlayerId();
    this.fundName = loadFundName();
    this.leaderboard = await loadLeaderboard();

    this.ui = new PitchRoomUI({
      onStartFromTitle: (name, mode) => this.startNewRun(name, mode),
      onOpenHomeLeaderboard: () => {
        this.ui.openHomeLeaderboardModal(this.leaderboard, this.fundMode);
      },
      onFetchGlobalLeaderboard: (mode) => fetchGlobalLeaderboard(mode),
      onHearPitch: () => this.handleHearPitch(),
      onOpenFolder: () => this.handleOpenFolder(),
      onPassDeal: () => this.handlePassDeal(),
      onOpenChequeDrawer: () => this.handleOpenChequeDrawer(),
      onCloseChequeDrawer: () => this.handleCloseChequeDrawer(),
      onConfirmCheque: (amountM) => this.handleSendOffer(amountM),
      onLpWarningInvest: () => this.handleLpWarningInvest(),
      onLpWarningPass: () => this.handleLpWarningPass(),
      onRivalChoice: (choice) => this.handleRivalChoice(choice),
      onCloseNewsFlash: () => this.advanceToNextPitch(),
      onRequestCloseFund: () => this.handleRequestCloseFund(),
      onCancelCloseFund: () => this.handleCancelCloseFund(),
      onConfirmCloseFund: () => this.finishRun(),
      onSaveScore: (name) => this.handleSaveScore(name),
      onPlayAgain: () => {
        this.stopDecisionTimer();
        this.screen = 'title';
        this.ui.showTitle();
      },
      onRevealNextCard: () => this.handleRevealNext(),
      onRevealAllCards: () => this.handleRevealAll(),
      onLipSync: (speakerIdx, mouth, speaking) => {
        this.scene.setLipSync(speakerIdx, mouth, speaking);
      },
      onPitchTypingComplete: () => this.handlePitchTypingComplete(),
      onDismissHotDealIntro: () => this.handleDismissHotDealIntro(),
    });

    this.ui.setFundName(this.fundName);

    this.scene = new OfficeScene();
    this.scene.setCallbacks({
      onReady: () => {
        this.scene.setFundName(this.fundName);
        this.ui.setReadyToStart();
      },
      onFolderTap: () => {
        if (
          this.screen === 'playing' &&
          (this.phase === 'pitching' || this.phase === 'cheque')
        ) {
          this.handleOpenFolder();
        }
      },
      onPhoneTap: () => {
        if (this.screen === 'playing' && this.phase !== 'lp_warning') {
          this.scene.setPhoneRinging(false);
          this.ui.openActiveDeskEvent();
        }
      },
    });

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-canvas-host',
      width: 540,
      height: 960,
      backgroundColor: '#1a1317',
      pixelArt: false,
      antialias: true,
      roundPixels: true,
      render: {
        roundPixels: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [this.scene],
    };

    this.game = new Phaser.Game(config);

    const canvas = this.game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }

    window.addEventListener('beforeunload', () => {
      this.persistSeenDealsForRun();
    });

    this.exposeWindowHandle();
  }

  private exposeWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen,
          fundName: self.fundName,
          fundMode: self.fundMode,
          startingFundM: self.startingFundM,
          estimatedFundValueM: self.estimatedFundValueM,
          score: self.lastMetrics
            ? Math.round(self.lastMetrics.totalReturnedM)
            : Math.round(self.startingFundM - self.remainingFundM),
          lives: Math.max(0, Math.round(self.remainingFundM)),
          pitchIndex: self.pitchIndex,
          remainingFundM: self.remainingFundM,
          consecutivePasses: self.consecutivePasses,
          phase: self.phase,
          isHotDeal: Boolean(self.deals[self.pitchIndex]?.isHotDeal),
          decisionTimerRemaining: self.decisionTimerActive
            ? round1(self.decisionTimerRemaining)
            : null,
          player: { x: 270, y: 820 },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          self.game.loop.step(performance.now() + i * 16.666);
        }
      },
      pause() {
        self.game.loop.sleep();
      },
      resume() {
        self.game.loop.wake();
      },
      startRun(name?: string, mode?: FundMode) {
        self.startNewRun(name || self.fundName, mode || self.fundMode);
      },
      quickFinishForTest() {
        if (self.screen !== 'playing') self.startNewRun(self.fundName, self.fundMode);
        self.stopDecisionTimer();
        const targetCount = Math.min(8, self.deals.length);
        while (self.pitchIndex < targetCount && self.remainingFundM >= 0.25) {
          const deal = self.deals[self.pitchIndex];
          const canInvest =
            self.remainingFundM >= deal.minChequeM && self.pitchIndex % 2 === 0;
          const amt = canInvest
            ? round3(
                Math.min(
                  self.remainingFundM,
                  deal.roundSizeM,
                  Math.max(deal.minChequeM, 3),
                ),
              )
            : 0;
          self.remainingFundM = round3(self.remainingFundM - amt);
          self.decisions.push({
            deal,
            investedM: amt,
            effectivePreMoneyM: deal.preMoneyM,
            stakePct: calculateStakePct(amt, deal.preMoneyM),
            effectiveMultiple: deal.exitMultiple,
            returnedM: round3(amt * deal.exitMultiple),
            openedFolder: self.pitchIndex % 3 === 0,
            rivalOutcome: 'none',
            hadBadHeadline: false,
            overruledLp: false,
            timedOut: false,
          });
          self.pitchIndex++;
        }
        self.finishRun();
      },
    };
  }

  private get currentDeal(): StartupDeal {
    return this.deals[this.pitchIndex];
  }

  private get dealsBackedCount(): number {
    return this.decisions.filter((d) => d.investedM > 0).length;
  }

  private getSmallestRemainingMinCheque(): number {
    let min = Infinity;
    for (let i = this.pitchIndex; i < this.deals.length; i++) {
      if (this.deals[i].minChequeM < min) {
        min = this.deals[i].minChequeM;
      }
    }
    return min;
  }

  private isForcedDeploymentActive(): boolean {
    return this.consecutivePasses >= FORCED_DEPLOYMENT_PASS_LIMIT;
  }

  private persistSeenDealsForRun(): void {
    if (this.recordedRunSeen || this.seenDealIdsThisRun.length === 0) return;
    this.recordedRunSeen = true;
    recordSeenDealIds(this.seenDealIdsThisRun);
  }

  // =========================================================================
  // 10-SECOND DECISION TIMER
  // =========================================================================
  private startDecisionTimer(): void {
    this.stopDecisionTimer();
    if (this.screen !== 'playing' || this.phase !== 'pitching') return;

    this.decisionTimerActive = true;
    this.decisionTimerPaused = false;
    this.decisionTimerRemaining = DECISION_TIMER_SECONDS;
    this.decisionTimerLastTickSec = DECISION_TIMER_SECONDS + 1;
    this.decisionTimerLastFrameTs = performance.now();
    this.ui.updateDecisionTimer(this.decisionTimerRemaining, DECISION_TIMER_SECONDS);

    const step = (ts: number) => {
      if (!this.decisionTimerActive) return;
      if (this.screen !== 'playing' || this.phase !== 'pitching') {
        this.stopDecisionTimer();
        return;
      }

      if (!this.decisionTimerPaused) {
        const dt = Math.min(0.1, Math.max(0, (ts - this.decisionTimerLastFrameTs) / 1000));
        this.decisionTimerRemaining = Math.max(0, this.decisionTimerRemaining - dt);
        this.ui.updateDecisionTimer(this.decisionTimerRemaining, DECISION_TIMER_SECONDS);

        const wholeSec = Math.ceil(this.decisionTimerRemaining);
        if (wholeSec <= 3 && wholeSec >= 1 && wholeSec < this.decisionTimerLastTickSec) {
          this.decisionTimerLastTickSec = wholeSec;
          gameAudio.playTimerTick(wholeSec === 1);
        } else if (wholeSec > 3) {
          this.decisionTimerLastTickSec = wholeSec;
        }

        if (this.decisionTimerRemaining <= 0) {
          this.stopDecisionTimer();
          this.handleDecisionTimerExpired();
          return;
        }
      }

      this.decisionTimerLastFrameTs = ts;
      this.decisionTimerRafId = window.requestAnimationFrame(step);
    };

    this.decisionTimerRafId = window.requestAnimationFrame(step);
  }

  private stopDecisionTimer(): void {
    if (this.decisionTimerRafId !== null) {
      window.cancelAnimationFrame(this.decisionTimerRafId);
      this.decisionTimerRafId = null;
    }
    this.decisionTimerActive = false;
    this.decisionTimerPaused = false;
    this.decisionTimerRemaining = 0;
    this.decisionTimerLastTickSec = 0;
    this.ui.updateDecisionTimer(null);
  }

  private handlePitchTypingComplete(): void {
    if (
      this.screen !== 'playing' ||
      this.phase !== 'pitching' ||
      this.decisionTimerStartedForPitch
    ) {
      return;
    }
    this.decisionTimerStartedForPitch = true;

    // Normal pitches have NO timer
    if (!this.currentDeal?.isHotDeal) {
      return;
    }

    // First hot deal ever on this device: pause and show intro pop-up before starting timer
    if (!hasSeenFirstHotDealPopup()) {
      this.waitingForHotDealIntro = true;
      this.ui.openHotDealIntroModal();
      return;
    }

    this.startDecisionTimer();
  }

  private handleDismissHotDealIntro(): void {
    markFirstHotDealPopupSeen();
    this.waitingForHotDealIntro = false;
    this.ui.closeHotDealIntroModal();
    if (
      this.screen === 'playing' &&
      this.phase === 'pitching' &&
      this.currentDeal?.isHotDeal
    ) {
      this.startDecisionTimer();
    }
  }

  private handleDecisionTimerExpired(): void {
    if (this.screen !== 'playing' || this.phase !== 'pitching') return;
    this.ui.closeReadingModalsForTimeout();
    this.ui.hideFirstRunTip();

    const deal = this.currentDeal;
    const canAfford = this.remainingFundM >= deal.minChequeM;
    if (this.isForcedDeploymentActive() && canAfford) {
      // Forced pitch under the 5-pass rule: auto-invest the minimum cheque
      this.finalizeDealDecision(deal.minChequeM, deal.preMoneyM, 'none', 'forced_timeout');
      return;
    }

    // Normal hot deal timeout: counts as a Pass and increments consecutivePasses toward the 5-pass rule
    this.finalizeDealDecision(0, deal.preMoneyM, 'none', 'timeout');
  }

  public startNewRun(chosenFundName?: string, mode: FundMode = 'quick'): void {
    this.stopDecisionTimer();
    this.persistSeenDealsForRun();
    this.fundName = saveFundName(chosenFundName ?? this.fundName);
    this.fundMode = mode;
    this.startingFundM = getFundSizeForMode(mode);
    this.ui.setFundName(this.fundName);
    this.scene.setFundName(this.fundName);

    const recentSeen = loadRecentSeenDealIds();
    this.deals = drawRunDeals(recentSeen);
    this.pitchIndex = 0;
    this.remainingFundM = this.startingFundM;
    this.estimatedFundValueM = this.startingFundM;
    this.valueDirection = 'flat';
    this.newsFlashCount = 0;
    this.consecutivePasses = 0;
    this.decisions = [];
    this.seenDealIdsThisRun = [];
    this.recordedRunSeen = false;
    this.shownMissedDealIds.clear();
    this.sectorLpWarnings.clear();
    this.overruledLpThisPitch = false;
    this.consecutiveOffersWithoutRival = 0;
    this.pendingRivalOffer = null;
    this.revealedCount = 0;
    this.lastMetrics = null;
    this.globalRankResult = null;
    this.runSequence++;
    this.screen = 'playing';

    this.firstRunActive = isFirstRunActive();
    this.waitingForHotDealIntro = false;
    this.shownTipRival = false;
    this.shownTipNews = false;

    this.ui.showGameplay();
    this.beginCurrentPitch();
  }

  private beginCurrentPitch(): void {
    this.stopDecisionTimer();
    const deal = this.currentDeal;
    if (!this.seenDealIdsThisRun.includes(deal.id)) {
      this.seenDealIdsThisRun.push(deal.id);
    }
    this.phase = 'entering';
    this.folderOpened = false;
    this.overruledLpThisPitch = false;
    this.pendingRivalOffer = null;
    this.decisionTimerStartedForPitch = false;
    this.waitingForHotDealIntro = false;

    this.ui.updateHud(
      this.pitchIndex,
      this.dealsBackedCount,
      this.remainingFundM,
      this.estimatedFundValueM,
      this.valueDirection,
    );
    this.ui.setDeskEvent(null);
    this.ui.hideFirstRunTip();
    this.ui.setPhaseState('entering');

    this.scene.setTimeOfDay(this.pitchIndex);
    this.scene.setFolderInteractive(false);
    this.scene.setPhoneRinging(false);

    gameAudio.playDoorOpen();
    this.scene.enterFounders(deal.id, deal.countryCode, deal.founders, () => {
      this.phase = 'pitching';
      this.scene.setFolderInteractive(true);
      this.ui.showPitchOverview(
        deal,
        this.remainingFundM,
        this.isForcedDeploymentActive(),
      );

      if (deal.deskEvent) {
        this.ui.setDeskEvent(deal);
        if (deal.deskEvent.type === 'partner_pushback') {
          gameAudio.playDoorKnock();
        } else {
          gameAudio.playPhoneRing();
          this.scene.setPhoneRinging(true);
        }
      }
    });
  }

  private handleHearPitch(): void {
    if (this.screen !== 'playing' || this.phase !== 'pitching') return;
    this.ui.hideFirstRunTip();
    this.handlePitchTypingComplete();
    if (this.waitingForHotDealIntro) return;
    this.ui.expandPitchDetails();
  }

  private handleOpenFolder(): void {
    if (this.screen !== 'playing') return;
    const deal = this.currentDeal;
    if (this.phase === 'pitching') {
      this.handlePitchTypingComplete();
      if (this.waitingForHotDealIntro) return;
    }
    this.folderOpened = true;
    gameAudio.playFolderRustle();
    this.ui.openDossierModal(deal);
  }

  private handleOpenChequeDrawer(): void {
    if (this.screen !== 'playing' || this.phase !== 'pitching') return;
    const deal = this.currentDeal;
    if (this.remainingFundM < deal.minChequeM) return;
    // Tapping Invest stops the 10-second decision timer
    this.stopDecisionTimer();
    this.ui.hideFirstRunTip();

    // Check if an LP warning is pending for this sector from a prior bad headline
    const lpWarning = this.sectorLpWarnings.get(deal.sector);
    if (lpWarning) {
      this.phase = 'lp_warning';
      this.scene.setPhoneRinging(true);
      gameAudio.playPhoneBuzz();
      try {
        navigator.vibrate?.([40, 30, 40]);
      } catch {
        // Ignore vibrate restrictions
      }
      this.ui.setPhaseState('lp_warning');
      this.ui.openLpWarningModal(lpWarning, this.isForcedDeploymentActive());
      return;
    }

    this.phase = 'cheque';
    this.ui.openChequeDrawer(deal, this.remainingFundM);
  }

  private handleLpWarningInvest(): void {
    if (this.screen !== 'playing' || this.phase !== 'lp_warning') return;
    const deal = this.currentDeal;
    this.scene.setPhoneRinging(false);
    this.ui.closeLpWarningModal();
    this.sectorLpWarnings.delete(deal.sector);
    this.overruledLpThisPitch = true;
    this.phase = 'cheque';
    this.ui.openChequeDrawer(deal, this.remainingFundM);
  }

  private handleLpWarningPass(): void {
    if (this.screen !== 'playing' || this.phase !== 'lp_warning') return;
    const deal = this.currentDeal;
    const canAfford = this.remainingFundM >= deal.minChequeM;
    if (this.isForcedDeploymentActive() && canAfford) {
      return;
    }
    this.scene.setPhoneRinging(false);
    this.ui.closeLpWarningModal();
    this.finalizeDealDecision(0, deal.preMoneyM, 'none');
  }

  private handleCloseChequeDrawer(): void {
    if (this.screen !== 'playing' || this.phase !== 'cheque') return;
    this.phase = 'pitching';
    this.ui.closeChequeDrawer();
  }

  private handleRequestCloseFund(): void {
    if (this.screen !== 'playing') return;
    if (this.decisionTimerActive) {
      this.decisionTimerPaused = true;
    }
    this.ui.openCloseFundModal(this.dealsBackedCount, this.remainingFundM);
  }

  private handleCancelCloseFund(): void {
    if (this.decisionTimerActive) {
      this.decisionTimerPaused = false;
      this.decisionTimerLastFrameTs = performance.now();
    }
  }

  private handlePassDeal(): void {
    if (this.screen !== 'playing' || this.phase !== 'pitching') return;
    const canAfford = this.remainingFundM >= this.currentDeal.minChequeM;
    if (this.isForcedDeploymentActive() && canAfford) {
      return;
    }
    this.stopDecisionTimer();
    this.ui.hideFirstRunTip();
    this.finalizeDealDecision(0, this.currentDeal.preMoneyM, 'none');
  }

  private handleSendOffer(amountM: number): void {
    if (this.screen !== 'playing' || this.phase !== 'cheque') return;
    const deal = this.currentDeal;
    const maxAllowed = round3(Math.min(deal.roundSizeM, this.remainingFundM));
    if (amountM < deal.minChequeM || amountM > maxAllowed) return;

    const rival = maybeCreateRivalOffer(
      deal,
      amountM,
      this.consecutiveOffersWithoutRival,
    );
    if (rival) {
      this.consecutiveOffersWithoutRival = 0;
      this.phase = 'rival_offer';
      this.pendingRivalOffer = rival;
      this.scene.setFolderInteractive(false);
      this.scene.setPhoneRinging(true);
      gameAudio.playPhoneRing();
      this.ui.setPhaseState('rival_offer');

      let rivalTip: string | undefined;
      if (this.firstRunActive && !this.shownTipRival) {
        this.shownTipRival = true;
        rivalTip = 'A rival outbid you — match, top up, or walk away.';
      }
      this.ui.openRivalOfferModal(deal, rival, this.remainingFundM, rivalTip);
      return;
    }

    this.consecutiveOffersWithoutRival++;
    this.finalizeDealDecision(amountM, deal.preMoneyM, 'none');
  }

  private handleRivalChoice(
    choice: 'match' | 'topup' | 'walk' | 'founder_picked',
  ): void {
    if (
      this.screen !== 'playing' ||
      this.phase !== 'rival_offer' ||
      !this.pendingRivalOffer
    ) {
      return;
    }
    const offer = this.pendingRivalOffer;
    this.pendingRivalOffer = null;
    this.scene.setPhoneRinging(false);

    if (choice === 'founder_picked') {
      this.finalizeDealDecision(
        offer.originalAmountM,
        offer.originalPreMoneyM,
        'founder_picked_you',
      );
      return;
    }
    if (choice === 'match') {
      this.finalizeDealDecision(
        offer.originalAmountM,
        offer.rivalPreMoneyM,
        'matched',
      );
      return;
    }
    if (choice === 'topup') {
      const amt = Math.min(this.remainingFundM, offer.topUpAmountM);
      this.finalizeDealDecision(amt, offer.rivalPreMoneyM, 'topped_up');
      return;
    }
    this.finalizeDealDecision(0, offer.rivalPreMoneyM, 'walked_away');
  }

  private finalizeDealDecision(
    investedM: number,
    effectivePreMoneyM: number,
    rivalOutcome: RivalOutcome,
    reason: 'normal' | 'timeout' | 'forced_timeout' = 'normal',
  ): void {
    this.stopDecisionTimer();
    this.waitingForHotDealIntro = false;

    const deal = this.currentDeal;
    const cleanInvested = round3(investedM);
    this.phase = 'reacting';
    this.remainingFundM = round3(Math.max(0, this.remainingFundM - cleanInvested));

    if (cleanInvested > 0) {
      this.consecutivePasses = 0;
    } else if (rivalOutcome === 'none') {
      this.consecutivePasses++;
    }

    this.scene.setFolderInteractive(false);
    this.scene.setPhoneRinging(false);
    this.ui.setDeskEvent(null);
    this.ui.hideFirstRunTip();
    this.ui.setPhaseState('reacting');

    const valuationRatio = deal.preMoneyM / Math.max(0.01, effectivePreMoneyM);
    const effectiveMultiple = round1(deal.exitMultiple * valuationRatio);
    const returnedM = round3(cleanInvested * effectiveMultiple);
    const stakePct = calculateStakePct(cleanInvested, effectivePreMoneyM);

    this.decisions.push({
      deal,
      investedM: cleanInvested,
      effectivePreMoneyM,
      stakePct,
      effectiveMultiple,
      returnedM,
      openedFolder: this.folderOpened,
      rivalOutcome,
      hadBadHeadline: false,
      overruledLp: cleanInvested > 0 && this.overruledLpThisPitch,
      timedOut: reason === 'timeout',
    });

    const backedCount = this.dealsBackedCount;
    this.ui.updateHud(
      this.pitchIndex,
      backedCount,
      this.remainingFundM,
      this.estimatedFundValueM,
      this.valueDirection,
    );

    const lead = deal.founders[0];
    const speaker = `${lead.name} (${lead.role})`;

    const afterReaction = () => {
      // Trigger "1 year later" Newspaper Flash after every 4th investment
      if (cleanInvested > 0 && backedCount > 0 && backedCount % 4 === 0) {
        this.triggerNewspaperFlash();
      } else {
        this.advanceToNextPitch();
      }
    };

    if (cleanInvested > 0) {
      gameAudio.playCashRegister();
      const note =
        reason === 'forced_timeout'
          ? `"Time's up! Auto-invested min cheque: ${formatUsd(cleanInvested)} (${stakePct.toFixed(1)}% stake)."`
          : rivalOutcome === 'founder_picked_you'
            ? `"Sticking with you! ${formatUsd(cleanInvested)} signed (${stakePct.toFixed(1)}%)."`
            : `"Deal signed! ${formatUsd(cleanInvested)} for ${stakePct.toFixed(1)}% stake."`;
      this.ui.showReactionText(speaker, deal.codeName, note);
      this.scene.playInvestReaction(afterReaction);
    } else {
      gameAudio.playPassWalkout();
      const note =
        reason === 'timeout'
          ? 'Too slow. The round closed.'
          : rivalOutcome === 'walked_away'
            ? `"Price too steep — we'll take the rival offer."`
            : `"Thanks for your time. We'll prove the sceptics wrong."`;
      this.ui.showReactionText(speaker, deal.codeName, note);
      this.scene.playPassReaction(afterReaction);
    }
  }

  private triggerNewspaperFlash(): void {
    this.phase = 'news_flash';
    this.newsFlashCount++;
    const invested = this.decisions.filter((d) => d.investedM > 0);
    const passed = this.decisions.filter((d) => d.investedM === 0);
    const payload = buildNewspaperFlash(
      invested,
      this.newsFlashCount,
      this.estimatedFundValueM,
      passed,
      this.shownMissedDealIds,
    );

    // Update pending LP sector warnings from portfolio headlines
    for (const item of payload.items) {
      if (item.isPassedMiss) continue;
      if (item.sentiment === 'bad') {
        this.sectorLpWarnings.set(item.sector, {
          dealId: item.dealId,
          codeName: item.codeName,
          sector: item.sector,
        });
      } else if (item.sentiment === 'recovery') {
        const existing = this.sectorLpWarnings.get(item.sector);
        if (existing && existing.dealId === item.dealId) {
          this.sectorLpWarnings.delete(item.sector);
        }
      }
    }

    const diff = round3(payload.fundValueAfterM - payload.fundValueBeforeM);
    this.estimatedFundValueM = payload.fundValueAfterM;
    this.valueDirection = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';

    this.ui.updateHud(
      this.pitchIndex,
      this.dealsBackedCount,
      this.remainingFundM,
      this.estimatedFundValueM,
      this.valueDirection,
    );

    gameAudio.playStamp();

    let newsTip: string | undefined;
    if (this.firstRunActive && !this.shownTipNews) {
      this.shownTipNews = true;
      newsTip = 'Portfolio news moves your live Fund Value up or down.';
    }
    this.ui.setPhaseState('news_flash');
    this.ui.openNewsFlashModal(payload, newsTip);
  }

  private advanceToNextPitch(): void {
    this.pitchIndex++;
    const smallestMin = this.getSmallestRemainingMinCheque();
    if (
      this.pitchIndex >= this.deals.length ||
      this.remainingFundM < smallestMin
    ) {
      this.finishRun();
    } else {
      this.beginCurrentPitch();
    }
  }

  private finishRun(): void {
    this.stopDecisionTimer();
    this.persistSeenDealsForRun();
    this.screen = 'gameover';
    this.revealedCount = 0;
    this.globalRankResult = null;
    if (this.firstRunActive) {
      markFirstRunCompleted();
      this.firstRunActive = false;
    }
    this.lastMetrics = computePortfolioMetrics(
      this.decisions,
      this.remainingFundM,
      this.startingFundM,
      this.fundMode,
    );
    this.scene.clearFounders();
    this.scene.setFolderInteractive(false);
    this.scene.setPhoneRinging(false);
    this.playCardRevealEffects();
    this.ui.renderNewspaperReveal(
      this.decisions,
      this.revealedCount,
      this.lastMetrics,
      this.leaderboard,
      this.fundName,
      this.globalRankResult,
    );
    void this.submitRunToGlobal(this.lastMetrics, this.runSequence);
  }

  private async submitRunToGlobal(
    metrics: PortfolioMetrics,
    seq: number,
  ): Promise<void> {
    if (metrics.dealsInvestedCount <= 0) return;
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const result = await submitGlobalRun({
      playerId: this.playerId || getOrCreatePlayerId(),
      fundName: this.fundName,
      irr: metrics.irrPct,
      moic: metrics.moic,
      archetype: metrics.archetype.title,
      mode: this.fundMode,
      dealsCount: metrics.dealsInvestedCount,
      date,
    });
    if (seq !== this.runSequence || this.screen !== 'gameover' || !result) {
      return;
    }
    this.globalRankResult = result;
    this.ui.updateEndScreenGlobalRank(result);
  }

  private playCardRevealEffects(): void {
    if (this.revealedCount < this.decisions.length) {
      const d = this.decisions[this.revealedCount];
      gameAudio.playStamp();
      if (d.investedM > 0 && d.effectiveMultiple >= 8) {
        gameAudio.playFanfare();
        this.scene.spawnCelebrationConfetti();
      }
    } else if (this.lastMetrics && this.lastMetrics.irrPct >= 20) {
      gameAudio.playFanfare();
      this.scene.spawnCelebrationConfetti();
    }
  }

  private handleRevealNext(): void {
    if (!this.lastMetrics) return;
    this.revealedCount = Math.min(
      this.decisions.length,
      this.revealedCount + 1,
    );
    this.playCardRevealEffects();
    this.ui.renderNewspaperReveal(
      this.decisions,
      this.revealedCount,
      this.lastMetrics,
      this.leaderboard,
      this.fundName,
      this.globalRankResult,
    );
  }

  private handleRevealAll(): void {
    if (!this.lastMetrics) return;
    this.revealedCount = this.decisions.length;
    this.playCardRevealEffects();
    this.ui.renderNewspaperReveal(
      this.decisions,
      this.revealedCount,
      this.lastMetrics,
      this.leaderboard,
      this.fundName,
      this.globalRankResult,
    );
  }

  private async handleSaveScore(name: string): Promise<LeaderboardEntry[]> {
    if (!this.lastMetrics) return this.leaderboard;
    const savedName = saveFundName(name || this.fundName);
    this.fundName = savedName;
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    this.leaderboard = await saveLeaderboardEntry({
      name: savedName,
      irrPct: this.lastMetrics.irrPct,
      moic: this.lastMetrics.moic,
      rating: this.lastMetrics.archetype.title,
      date,
      mode: this.fundMode,
    });
    return this.leaderboard;
  }
}

const controller = new PitchRoomController();
controller.init();
