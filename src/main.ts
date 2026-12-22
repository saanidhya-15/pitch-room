import Phaser from 'phaser';
import { drawRunDeals } from './deals';
import { OfficeScene } from './scenes/OfficeScene';
import { PitchRoomUI } from './ui';
import { gameAudio } from './audio';
import {
  buildNewspaperFlash,
  calculateStakePct,
  computePortfolioMetrics,
  getFundSizeForMode,
  maybeCreateRivalOffer,
  QUICK_FUND_CR,
  round1,
} from './finance';
import {
  DEFAULT_FUND_NAME,
  isFirstRunActive,
  loadFundName,
  loadLeaderboard,
  markFirstRunCompleted,
  saveFundName,
  saveLeaderboardEntry,
} from './storage';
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
} from './types';

const FORCED_DEPLOYMENT_PASS_LIMIT = 5;

class PitchRoomController {
  private game!: Phaser.Game;
  private scene!: OfficeScene;
  private ui!: PitchRoomUI;

  private screen: GameScreen = 'title';
  private fundName = DEFAULT_FUND_NAME;
  private fundMode: FundMode = 'quick';
  private startingFundCr = QUICK_FUND_CR;
  private deals: StartupDeal[] = [];
  private pitchIndex = 0;
  private remainingFundCr = QUICK_FUND_CR;
  private estimatedFundValueCr = QUICK_FUND_CR;
  private valueDirection: 'flat' | 'up' | 'down' = 'flat';
  private newsFlashCount = 0;
  private consecutivePasses = 0;
  private phase: PitchPhase = 'entering';
  private folderOpened = false;
  private consecutiveOffersWithoutRival = 0;
  private pendingRivalOffer: RivalOffer | null = null;
  private decisions: PitchDecision[] = [];
  private shownMissedDealIds = new Set<string>();
  private sectorLpWarnings = new Map<string, LpSectorWarning>();
  private overruledLpThisPitch = false;
  private revealedCount = 0;
  private lastMetrics: PortfolioMetrics | null = null;
  private leaderboard: LeaderboardEntry[] = [];

  // First-run contextual 1-line tips (shown once per player's very first run)
  private firstRunActive = false;
  private shownTipPitch = false;
  private shownTipRival = false;
  private shownTipNews = false;

  public async init(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    this.fundName = loadFundName();
    this.leaderboard = await loadLeaderboard();

    this.ui = new PitchRoomUI({
      onStartFromTitle: (name, mode) => this.startNewRun(name, mode),
      onOpenHomeLeaderboard: () => {
        this.ui.openHomeLeaderboardModal(this.leaderboard);
      },
      onHearPitch: () => this.handleHearPitch(),
      onOpenFolder: () => this.handleOpenFolder(),
      onPassDeal: () => this.handlePassDeal(),
      onOpenChequeDrawer: () => this.handleOpenChequeDrawer(),
      onCloseChequeDrawer: () => this.handleCloseChequeDrawer(),
      onConfirmCheque: (amountCr) => this.handleSendOffer(amountCr),
      onLpWarningInvest: () => this.handleLpWarningInvest(),
      onLpWarningPass: () => this.handleLpWarningPass(),
      onRivalChoice: (choice) => this.handleRivalChoice(choice),
      onCloseNewsFlash: () => this.advanceToNextPitch(),
      onRequestCloseFund: () => this.handleRequestCloseFund(),
      onConfirmCloseFund: () => this.finishRun(),
      onSaveScore: (name) => this.handleSaveScore(name),
      onPlayAgain: () => {
        this.screen = 'title';
        this.ui.showTitle();
      },
      onRevealNextCard: () => this.handleRevealNext(),
      onRevealAllCards: () => this.handleRevealAll(),
      onLipSync: (speakerIdx, mouth, speaking) => {
        this.scene.setLipSync(speakerIdx, mouth, speaking);
      },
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
          startingFundCr: self.startingFundCr,
          estimatedFundValueCr: self.estimatedFundValueCr,
          score: self.lastMetrics
            ? Math.round(self.lastMetrics.totalReturnedCr)
            : Math.round(self.startingFundCr - self.remainingFundCr),
          lives: Math.max(0, Math.round(self.remainingFundCr)),
          pitchIndex: self.pitchIndex,
          remainingFundCr: self.remainingFundCr,
          consecutivePasses: self.consecutivePasses,
          phase: self.phase,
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
        const targetCount = Math.min(8, self.deals.length);
        while (self.pitchIndex < targetCount && self.remainingFundCr >= 2) {
          const deal = self.deals[self.pitchIndex];
          const canInvest =
            self.remainingFundCr >= deal.minChequeCr && self.pitchIndex % 2 === 0;
          const amt = canInvest
            ? round1(Math.min(self.remainingFundCr, Math.max(deal.minChequeCr, 25)))
            : 0;
          self.remainingFundCr = round1(self.remainingFundCr - amt);
          self.decisions.push({
            deal,
            investedCr: amt,
            effectivePreMoneyCr: deal.preMoneyCr,
            stakePct: calculateStakePct(amt, deal.preMoneyCr),
            effectiveMultiple: deal.exitMultiple,
            returnedCr: round1(amt * deal.exitMultiple),
            openedFolder: self.pitchIndex % 3 === 0,
            rivalOutcome: 'none',
            hadBadHeadline: false,
            overruledLp: false,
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
    return this.decisions.filter((d) => d.investedCr > 0).length;
  }

  private getSmallestRemainingMinCheque(): number {
    let min = Infinity;
    for (let i = this.pitchIndex; i < this.deals.length; i++) {
      if (this.deals[i].minChequeCr < min) {
        min = this.deals[i].minChequeCr;
      }
    }
    return min;
  }

  private isForcedDeploymentActive(): boolean {
    return this.consecutivePasses >= FORCED_DEPLOYMENT_PASS_LIMIT;
  }

  public startNewRun(chosenFundName?: string, mode: FundMode = 'quick'): void {
    this.fundName = saveFundName(chosenFundName ?? this.fundName);
    this.fundMode = mode;
    this.startingFundCr = getFundSizeForMode(mode);
    this.ui.setFundName(this.fundName);
    this.scene.setFundName(this.fundName);

    this.deals = drawRunDeals();
    this.pitchIndex = 0;
    this.remainingFundCr = this.startingFundCr;
    this.estimatedFundValueCr = this.startingFundCr;
    this.valueDirection = 'flat';
    this.newsFlashCount = 0;
    this.consecutivePasses = 0;
    this.decisions = [];
    this.shownMissedDealIds.clear();
    this.sectorLpWarnings.clear();
    this.overruledLpThisPitch = false;
    this.consecutiveOffersWithoutRival = 0;
    this.pendingRivalOffer = null;
    this.revealedCount = 0;
    this.lastMetrics = null;
    this.screen = 'playing';

    this.firstRunActive = isFirstRunActive();
    this.shownTipPitch = false;
    this.shownTipRival = false;
    this.shownTipNews = false;

    this.ui.showGameplay();
    this.beginCurrentPitch();
  }

  private beginCurrentPitch(): void {
    const deal = this.currentDeal;
    this.phase = 'entering';
    this.folderOpened = false;
    this.overruledLpThisPitch = false;
    this.pendingRivalOffer = null;

    this.ui.updateHud(
      this.pitchIndex,
      this.dealsBackedCount,
      this.remainingFundCr,
      this.estimatedFundValueCr,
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
        this.remainingFundCr,
        this.isForcedDeploymentActive(),
      );

      // First-run 1-line tip on the very first pitch
      if (this.firstRunActive && !this.shownTipPitch) {
        this.shownTipPitch = true;
        this.ui.showFirstRunTip('Tap Invest or swipe right');
      }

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
    this.ui.expandPitchDetails();
  }

  private handleOpenFolder(): void {
    if (this.screen !== 'playing') return;
    const deal = this.currentDeal;
    this.folderOpened = true;
    gameAudio.playFolderRustle();
    this.ui.openDossierModal(deal);
  }

  private handleOpenChequeDrawer(): void {
    if (this.screen !== 'playing' || this.phase !== 'pitching') return;
    const deal = this.currentDeal;
    if (this.remainingFundCr < deal.minChequeCr) return;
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
    this.ui.openChequeDrawer(deal, this.remainingFundCr);
  }

  private handleLpWarningInvest(): void {
    if (this.screen !== 'playing' || this.phase !== 'lp_warning') return;
    const deal = this.currentDeal;
    this.scene.setPhoneRinging(false);
    this.ui.closeLpWarningModal();
    this.sectorLpWarnings.delete(deal.sector);
    this.overruledLpThisPitch = true;
    this.phase = 'cheque';
    this.ui.openChequeDrawer(deal, this.remainingFundCr);
  }

  private handleLpWarningPass(): void {
    if (this.screen !== 'playing' || this.phase !== 'lp_warning') return;
    const deal = this.currentDeal;
    const canAfford = this.remainingFundCr >= deal.minChequeCr;
    if (this.isForcedDeploymentActive() && canAfford) {
      return;
    }
    this.scene.setPhoneRinging(false);
    this.ui.closeLpWarningModal();
    this.finalizeDealDecision(0, deal.preMoneyCr, 'none');
  }

  private handleCloseChequeDrawer(): void {
    if (this.screen !== 'playing' || this.phase !== 'cheque') return;
    this.phase = 'pitching';
    this.ui.closeChequeDrawer();
  }

  private handleRequestCloseFund(): void {
    if (this.screen !== 'playing') return;
    this.ui.openCloseFundModal(this.dealsBackedCount, this.remainingFundCr);
  }

  private handlePassDeal(): void {
    if (this.screen !== 'playing' || this.phase !== 'pitching') return;
    const canAfford = this.remainingFundCr >= this.currentDeal.minChequeCr;
    if (this.isForcedDeploymentActive() && canAfford) {
      return;
    }
    this.ui.hideFirstRunTip();
    this.finalizeDealDecision(0, this.currentDeal.preMoneyCr, 'none');
  }

  private handleSendOffer(amountCr: number): void {
    if (this.screen !== 'playing' || this.phase !== 'cheque') return;
    const deal = this.currentDeal;
    if (amountCr < deal.minChequeCr || amountCr > this.remainingFundCr) return;

    const rival = maybeCreateRivalOffer(
      deal,
      amountCr,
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
      this.ui.openRivalOfferModal(deal, rival, this.remainingFundCr, rivalTip);
      return;
    }

    this.consecutiveOffersWithoutRival++;
    this.finalizeDealDecision(amountCr, deal.preMoneyCr, 'none');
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
        offer.originalAmountCr,
        offer.originalPreMoneyCr,
        'founder_picked_you',
      );
      return;
    }
    if (choice === 'match') {
      this.finalizeDealDecision(
        offer.originalAmountCr,
        offer.rivalPreMoneyCr,
        'matched',
      );
      return;
    }
    if (choice === 'topup') {
      const amt = Math.min(this.remainingFundCr, offer.topUpAmountCr);
      this.finalizeDealDecision(amt, offer.rivalPreMoneyCr, 'topped_up');
      return;
    }
    this.finalizeDealDecision(0, offer.rivalPreMoneyCr, 'walked_away');
  }

  private finalizeDealDecision(
    investedCr: number,
    effectivePreMoneyCr: number,
    rivalOutcome: RivalOutcome,
  ): void {
    const deal = this.currentDeal;
    const cleanInvested = round1(investedCr);
    this.phase = 'reacting';
    this.remainingFundCr = round1(Math.max(0, this.remainingFundCr - cleanInvested));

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

    const valuationRatio = deal.preMoneyCr / Math.max(1, effectivePreMoneyCr);
    const effectiveMultiple = round1(deal.exitMultiple * valuationRatio);
    const returnedCr = round1(cleanInvested * effectiveMultiple);
    const stakePct = calculateStakePct(cleanInvested, effectivePreMoneyCr);

    this.decisions.push({
      deal,
      investedCr: cleanInvested,
      effectivePreMoneyCr,
      stakePct,
      effectiveMultiple,
      returnedCr,
      openedFolder: this.folderOpened,
      rivalOutcome,
      hadBadHeadline: false,
      overruledLp: cleanInvested > 0 && this.overruledLpThisPitch,
    });

    const backedCount = this.dealsBackedCount;
    this.ui.updateHud(
      this.pitchIndex,
      backedCount,
      this.remainingFundCr,
      this.estimatedFundValueCr,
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
        rivalOutcome === 'founder_picked_you'
          ? `"Sticking with you! ₹${cleanInvested} Cr signed (${stakePct.toFixed(1)}%)."`
          : `"Deal signed! ₹${cleanInvested} Cr for ${stakePct.toFixed(1)}% stake."`;
      this.ui.showReactionText(speaker, deal.codeName, note);
      this.scene.playInvestReaction(afterReaction);
    } else {
      gameAudio.playPassWalkout();
      const note =
        rivalOutcome === 'walked_away'
          ? `"Price too steep — we'll take the rival offer."`
          : `"Thanks for your time. We'll prove the sceptics wrong."`;
      this.ui.showReactionText(speaker, deal.codeName, note);
      this.scene.playPassReaction(afterReaction);
    }
  }

  private triggerNewspaperFlash(): void {
    this.phase = 'news_flash';
    this.newsFlashCount++;
    const invested = this.decisions.filter((d) => d.investedCr > 0);
    const passed = this.decisions.filter((d) => d.investedCr === 0);
    const payload = buildNewspaperFlash(
      invested,
      this.newsFlashCount,
      this.estimatedFundValueCr,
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

    const diff = round1(payload.fundValueAfterCr - payload.fundValueBeforeCr);
    this.estimatedFundValueCr = payload.fundValueAfterCr;
    this.valueDirection = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';

    this.ui.updateHud(
      this.pitchIndex,
      this.dealsBackedCount,
      this.remainingFundCr,
      this.estimatedFundValueCr,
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
      this.remainingFundCr < smallestMin
    ) {
      this.finishRun();
    } else {
      this.beginCurrentPitch();
    }
  }

  private finishRun(): void {
    this.screen = 'gameover';
    this.revealedCount = 0;
    if (this.firstRunActive) {
      markFirstRunCompleted();
      this.firstRunActive = false;
    }
    this.lastMetrics = computePortfolioMetrics(
      this.decisions,
      this.remainingFundCr,
      this.startingFundCr,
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
    );
  }

  private playCardRevealEffects(): void {
    if (this.revealedCount < this.decisions.length) {
      const d = this.decisions[this.revealedCount];
      gameAudio.playStamp();
      if (d.investedCr > 0 && d.effectiveMultiple >= 8) {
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
