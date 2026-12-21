import Phaser from 'phaser';
import { drawRunDeals } from './deals';
import { OfficeScene } from './scenes/OfficeScene';
import { PitchRoomUI } from './ui';
import { gameAudio } from './audio';
import {
  calculateStakePct,
  computePortfolioMetrics,
  maybeCreateRivalOffer,
  round1,
  STARTING_FUND_CR,
} from './finance';
import {
  DEFAULT_FUND_NAME,
  loadFundName,
  loadLeaderboard,
  saveFundName,
  saveLeaderboardEntry,
} from './storage';
import {
  GameScreen,
  LeaderboardEntry,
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
  private deals: StartupDeal[] = [];
  private pitchIndex = 0;
  private remainingFundCr = STARTING_FUND_CR;
  private consecutivePasses = 0;
  private phase: PitchPhase = 'entering';
  private pitchLineIndex = 0;
  private maxPitchLineSeen = 0;
  private folderOpened = false;
  private consecutiveOffersWithoutRival = 0;
  private pendingRivalOffer: RivalOffer | null = null;
  private decisions: PitchDecision[] = [];
  private revealedCount = 0;
  private lastMetrics: PortfolioMetrics | null = null;
  private leaderboard: LeaderboardEntry[] = [];

  public async init(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    this.fundName = loadFundName();
    this.leaderboard = await loadLeaderboard();

    this.ui = new PitchRoomUI({
      onClickStartFromTitle: () => this.openFundNameScreen(),
      onConfirmFundName: (name) => this.startNewRun(name),
      onBackToTitle: () => {
        this.screen = 'title';
        this.ui.showTitle();
      },
      onOpenHomeLeaderboard: () => {
        this.ui.openHomeLeaderboardModal(this.leaderboard);
      },
      onAdvanceSpeech: () => this.handleAdvanceSpeech(),
      onSelectPitchBubble: (index) => this.handleSelectPitchBubble(index),
      onOpenFolder: () => this.handleOpenFolder(),
      onPassDeal: () => this.handlePassDeal(),
      onSendOffer: (amountCr) => this.handleSendOffer(amountCr),
      onRivalChoice: (choice) => this.handleRivalChoice(choice),
      onRequestCloseFund: () => this.handleRequestCloseFund(),
      onConfirmCloseFund: () => this.finishRun(),
      onSaveScore: (name) => this.handleSaveScore(name),
      onPlayAgain: () => this.openFundNameScreen(),
      onRevealNextCard: () => this.handleRevealNext(),
      onRevealAllCards: () => this.handleRevealAll(),
    });

    this.scene = new OfficeScene();
    this.scene.setCallbacks({
      onReady: () => {
        this.scene.setFundName(this.fundName);
        this.ui.setReadyToStart();
      },
      onFolderTap: () => {
        if (
          this.screen === 'playing' &&
          (this.phase === 'pitching' || this.phase === 'deciding')
        ) {
          this.handleOpenFolder();
        }
      },
      onPhoneTap: () => {
        if (this.screen === 'playing') {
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
      pixelArt: true,
      antialias: false,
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
          score: self.lastMetrics
            ? Math.round(self.lastMetrics.totalReturnedCr)
            : Math.round(STARTING_FUND_CR - self.remainingFundCr),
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
      startRun(name?: string) {
        self.startNewRun(name || self.fundName);
      },
      quickFinishForTest() {
        if (self.screen !== 'playing') self.startNewRun(self.fundName);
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

  private openFundNameScreen(): void {
    this.screen = 'fund_name';
    const prefill = this.fundName === DEFAULT_FUND_NAME ? '' : this.fundName;
    this.ui.showFundNameScreen(prefill);
  }

  public startNewRun(chosenFundName?: string): void {
    this.fundName = saveFundName(chosenFundName ?? this.fundName);
    this.ui.setFundName(this.fundName);
    this.scene.setFundName(this.fundName);

    this.deals = drawRunDeals();
    this.pitchIndex = 0;
    this.remainingFundCr = STARTING_FUND_CR;
    this.consecutivePasses = 0;
    this.decisions = [];
    this.consecutiveOffersWithoutRival = 0;
    this.pendingRivalOffer = null;
    this.revealedCount = 0;
    this.lastMetrics = null;
    this.screen = 'playing';

    this.ui.showGameplay();
    this.beginCurrentPitch();
  }

  private beginCurrentPitch(): void {
    const deal = this.currentDeal;
    this.phase = 'entering';
    this.pitchLineIndex = 0;
    this.maxPitchLineSeen = 0;
    this.folderOpened = false;
    this.pendingRivalOffer = null;

    this.ui.updateHud(
      this.pitchIndex,
      this.dealsBackedCount,
      this.remainingFundCr,
    );
    this.ui.setDeskEvent(null);
    this.ui.setPitchSteps(null);
    this.ui.setPhaseUI('entering', deal, this.remainingFundCr, false);

    const founderNames = deal.founders
      .map((f) => f.name.split(' ')[0])
      .join(' & ');
    this.ui.setSpeaker(founderNames, deal.codeName);

    this.scene.setTimeOfDay(this.pitchIndex);
    this.scene.setFolderInteractive(false);
    this.scene.setPhoneRinging(false);

    gameAudio.playDoorOpen();
    this.scene.enterFounders(deal.id, deal.countryCode, deal.founders, () => {
      this.phase = 'pitching';
      this.scene.setFolderInteractive(true);
      this.ui.setPhaseUI('pitching', deal, this.remainingFundCr, false);
      this.deliverPitchLine();
    });
  }

  private deliverPitchLine(): void {
    const deal = this.currentDeal;
    const total = deal.pitchLines.length;
    const line = deal.pitchLines[this.pitchLineIndex];
    const isLastLine = this.pitchLineIndex >= total - 1;
    if (this.pitchLineIndex > this.maxPitchLineSeen) {
      this.maxPitchLineSeen = this.pitchLineIndex;
    }
    const speakerIdx = this.pitchLineIndex % deal.founders.length;
    const speaker = deal.founders[speakerIdx];
    this.ui.setSpeaker(`${speaker.name} (${speaker.role})`, deal.codeName);
    this.ui.setPitchSteps(this.pitchLineIndex, this.maxPitchLineSeen);

    this.scene.setTalking(true, speakerIdx);
    this.ui.typeSpeech(
      line,
      isLastLine
        ? 'Tap 1–3 above to re-read'
        : `Tap for next (${this.pitchLineIndex + 1}/${total}) ▼`,
      () => {
        this.scene.setTalking(false);
        if (isLastLine && this.phase === 'pitching') {
          this.enterDecidingPhase();
        }
      },
    );
  }

  private handleSelectPitchBubble(index: number): void {
    if (this.screen !== 'playing') return;
    if (this.phase !== 'pitching' && this.phase !== 'deciding') return;
    const deal = this.currentDeal;
    if (index < 0 || index >= deal.pitchLines.length || index > this.maxPitchLineSeen) {
      return;
    }
    this.pitchLineIndex = index;
    const speaker = deal.founders[index % deal.founders.length];
    this.ui.setSpeaker(`${speaker.name} (${speaker.role})`, deal.codeName);
    this.ui.setPitchSteps(index, this.maxPitchLineSeen);
    const total = deal.pitchLines.length;
    const hint =
      this.phase === 'deciding'
        ? `Bubble ${index + 1}/${total} • Tap 1–3 to switch`
        : index < total - 1
          ? `Tap for next (${index + 1}/${total}) ▼`
          : 'Tap 1–3 above to re-read';
    this.scene.setTalking(false);
    this.ui.showSpeechImmediate(deal.pitchLines[index], hint);
  }

  private handleAdvanceSpeech(): void {
    if (this.screen !== 'playing') return;

    if (this.phase === 'pitching') {
      if (this.pitchLineIndex < this.currentDeal.pitchLines.length - 1) {
        this.pitchLineIndex++;
        this.deliverPitchLine();
      } else {
        this.enterDecidingPhase();
      }
    } else if (this.phase === 'deciding') {
      const nextIdx = (this.pitchLineIndex + 1) % this.currentDeal.pitchLines.length;
      this.handleSelectPitchBubble(nextIdx);
    }
  }

  private enterDecidingPhase(): void {
    const deal = this.currentDeal;
    this.phase = 'deciding';
    this.scene.setFolderInteractive(true);
    this.ui.setPhaseUI(
      'deciding',
      deal,
      this.remainingFundCr,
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
  }

  private handleOpenFolder(): void {
    if (this.screen !== 'playing') return;
    const deal = this.currentDeal;
    this.folderOpened = true;
    gameAudio.playFolderRustle();
    this.ui.openDossierModal(deal);
  }

  private handleRequestCloseFund(): void {
    if (this.screen !== 'playing') return;
    this.ui.openCloseFundModal(this.dealsBackedCount, this.remainingFundCr);
  }

  private handlePassDeal(): void {
    if (this.screen !== 'playing' || this.phase !== 'deciding') return;
    const canAfford = this.remainingFundCr >= this.currentDeal.minChequeCr;
    if (this.isForcedDeploymentActive() && canAfford) {
      return;
    }
    this.finalizeDealDecision(0, this.currentDeal.preMoneyCr, 'none');
  }

  private handleSendOffer(amountCr: number): void {
    if (this.screen !== 'playing' || this.phase !== 'deciding') return;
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
      this.ui.setPhaseUI('rival_offer', deal, this.remainingFundCr, false);
      this.ui.openRivalOfferModal(deal, rival, this.remainingFundCr);
      return;
    }

    this.consecutiveOffersWithoutRival++;
    this.finalizeDealDecision(amountCr, deal.preMoneyCr, 'none');
  }

  private handleRivalChoice(
    choice: 'match' | 'topup' | 'walk' | 'founder_picked',
  ): void {
    if (this.screen !== 'playing' || this.phase !== 'rival_offer' || !this.pendingRivalOffer) {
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

    // Walk away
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
    this.ui.setPitchSteps(null);
    this.ui.setPhaseUI('reacting', deal, this.remainingFundCr, false);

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
    });

    this.ui.updateHud(
      this.pitchIndex,
      this.dealsBackedCount,
      this.remainingFundCr,
    );

    const lead = deal.founders[0];
    this.ui.setSpeaker(`${lead.name} (${lead.role})`, deal.codeName);

    if (cleanInvested > 0) {
      gameAudio.playCashRegister();
      const note =
        rivalOutcome === 'founder_picked_you'
          ? `"Sticking with you! ₹${cleanInvested} Cr signed (${stakePct.toFixed(1)}%)."`
          : `"Deal signed! ₹${cleanInvested} Cr for ${stakePct.toFixed(1)}% stake."`;
      this.ui.typeSpeech(note, 'Deal signed!');
      this.scene.playInvestReaction(() => this.advanceToNextPitch());
    } else {
      gameAudio.playPassWalkout();
      const note =
        rivalOutcome === 'walked_away'
          ? `"Price too steep — we'll take the rival offer."`
          : `"Thanks for your time. We'll prove the sceptics wrong."`;
      this.ui.typeSpeech(note, 'Passed');
      this.scene.playPassReaction(() => this.advanceToNextPitch());
    }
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
    this.lastMetrics = computePortfolioMetrics(
      this.decisions,
      this.remainingFundCr,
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
    });
    return this.leaderboard;
  }
}

const controller = new PitchRoomController();
controller.init();
