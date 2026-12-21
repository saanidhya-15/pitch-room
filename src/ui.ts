import {
  LeaderboardEntry,
  PitchDecision,
  PitchPhase,
  PortfolioMetrics,
  RivalOffer,
  StartupDeal,
} from './types';
import { gameAudio } from './audio';
import { calculateStakePct, round1, STARTING_FUND_CR } from './finance';
import { sharePortfolioCard } from './share';
import { getFounderPortraitDataUrl } from './founderSprites';
import { DEFAULT_FUND_NAME } from './storage';

export interface UIHandlers {
  onClickStartFromTitle: () => void;
  onConfirmFundName: (fundName: string) => void;
  onBackToTitle: () => void;
  onOpenHomeLeaderboard: () => void;
  onAdvanceSpeech: () => void;
  onSelectPitchBubble: (index: number) => void;
  onOpenFolder: () => void;
  onPassDeal: () => void;
  onSendOffer: (amountCr: number) => void;
  onRivalChoice: (choice: 'match' | 'topup' | 'walk' | 'founder_picked') => void;
  onRequestCloseFund: () => void;
  onConfirmCloseFund: () => void;
  onSaveScore: (name: string) => Promise<LeaderboardEntry[]>;
  onPlayAgain: () => void;
  onRevealNextCard: () => void;
  onRevealAllCards: () => void;
}

export class PitchRoomUI {
  private handlers: UIHandlers;

  // DOM elements
  private titleOverlay = document.getElementById('title-overlay')!;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnHomeLeaderboard = document.getElementById('btn-home-leaderboard') as HTMLButtonElement;

  private fundNameOverlay = document.getElementById('fund-name-overlay')!;
  private fundNameInput = document.getElementById('fund-name-input') as HTMLInputElement;
  private btnConfirmFundName = document.getElementById('btn-confirm-fund-name') as HTMLButtonElement;
  private btnBackToTitle = document.getElementById('btn-back-to-title') as HTMLButtonElement;

  private leaderboardModal = document.getElementById('leaderboard-modal')!;
  private homeLbList = document.getElementById('home-lb-list')!;
  private btnCloseLeaderboard = document.getElementById('btn-close-leaderboard') as HTMLButtonElement;

  private topHud = document.getElementById('top-hud')!;
  private hudFundName = document.getElementById('hud-fund-name')!;
  private hudPitchLabel = document.getElementById('hud-pitch-label')!;
  private hudDealsLabel = document.getElementById('hud-deals-label')!;
  private hudFundLabel = document.getElementById('hud-fund-label')!;
  private btnCloseFund = document.getElementById('btn-close-fund') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private deskEventBanner = document.getElementById('desk-event-banner')!;
  private deskEventText = document.getElementById('desk-event-text')!;
  private btnDeskEvent = document.getElementById('btn-desk-event') as HTMLButtonElement;

  private bottomDeck = document.getElementById('bottom-deck')!;
  private dealChips = document.getElementById('deal-chips')!;
  private speechBubble = document.getElementById('speech-bubble')!;
  private pitchSteps = document.getElementById('pitch-steps')!;
  private pitchStepBtns: HTMLButtonElement[] = [];
  private speakerName = document.getElementById('speaker-name')!;
  private dealCodename = document.getElementById('deal-codename')!;
  private speechText = document.getElementById('speech-text')!;
  private speechHint = document.getElementById('speech-hint')!;

  private decisionPanel = document.getElementById('decision-panel')!;
  private forcedDeployBanner = document.getElementById('forced-deploy-banner')!;
  private chequeRangeLabel = document.getElementById('cheque-range-label')!;
  private liveStakeLabel = document.getElementById('live-stake-label')!;
  private chequeSlider = document.getElementById('cheque-slider') as HTMLInputElement;
  private chequeNumber = document.getElementById('cheque-number') as HTMLInputElement;
  private btnOpenFolder = document.getElementById('btn-open-folder') as HTMLButtonElement;
  private btnPass = document.getElementById('btn-pass') as HTMLButtonElement;
  private btnSendOffer = document.getElementById('btn-send-offer') as HTMLButtonElement;

  private dossierModal = document.getElementById('dossier-modal')!;
  private dossierTabs = document.getElementById('dossier-tabs')!;
  private dossierHeading = document.getElementById('dossier-heading')!;
  private dossierBody = document.getElementById('dossier-body')!;
  private btnCloseDossier = document.getElementById('btn-close-dossier') as HTMLButtonElement;

  private intelModal = document.getElementById('intel-modal')!;
  private intelHeading = document.getElementById('intel-heading')!;
  private intelBody = document.getElementById('intel-body')!;
  private btnCloseIntel = document.getElementById('btn-close-intel') as HTMLButtonElement;

  private rivalModal = document.getElementById('rival-modal')!;
  private rivalHeading = document.getElementById('rival-heading')!;
  private rivalBody = document.getElementById('rival-body')!;

  private closeFundModal = document.getElementById('close-fund-modal')!;
  private closeFundSummary = document.getElementById('close-fund-summary')!;
  private btnCancelCloseFund = document.getElementById('btn-cancel-close-fund') as HTMLButtonElement;
  private btnConfirmCloseFund = document.getElementById('btn-confirm-close-fund') as HTMLButtonElement;

  private endOverlay = document.getElementById('end-overlay')!;

  // Typewriter & Deal UI state
  private fullText = '';
  private shownChars = 0;
  private typeTimer: number | null = null;
  private onTypingFinished?: () => void;
  private activeDeskEvent: { title: string; body: string } | null = null;
  private scoreSavedThisRun = false;
  private activeDeal: StartupDeal | null = null;
  private currentRemainingFundCr = STARTING_FUND_CR;
  private currentChequeCr = 10;
  private currentFundName = DEFAULT_FUND_NAME;

  constructor(handlers: UIHandlers) {
    this.handlers = handlers;
    this.pitchStepBtns = Array.from(
      this.pitchSteps.querySelectorAll<HTMLButtonElement>('.pitch-step-btn'),
    );
    this.bindEvents();
    this.refreshMuteButton();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      gameAudio.unlockAndStart();
      gameAudio.playClick();
      this.handlers.onClickStartFromTitle();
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

    this.btnConfirmFundName.addEventListener('click', () => {
      gameAudio.unlockAndStart();
      gameAudio.playClick();
      const raw = this.fundNameInput.value.trim().slice(0, 24);
      this.handlers.onConfirmFundName(raw || DEFAULT_FUND_NAME);
    });

    this.fundNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.btnConfirmFundName.click();
      }
    });

    this.btnBackToTitle.addEventListener('click', () => {
      gameAudio.playClick();
      this.handlers.onBackToTitle();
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
    });

    this.btnConfirmCloseFund.addEventListener('click', () => {
      gameAudio.playClick();
      this.closeFundModal.classList.add('hidden');
      this.handlers.onConfirmCloseFund();
    });

    this.pitchStepBtns.forEach((btn, idx) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (btn.disabled) return;
        gameAudio.playClick();
        this.handlers.onSelectPitchBubble(idx);
      });
    });

    this.speechBubble.addEventListener('click', () => {
      if (this.isTyping()) {
        this.finishTypingImmediately();
      } else {
        gameAudio.playClick();
        this.handlers.onAdvanceSpeech();
      }
    });

    this.btnOpenFolder.addEventListener('click', () => {
      this.handlers.onOpenFolder();
    });

    this.btnPass.addEventListener('click', () => {
      if (this.btnPass.disabled) return;
      this.handlers.onPassDeal();
    });

    this.btnSendOffer.addEventListener('click', () => {
      if (!this.activeDeal) return;
      const amt = this.getClampedCheque();
      if (amt < this.activeDeal.minChequeCr || amt > this.currentRemainingFundCr) {
        return;
      }
      this.handlers.onSendOffer(amt);
    });

    this.chequeSlider.addEventListener('input', () => {
      const val = parseFloat(this.chequeSlider.value);
      if (Number.isFinite(val)) {
        this.currentChequeCr = round1(val);
        this.chequeNumber.value = String(this.currentChequeCr);
        this.updateLiveStake();
      }
    });

    this.chequeNumber.addEventListener('input', () => {
      const val = parseFloat(this.chequeNumber.value);
      if (Number.isFinite(val)) {
        const clamped = this.clampCheque(val);
        this.currentChequeCr = clamped;
        this.chequeSlider.value = String(clamped);
        this.updateLiveStake();
      }
    });

    this.chequeNumber.addEventListener('blur', () => {
      const val = parseFloat(this.chequeNumber.value);
      const clamped = this.clampCheque(Number.isFinite(val) ? val : this.currentChequeCr);
      this.currentChequeCr = clamped;
      this.chequeNumber.value = String(clamped);
      this.chequeSlider.value = String(clamped);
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
  }

  private clampCheque(raw: number): number {
    if (!this.activeDeal) return round1(raw);
    const min = this.activeDeal.minChequeCr;
    const max = Math.max(min, this.currentRemainingFundCr);
    return round1(Math.max(min, Math.min(max, raw)));
  }

  private getClampedCheque(): number {
    const val = parseFloat(this.chequeNumber.value);
    return this.clampCheque(Number.isFinite(val) ? val : this.currentChequeCr);
  }

  private updateLiveStake(): void {
    if (!this.activeDeal) return;
    const canAfford = this.currentRemainingFundCr >= this.activeDeal.minChequeCr;
    if (!canAfford) {
      this.liveStakeLabel.textContent = 'Min > Fund';
      this.btnSendOffer.disabled = true;
      this.btnSendOffer.textContent = 'PASS ONLY';
      return;
    }
    const stake = calculateStakePct(this.currentChequeCr, this.activeDeal.preMoneyCr);
    this.liveStakeLabel.textContent = `Stake: ${stake.toFixed(1)}%`;
    this.btnSendOffer.disabled = false;
    this.btnSendOffer.textContent = `OFFER ₹${this.currentChequeCr} Cr`;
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
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.fundNameOverlay.classList.add('hidden');
    this.leaderboardModal.classList.add('hidden');
    this.topHud.classList.add('hidden');
    this.bottomDeck.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.dossierModal.classList.add('hidden');
    this.intelModal.classList.add('hidden');
    this.rivalModal.classList.add('hidden');
    this.closeFundModal.classList.add('hidden');
  }

  public showFundNameScreen(prefill = ''): void {
    this.titleOverlay.classList.add('hidden');
    this.leaderboardModal.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.topHud.classList.add('hidden');
    this.bottomDeck.classList.add('hidden');
    this.fundNameInput.value = prefill;
    this.fundNameOverlay.classList.remove('hidden');
    window.setTimeout(() => this.fundNameInput.focus(), 40);
  }

  public openHomeLeaderboardModal(leaderboard: LeaderboardEntry[]): void {
    this.homeLbList.innerHTML = leaderboard
      .map(
        (e, i) => `
          <div class="lb-row">
            <span>#${i + 1} <b>${this.escapeHtml(e.name)}</b></span>
            <span><b>${e.irrPct.toFixed(1)}%</b> • ${e.moic.toFixed(2)}x</span>
          </div>
        `,
      )
      .join('');
    this.leaderboardModal.classList.remove('hidden');
  }

  public showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.fundNameOverlay.classList.add('hidden');
    this.leaderboardModal.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
    this.rivalModal.classList.add('hidden');
    this.closeFundModal.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.bottomDeck.classList.remove('hidden');
    this.scoreSavedThisRun = false;
  }

  public updateHud(
    pitchIndex: number,
    dealsBacked: number,
    remainingFundCr: number,
  ): void {
    this.currentRemainingFundCr = round1(remainingFundCr);
    this.hudPitchLabel.textContent = `Pitch #${pitchIndex + 1}`;
    this.hudDealsLabel.textContent = `${dealsBacked} Backed`;
    this.hudFundLabel.textContent = `₹${this.currentRemainingFundCr} Cr`;
  }

  public renderDealChips(deal: StartupDeal): void {
    this.dealChips.innerHTML = `
      <span class="fact-chip">${deal.sectorIcon} ${deal.sector}</span>
      <span class="fact-chip">${deal.countryFlag} ${deal.countryCode}</span>
      <span class="fact-chip">📅 ${deal.yearRange}</span>
      <span class="fact-chip fact-chip-teal">📈 ${deal.traction}</span>
      <span class="fact-chip">💰 Rnd ₹${deal.roundSizeCr} Cr</span>
      <span class="fact-chip fact-chip-gold">🏷️ Pre ₹${deal.preMoneyCr} Cr</span>
      <span class="fact-chip">✍️ Min ₹${deal.minChequeCr} Cr</span>
    `;
    this.dealChips.classList.remove('hidden');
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

  public openCloseFundModal(dealsBacked: number, remainingFundCr: number): void {
    this.closeFundSummary.innerHTML = `
      <b>${this.escapeHtml(this.currentFundName)}</b><br>
      <b>${dealsBacked}</b> deals backed • <b>₹${round1(remainingFundCr)} Cr</b> unspent.<br>
      Unspent cash returns at <b>1x</b> and drags down IRR.
    `;
    this.closeFundModal.classList.remove('hidden');
  }

  public setSpeaker(name: string, codeName: string): void {
    this.speakerName.textContent = name;
    this.dealCodename.textContent = codeName;
  }

  public setPitchSteps(activeIndex: number | null, maxUnlockedIndex = 0): void {
    if (activeIndex === null) {
      this.pitchSteps.classList.add('hidden');
      return;
    }
    this.pitchSteps.classList.remove('hidden');
    this.pitchStepBtns.forEach((btn, idx) => {
      const unlocked = idx <= maxUnlockedIndex;
      btn.disabled = !unlocked;
      btn.classList.toggle('active', idx === activeIndex);
      btn.classList.toggle('seen', unlocked);
    });
  }

  public showSpeechImmediate(text: string, hintText: string): void {
    if (this.typeTimer !== null) {
      window.clearInterval(this.typeTimer);
      this.typeTimer = null;
    }
    this.fullText = text;
    this.shownChars = text.length;
    this.onTypingFinished = undefined;
    this.speechText.textContent = text;
    this.speechHint.textContent = hintText;
  }

  public isTyping(): boolean {
    return this.typeTimer !== null;
  }

  public finishTypingImmediately(): void {
    if (this.typeTimer !== null) {
      window.clearInterval(this.typeTimer);
      this.typeTimer = null;
    }
    this.shownChars = this.fullText.length;
    this.speechText.textContent = this.fullText;
    const cb = this.onTypingFinished;
    this.onTypingFinished = undefined;
    cb?.();
  }

  public typeSpeech(text: string, hintText: string, onComplete?: () => void): void {
    if (this.typeTimer !== null) {
      window.clearInterval(this.typeTimer);
      this.typeTimer = null;
    }
    this.fullText = text;
    this.shownChars = 0;
    this.speechText.textContent = '';
    this.speechHint.textContent = 'Tap to skip ▸';
    this.onTypingFinished = () => {
      this.speechHint.textContent = hintText;
      onComplete?.();
    };

    this.typeTimer = window.setInterval(() => {
      this.shownChars += 2;
      if (this.shownChars >= this.fullText.length) {
        this.shownChars = this.fullText.length;
        this.speechText.textContent = this.fullText;
        if (this.typeTimer !== null) {
          window.clearInterval(this.typeTimer);
          this.typeTimer = null;
        }
        const cb = this.onTypingFinished;
        this.onTypingFinished = undefined;
        cb?.();
      } else {
        this.speechText.textContent = this.fullText.slice(0, this.shownChars);
        gameAudio.playTypewriter();
      }
    }, 22);
  }

  public setPhaseUI(
    phase: PitchPhase,
    deal: StartupDeal,
    remainingFundCr: number,
    forcedDeployment = false,
  ): void {
    this.activeDeal = deal;
    this.currentRemainingFundCr = round1(remainingFundCr);

    if (phase === 'entering' || phase === 'pitching' || phase === 'reacting' || phase === 'rival_offer') {
      this.decisionPanel.classList.add('hidden');
      if (phase === 'entering') {
        this.dealChips.classList.add('hidden');
      } else {
        this.renderDealChips(deal);
      }
      return;
    }

    if (phase === 'deciding') {
      this.renderDealChips(deal);
      this.configureChequeControls(deal, this.currentRemainingFundCr, forcedDeployment);
      this.decisionPanel.classList.remove('hidden');
    }
  }

  private configureChequeControls(
    deal: StartupDeal,
    remainingFundCr: number,
    forcedDeployment: boolean,
  ): void {
    const canAfford = remainingFundCr >= deal.minChequeCr;
    const min = deal.minChequeCr;
    const max = Math.max(min, remainingFundCr);
    const defaultAmt = canAfford
      ? round1(Math.min(max, Math.max(min, Math.min(deal.roundSizeCr, 25))))
      : min;

    this.currentChequeCr = defaultAmt;
    this.chequeSlider.min = String(min);
    this.chequeSlider.max = String(max);
    this.chequeSlider.step = max - min <= 15 ? '0.5' : '1';
    this.chequeSlider.value = String(defaultAmt);
    this.chequeSlider.disabled = !canAfford;

    this.chequeNumber.min = String(min);
    this.chequeNumber.max = String(max);
    this.chequeNumber.value = String(defaultAmt);
    this.chequeNumber.disabled = !canAfford;

    const mustInvest = forcedDeployment && canAfford;
    this.btnPass.disabled = mustInvest;
    this.forcedDeployBanner.classList.toggle('hidden', !mustInvest);

    this.chequeRangeLabel.textContent = canAfford
      ? `Min ₹${min} Cr • Max ₹${max} Cr`
      : `Need ₹${min} Cr (Fund ₹${remainingFundCr} Cr)`;
    this.updateLiveStake();
  }

  public openDossierModal(deal: StartupDeal): void {
    this.dossierHeading.textContent = `FOUNDER PROFILES • ${deal.codeName.toUpperCase()}`;
    this.dossierTabs.innerHTML = '';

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
    remainingFundCr: number,
  ): void {
    if (offer.founderPickedYou) {
      this.rivalHeading.textContent = '🤝 FOUNDER PICKED YOU!';
      this.rivalBody.innerHTML = `
        <div class="rival-stats-grid">
          <div>
            <div>RIVAL OFFER</div>
            <div class="money-val">₹${offer.rivalPreMoneyCr} Cr Pre</div>
          </div>
          <div>
            <div>YOUR TERMS</div>
            <div class="money-val" style="color:#1e6b3f;">₹${offer.originalPreMoneyCr} Cr Pre</div>
          </div>
        </div>
        <div style="font-size:12px;text-align:center;font-weight:700;color:#1e6b3f;">
          ${offer.rivalName} bid ${offer.multiplier}x higher — founder honoured your first offer!
        </div>
        <button id="btn-rival-picked" class="px-btn px-btn-green rival-choice-btn" type="button">
          <span>SIGN AT ORIGINAL TERMS</span>
          <span class="rival-choice-sub">₹${offer.originalAmountCr} Cr • ${offer.originalStakePct.toFixed(1)}% Stake</span>
        </button>
      `;
      this.rivalModal.classList.remove('hidden');
      document.getElementById('btn-rival-picked')?.addEventListener('click', () => {
        this.rivalModal.classList.add('hidden');
        this.handlers.onRivalChoice('founder_picked');
      });
      return;
    }

    const canTopUp = offer.topUpAmountCr <= remainingFundCr;
    this.rivalHeading.textContent = `📱 RIVAL BID ON ${deal.codeName.toUpperCase()}`;
    this.rivalBody.innerHTML = `
      <div style="font-size:11px;text-align:center;font-weight:700;color:#a12b29;">
        ${offer.rivalName} offered ${offer.multiplier}x higher valuation!
      </div>
      <div class="rival-stats-grid">
        <div>
          <div>YOUR OFFER</div>
          <div class="money-val">₹${offer.originalPreMoneyCr} Cr Pre</div>
          <div style="font-size:10px;">${offer.originalStakePct.toFixed(1)}% Stake</div>
        </div>
        <div>
          <div>RIVAL OFFER</div>
          <div class="money-val" style="color:#b52c2a;">₹${offer.rivalPreMoneyCr} Cr Pre</div>
          <div style="font-size:10px;">${offer.multiplier}x Higher</div>
        </div>
      </div>

      <button id="btn-rival-match" class="px-btn px-btn-teal rival-choice-btn" type="button">
        <span>MATCH VALUATION</span>
        <span class="rival-choice-sub">₹${offer.originalAmountCr} Cr (+₹0 Cr) • New Stake: ${offer.matchStakePct.toFixed(1)}%</span>
      </button>

      <button id="btn-rival-topup" class="px-btn px-btn-gold rival-choice-btn" type="button" ${canTopUp ? '' : 'disabled'}>
        <span>TOP UP TO KEEP STAKE</span>
        <span class="rival-choice-sub">
          ${
            canTopUp
              ? `₹${offer.topUpAmountCr} Cr (+₹${offer.topUpExtraCr} Cr) • Keep ${offer.originalStakePct.toFixed(1)}% Stake`
              : `Need +₹${offer.topUpExtraCr} Cr (Only ₹${round1(remainingFundCr - offer.originalAmountCr)} Cr left)`
          }
        </span>
      </button>

      <button id="btn-rival-walk" class="px-btn px-btn-red rival-choice-btn" type="button">
        <span>WALK AWAY</span>
        <span class="rival-choice-sub">₹0 Cr invested • 0.0% Stake</span>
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

  public renderNewspaperReveal(
    decisions: PitchDecision[],
    revealedCount: number,
    metrics: PortfolioMetrics,
    leaderboard: LeaderboardEntry[],
    fundName: string,
  ): void {
    this.topHud.classList.add('hidden');
    this.bottomDeck.classList.add('hidden');
    this.dossierModal.classList.add('hidden');
    this.intelModal.classList.add('hidden');
    this.rivalModal.classList.add('hidden');
    this.closeFundModal.classList.add('hidden');
    this.endOverlay.classList.remove('hidden');

    const safeFund = this.escapeHtml(fundName.toUpperCase());
    const isRevealing = revealedCount < decisions.length;

    if (isRevealing) {
      const current = decisions[revealedCount];
      const { deal, investedCr, returnedCr, effectiveMultiple } = current;

      let stampText = 'PASSED';
      let stampClass = 'stamp-pass';
      if (investedCr > 0) {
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

      this.endOverlay.innerHTML = `
        <div class="px-box reveal-card">
          <div class="newspaper-masthead">
            <div class="newspaper-title">THE VENTURE CHRONICLE</div>
            <div class="newspaper-sub">${safeFund} • ${deal.countryFlag} ${deal.year}</div>
          </div>
          <div class="reveal-top-row">
            <div class="reveal-meta">${deal.codeName} → <b>${deal.realName}</b></div>
            <div class="reveal-stamp ${stampClass}">${stampText}</div>
          </div>
          <div class="reveal-headline">${deal.headline}</div>
          <div class="reveal-tag">${deal.sectorIcon} ${deal.outcomeTag}</div>
          <div class="reveal-money">
            <div>
              <div>CASH IN</div>
              <div class="money-val">₹${investedCr} Cr</div>
            </div>
            <div>
              <div>EXIT (${deal.yearsToExit}Y)</div>
              <div class="money-val">${investedCr > 0 ? effectiveMultiple : deal.exitMultiple}x</div>
            </div>
            <div>
              <div>CASH OUT</div>
              <div class="money-val">₹${returnedCr.toFixed(1)} Cr</div>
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

    // Final Portfolio Summary + Investor Archetype Badge + Share
    const arch = metrics.archetype;
    const bestLabel = metrics.bestCall
      ? `${metrics.bestCall.deal.realName} (${metrics.bestCall.effectiveMultiple}x)`
      : 'None';
    const worstLabel = metrics.worstCall
      ? `${metrics.worstCall.deal.realName} (${metrics.worstCall.effectiveMultiple}x)`
      : 'None';
    const missedLabel = metrics.oneThatGotAway
      ? `${metrics.oneThatGotAway.deal.realName} (${metrics.oneThatGotAway.deal.exitMultiple}x)`
      : 'None!';

    const dealRowsHtml = decisions
      .map((d) => {
        const status =
          d.investedCr === 0
            ? `Pass (${d.deal.exitMultiple}x)`
            : `₹${d.investedCr} → ₹${d.returnedCr.toFixed(1)} Cr (${d.effectiveMultiple}x)`;
        return `<div class="lb-row"><span>${d.deal.countryFlag} <b>${d.deal.realName}</b></span><span>${status}</span></div>`;
      })
      .join('');

    const lbRowsHtml = leaderboard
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

    this.endOverlay.innerHTML = `
      <div class="px-box" style="padding:10px;display:flex;flex-direction:column;gap:8px;">
        <div class="newspaper-masthead">
          <div class="newspaper-title">${safeFund}</div>
          <div class="newspaper-sub">FINAL FUND REPORT • INR ${STARTING_FUND_CR} Cr FUND</div>
        </div>
        <div class="archetype-badge" style="border-color:${arch.colour};">
          <div class="archetype-icon-box" style="background:${arch.colour};">${arch.icon}</div>
          <div style="min-width:0;">
            <div style="font-size:9px;color:#d6c3a5;">INVESTOR ARCHETYPE • ${arch.resultLabel.toUpperCase()}</div>
            <div class="archetype-title">${arch.title.toUpperCase()}</div>
            <div class="archetype-desc">${arch.description}</div>
          </div>
        </div>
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
            <div class="metric-val">₹${metrics.totalInvestedCr} / ₹${metrics.remainingFundCr} Cr</div>
          </div>
          <div class="metric-tile">
            <div>TOTAL RETURNED</div>
            <div class="metric-val">₹${metrics.totalReturnedCr.toFixed(1)} Cr</div>
          </div>
          <div class="metric-tile">
            <div>HIT RATE</div>
            <div class="metric-val">${metrics.hitRatePct}% (${metrics.profitableDealsCount}/${metrics.dealsInvestedCount})</div>
          </div>
          <div class="metric-tile">
            <div>BEST CALL</div>
            <div class="metric-val" style="font-size:11px;">${bestLabel}</div>
          </div>
          <div class="metric-tile">
            <div>WORST CALL</div>
            <div class="metric-val" style="font-size:11px;">${worstLabel}</div>
          </div>
          <div class="metric-tile">
            <div>ONE THAT GOT AWAY</div>
            <div class="metric-val" style="font-size:11px;">${missedLabel}</div>
          </div>
        </div>

        <div style="display:flex;gap:6px;">
          <button id="btn-share-card" class="px-btn px-btn-teal" style="flex:1;" type="button">📤 SHARE BADGE PNG</button>
          <button id="btn-play-again" class="px-btn px-btn-gold" style="flex:1;" type="button">🔄 PLAY AGAIN</button>
        </div>
        <div id="share-status" style="font-size:10px;text-align:center;color:#1e6b3f;font-weight:700;" class="hidden"></div>

        <div style="border-top:2px dashed #9d8b70;padding-top:6px;">
          <div style="font-size:11px;font-weight:700;margin-bottom:4px;">LEADERBOARD (BY IRR)</div>
          <div id="lb-list">${lbRowsHtml}</div>
          ${
            this.scoreSavedThisRun
              ? `<div style="font-size:10px;color:#1e6b3f;font-weight:700;margin-top:4px;">${safeFund} saved to leaderboard!</div>`
              : `<button id="btn-save-lb" class="px-btn px-btn-teal" style="width:100%;margin-top:6px;" type="button">SAVE ${safeFund} TO LEADERBOARD</button>`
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

    document.getElementById('btn-save-lb')?.addEventListener('click', async () => {
      gameAudio.playClick();
      const updated = await this.handlers.onSaveScore(fundName);
      this.scoreSavedThisRun = true;
      this.renderNewspaperReveal(decisions, decisions.length, metrics, updated, fundName);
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
