import Phaser from 'phaser';
import { FounderProfile } from '../types';
import {
  ALL_FOUNDER_FRAMES,
  buildFounderAppearance,
  FounderAnimFrame,
  MouthFrame,
  renderFounderCanvas,
  resolveTalkingFrame,
} from '../founderSprites';

export interface OfficeSceneCallbacks {
  onReady: () => void;
  onFolderTap: () => void;
  onPhoneTap: () => void;
}

interface TimeOfDayTheme {
  label: string;
  windowColor: number;
  windowAlpha: number;
  ambientColor: number;
  ambientAlpha: number;
  sunY: number;
  sunColor: number;
  isNight: boolean;
}

interface ActiveFounderRig {
  sprite: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  appearanceId: string;
  currentFrame: FounderAnimFrame;
  nextBlinkAt: number;
  blinkStartAt: number;
  blinkEndAt: number;
  nextShiftAt: number;
  shiftX: number;
  nextTalkPoseAt: number;
  talkPose: 'talk' | 'nod' | 'gesture';
}

const TIME_THEMES: TimeOfDayTheme[] = [
  { label: 'Morning', windowColor: 0x9bd6ff, windowAlpha: 0.14, ambientColor: 0xfff5d6, ambientAlpha: 0.05, sunY: 215, sunColor: 0xfff3a8, isNight: false },
  { label: 'Late Morning', windowColor: 0x7fc8ff, windowAlpha: 0.1, ambientColor: 0xffffff, ambientAlpha: 0.02, sunY: 190, sunColor: 0xfff9c4, isNight: false },
  { label: 'Midday', windowColor: 0x62b6ff, windowAlpha: 0.08, ambientColor: 0xfffbe8, ambientAlpha: 0.0, sunY: 175, sunColor: 0xffffff, isNight: false },
  { label: 'Early Afternoon', windowColor: 0x78c0ff, windowAlpha: 0.1, ambientColor: 0xffe4b5, ambientAlpha: 0.04, sunY: 195, sunColor: 0xffe89e, isNight: false },
  { label: 'Afternoon', windowColor: 0xffb347, windowAlpha: 0.32, ambientColor: 0xff9f43, ambientAlpha: 0.1, sunY: 245, sunColor: 0xffc048, isNight: false },
  { label: 'Golden Hour', windowColor: 0xff7b39, windowAlpha: 0.48, ambientColor: 0xff793f, ambientAlpha: 0.16, sunY: 290, sunColor: 0xff7f50, isNight: false },
  { label: 'Sunset', windowColor: 0xb33951, windowAlpha: 0.58, ambientColor: 0x6c2d5c, ambientAlpha: 0.22, sunY: 335, sunColor: 0xff5252, isNight: false },
  { label: 'Dusk', windowColor: 0x2c2c54, windowAlpha: 0.72, ambientColor: 0x1e2749, ambientAlpha: 0.28, sunY: 370, sunColor: 0xd1d8e0, isNight: true },
  { label: 'Evening', windowColor: 0x141836, windowAlpha: 0.84, ambientColor: 0x0f1530, ambientAlpha: 0.34, sunY: 205, sunColor: 0xf7f1e3, isNight: true },
  { label: 'Late Night', windowColor: 0x0b0e24, windowAlpha: 0.9, ambientColor: 0x0a0d22, ambientAlpha: 0.38, sunY: 195, sunColor: 0xfefae0, isNight: true },
];

export class OfficeScene extends Phaser.Scene {
  public static readonly KEY = 'OfficeScene';

  private callbacks?: OfficeSceneCallbacks;
  private founderRigs: ActiveFounderRig[] = [];
  private activeTextureKeys: string[] = [];
  private folderSprite?: Phaser.GameObjects.Image;
  private folderBadge?: Phaser.GameObjects.Text;
  private phoneSprite?: Phaser.GameObjects.Image;
  private phoneAlertDot?: Phaser.GameObjects.Arc;
  private doorOverlay?: Phaser.GameObjects.Rectangle;
  private windowTintGfx?: Phaser.GameObjects.Graphics;
  private ambientOverlay?: Phaser.GameObjects.Rectangle;
  private handshakeSprite?: Phaser.GameObjects.Image;
  private wallSignText?: Phaser.GameObjects.Text;
  private pendingFundName = 'PIXEL CAPITAL';
  private steamParticles: { rect: Phaser.GameObjects.Rectangle; baseX: number; baseY: number; phase: number }[] = [];
  private elapsedSec = 0;
  private phoneRinging = false;
  private folderEnabled = false;
  private isSpeaking = false;
  private activeSpeakerIdx = 0;
  private activeMouthFrame: MouthFrame = 'closed';

  constructor() {
    super({ key: OfficeScene.KEY });
  }

  public setCallbacks(cb: OfficeSceneCallbacks): void {
    this.callbacks = cb;
  }

  public preload(): void {
    this.load.image('bg_office', 'assets/bg_office.png');
    this.load.image('prop_folder', 'assets/sprites/prop_folder.png');
    this.load.image('prop_handshake', 'assets/sprites/prop_handshake.png');
    this.load.image('prop_laptop', 'assets/sprites/prop_laptop.png');
    this.load.image('prop_mug', 'assets/sprites/prop_mug.png');
    this.load.image('prop_papers', 'assets/sprites/prop_papers.png');
    this.load.image('prop_phone', 'assets/sprites/prop_phone.png');
  }

  public create(): void {
    this.elapsedSec = 0;
    this.founderRigs = [];
    this.activeTextureKeys = [];
    this.steamParticles = [];
    this.phoneRinging = false;
    this.folderEnabled = false;
    this.isSpeaking = false;
    this.activeSpeakerIdx = 0;
    this.activeMouthFrame = 'closed';

    const W = 540;
    const H = 960;
    this.cameras.main.setRoundPixels(true);

    // 1. Background office room
    const bg = this.add.image(W / 2, H / 2, 'bg_office');
    const bgScale = Math.max(W / bg.width, H / bg.height);
    bg.setScale(bgScale).setDepth(0);

    // 1b. Cover old wall frame with matching wood paneling and mount 16-bit Brass & Walnut Wall Sign
    const signX = 274;
    const signY = 250;
    const signW = 196;
    const signH = 56;
    const signGfx = this.add.graphics().setDepth(3);
    // Wood panel patch covering the original square frame on bg_office.png
    signGfx.fillStyle(0x8c5a37, 1);
    signGfx.fillRect(230, 194, 90, 122);
    signGfx.fillStyle(0x75492b, 1);
    for (let wx = 238; wx <= 314; wx += 18) {
      signGfx.fillRect(wx, 194, 2, 122);
    }
    // Drop shadow on wood paneling
    signGfx.fillStyle(0x140c0a, 0.5);
    signGfx.fillRect(signX - signW / 2 + 4, signY - signH / 2 + 4, signW, signH);
    // Dark walnut plaque body
    signGfx.fillStyle(0x281915, 1);
    signGfx.fillRect(signX - signW / 2, signY - signH / 2, signW, signH);
    // Brass outer trim
    signGfx.lineStyle(3, 0xe5a93c, 1);
    signGfx.strokeRect(signX - signW / 2 + 2, signY - signH / 2 + 2, signW - 4, signH - 4);
    // Inner brass accent line
    signGfx.lineStyle(1, 0x9c6e24, 1);
    signGfx.strokeRect(signX - signW / 2 + 6, signY - signH / 2 + 6, signW - 12, signH - 12);
    // Corner brass rivets
    signGfx.fillStyle(0xf6d57a, 1);
    signGfx.fillRect(signX - signW / 2 + 8, signY - signH / 2 + 8, 3, 3);
    signGfx.fillRect(signX + signW / 2 - 11, signY - signH / 2 + 8, 3, 3);
    signGfx.fillRect(signX - signW / 2 + 8, signY + signH / 2 - 11, 3, 3);
    signGfx.fillRect(signX + signW / 2 - 11, signY + signH / 2 - 11, 3, 3);

    this.wallSignText = this.add
      .text(signX, signY, this.pendingFundName, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe8a3',
        align: 'center',
        wordWrap: { width: signW - 22, useAdvancedWrap: true },
      })
      .setOrigin(0.5)
      .setDepth(4);
    this.applyWallSignText(this.pendingFundName);

    // 2. Dynamic window sky tint overlay
    this.windowTintGfx = this.add.graphics().setDepth(2);

    // 3. Door dark opening mask on left wall
    this.doorOverlay = this.add
      .rectangle(105, 355, 134, 294, 0x120d10, 0)
      .setDepth(3);

    // 4. Ambient room lighting overlay
    this.ambientOverlay = this.add
      .rectangle(W / 2, H / 2, W, H, 0x000000, 0)
      .setDepth(18);

    // 5. Foreground Desk Props
    const laptop = this.add.image(88, 668, 'prop_laptop').setScale(0.64).setDepth(12);
    laptop.setOrigin(0.5, 0.85);

    const papers = this.add.image(204, 686, 'prop_papers').setScale(0.46).setDepth(12);
    papers.setOrigin(0.5, 0.85);

    // Interactive Founder Profiles folder on desk
    this.folderSprite = this.add
      .image(330, 682, 'prop_folder')
      .setScale(0.46)
      .setDepth(13)
      .setInteractive({ useHandCursor: true });
    this.folderSprite.setOrigin(0.5, 0.85);
    this.folderSprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.event && pointer.event.target !== this.game.canvas) return;
      if (this.folderEnabled) {
        this.callbacks?.onFolderTap();
      }
    });

    this.folderBadge = this.add
      .text(330, 616, 'PROFILES', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fff9eb',
        backgroundColor: 'rgba(16, 11, 14, 0.88)',
        stroke: '#0b0709',
        strokeThickness: 3,
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(14)
      .setVisible(false);

    // Coffee mug + pixel steam
    const mug = this.add.image(430, 664, 'prop_mug').setScale(0.32).setDepth(13);
    mug.setOrigin(0.5, 0.85);
    for (let i = 0; i < 4; i++) {
      const rect = this.add
        .rectangle(426 + (i % 2) * 8, 608 - i * 8, 5, 5, 0xfff8e7, 0.45)
        .setDepth(14);
      this.steamParticles.push({
        rect,
        baseX: 426 + (i % 2) * 8,
        baseY: 608,
        phase: i * 1.5,
      });
    }

    // Interactive Desk Phone
    this.phoneSprite = this.add
      .image(494, 676, 'prop_phone')
      .setScale(0.38)
      .setDepth(13)
      .setInteractive({ useHandCursor: true });
    this.phoneSprite.setOrigin(0.5, 0.85);
    this.phoneSprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.event && pointer.event.target !== this.game.canvas) return;
      if (this.phoneRinging) {
        this.callbacks?.onPhoneTap();
      }
    });

    this.phoneAlertDot = this.add
      .circle(512, 622, 8, 0xff4757, 1)
      .setStrokeStyle(2, 0xfff6e0)
      .setDepth(15)
      .setVisible(false);

    // Handshake celebration sprite
    this.handshakeSprite = this.add
      .image(W / 2, 468, 'prop_handshake')
      .setScale(0.75)
      .setDepth(22)
      .setVisible(false);

    this.setTimeOfDay(0);
    this.callbacks?.onReady();
  }

  public setFundName(name: string): void {
    const clean = (name.trim() || 'Pixel Capital').toUpperCase();
    this.pendingFundName = clean;
    this.applyWallSignText(clean);
  }

  private applyWallSignText(text: string): void {
    if (!this.wallSignText) return;
    const size = text.length > 18 ? '10px' : text.length > 13 ? '12px' : '13px';
    this.wallSignText.setFontSize(size);
    this.wallSignText.setText(text);
  }

  private ensureFounderTextures(
    dealId: string,
    countryCode: string,
    founder: FounderProfile,
    idx: number,
  ): string {
    const app = buildFounderAppearance(dealId, countryCode, founder, idx);
    for (const frame of ALL_FOUNDER_FRAMES) {
      const key = `${app.id}_${frame}`;
      if (!this.textures.exists(key)) {
        const canvas = renderFounderCanvas(app, frame);
        const tex = this.textures.addCanvas(key, canvas);
        tex?.setFilter(Phaser.Textures.FilterMode.NEAREST);
        this.activeTextureKeys.push(key);
      }
    }
    return app.id;
  }

  public setTimeOfDay(pitchIndex: number): void {
    const theme = TIME_THEMES[pitchIndex % TIME_THEMES.length];
    if (!this.windowTintGfx || !this.ambientOverlay) return;

    this.windowTintGfx.clear();
    this.windowTintGfx.fillStyle(theme.windowColor, theme.windowAlpha);
    this.windowTintGfx.beginPath();
    this.windowTintGfx.moveTo(418, 178);
    this.windowTintGfx.lineTo(540, 128);
    this.windowTintGfx.lineTo(540, 442);
    this.windowTintGfx.lineTo(418, 420);
    this.windowTintGfx.closePath();
    this.windowTintGfx.fillPath();

    this.windowTintGfx.fillStyle(theme.sunColor, theme.isNight ? 0.85 : 0.72);
    this.windowTintGfx.fillRect(482, theme.sunY, 18, 18);

    if (theme.isNight) {
      this.windowTintGfx.fillStyle(0xffffff, 0.85);
      const stars = [
        [442, 206],
        [466, 184],
        [516, 166],
        [454, 248],
        [522, 232],
        [478, 268],
      ];
      for (const [sx, sy] of stars) {
        this.windowTintGfx.fillRect(sx, sy, 4, 4);
      }
    }

    this.ambientOverlay.setFillStyle(theme.ambientColor, theme.ambientAlpha);
  }

  public setFolderInteractive(enabled: boolean): void {
    this.folderEnabled = enabled;
    if (this.folderBadge) {
      this.folderBadge.setVisible(enabled);
    }
    if (this.folderSprite) {
      this.folderSprite.setScale(enabled ? 0.48 : 0.44);
    }
  }

  public setPhoneRinging(ringing: boolean): void {
    this.phoneRinging = ringing;
    if (this.phoneAlertDot) {
      this.phoneAlertDot.setVisible(ringing);
    }
    if (!ringing && this.phoneSprite) {
      this.phoneSprite.setAngle(0);
    }
  }

  /**
   * Drives live lip-sync for the active speaking founder only.
   * Non-speaking founders keep their idle blink and subtle shift animations.
   */
  public setLipSync(speakerIdx: number, mouth: MouthFrame, speaking: boolean): void {
    const wasSpeaking = this.isSpeaking;
    const prevSpeaker = this.activeSpeakerIdx;
    this.activeSpeakerIdx = Math.max(0, speakerIdx);
    this.activeMouthFrame = speaking ? mouth : 'closed';
    this.isSpeaking = speaking;

    if (speaking && (!wasSpeaking || prevSpeaker !== this.activeSpeakerIdx)) {
      const rig = this.founderRigs[this.activeSpeakerIdx % Math.max(1, this.founderRigs.length)];
      if (rig) {
        // Begin speaking with a natural head nod or hand gesture
        rig.talkPose = Math.random() < 0.5 ? 'gesture' : 'nod';
        rig.nextTalkPoseAt = this.elapsedSec + 0.55 + Math.random() * 0.45;
      }
    }
  }

  public clearFounders(): void {
    this.isSpeaking = false;
    this.activeMouthFrame = 'closed';
    for (const rig of this.founderRigs) {
      rig.sprite.destroy();
    }
    this.founderRigs = [];
    for (const key of this.activeTextureKeys) {
      if (this.textures.exists(key)) {
        this.textures.remove(key);
      }
    }
    this.activeTextureKeys = [];
  }

  public enterFounders(
    dealId: string,
    countryCode: string,
    founders: FounderProfile[],
    onDone?: () => void,
  ): void {
    this.clearFounders();
    this.handshakeSprite?.setVisible(false);

    if (this.doorOverlay) {
      this.doorOverlay.setAlpha(0.75);
      this.tweens.add({
        targets: this.doorOverlay,
        alpha: 0,
        delay: 480,
        duration: 280,
      });
    }

    const count = founders.length;
    const targetXs =
      count >= 4
        ? [112, 216, 324, 428]
        : count === 3
          ? [136, 270, 404]
          : count === 2
            ? [188, 352]
            : [270];
    // 96x144 base resolution scaled with nearest-neighbour (2x exact integer for 1-2 founders)
    const targetScale = count >= 4 ? 1.5 : count === 3 ? 1.7 : 2;
    const baseY = 598;

    founders.forEach((f, idx) => {
      const app = buildFounderAppearance(dealId, countryCode, f, idx);
      const appId = this.ensureFounderTextures(dealId, countryCode, f, idx);
      const poseY = app.poseStyle === 'seated' ? baseY + 12 : baseY;
      const targetX = targetXs[idx] ?? 270;
      const sprite = this.add
        .image(105, poseY + 10, `${appId}_idle`)
        .setOrigin(0.5, 1)
        .setScale(targetScale * 0.78)
        .setAlpha(0)
        .setDepth(8 + idx);

      const rig: ActiveFounderRig = {
        sprite,
        baseX: targetX,
        baseY: poseY,
        appearanceId: appId,
        currentFrame: 'idle',
        nextBlinkAt: this.elapsedSec + 1.2 + idx * 0.9 + Math.random() * 1.5,
        blinkStartAt: 0,
        blinkEndAt: 0,
        nextShiftAt: this.elapsedSec + 2.5 + idx * 1.3 + Math.random() * 2.0,
        shiftX: 0,
        nextTalkPoseAt: 0,
        talkPose: 'talk',
      };
      this.founderRigs.push(rig);

      this.tweens.add({
        targets: sprite,
        x: targetX,
        y: poseY,
        scale: targetScale,
        alpha: 1,
        delay: idx * 90,
        duration: 320,
        ease: 'Back.easeOut',
        onComplete: () => {
          if (idx === count - 1) {
            onDone?.();
          }
        },
      });
    });
  }

  public playInvestReaction(onDone?: () => void): void {
    this.isSpeaking = false;
    this.activeMouthFrame = 'closed';
    this.founderRigs.forEach((rig) => {
      this.setRigFrame(rig, 'celebrate');
      this.tweens.add({
        targets: rig.sprite,
        y: rig.baseY - 18,
        yoyo: true,
        repeat: 1,
        duration: 160,
        ease: 'Sine.easeOut',
      });
    });

    if (this.handshakeSprite) {
      this.handshakeSprite.setVisible(true).setScale(0.25).setAlpha(1);
      this.tweens.add({
        targets: this.handshakeSprite,
        scale: 0.85,
        duration: 260,
        ease: 'Back.easeOut',
      });
    }

    this.spawnPixelBurst(270, 460, [0xf6d57a, 0x38a169, 0xfff6e0, 0xe5a93c], 26);

    this.time.delayedCall(920, () => {
      this.exitFounders(onDone);
    });
  }

  public playPassReaction(onDone?: () => void): void {
    this.isSpeaking = false;
    this.activeMouthFrame = 'closed';
    this.founderRigs.forEach((rig) => {
      this.setRigFrame(rig, 'idle');
      rig.sprite.setTint(0xb5a8a0);
      this.tweens.add({
        targets: rig.sprite,
        y: rig.baseY + 10,
        duration: 240,
        ease: 'Sine.easeInOut',
      });
    });

    this.time.delayedCall(460, () => {
      this.exitFounders(onDone);
    });
  }

  private exitFounders(onDone?: () => void): void {
    this.handshakeSprite?.setVisible(false);
    if (this.doorOverlay) {
      this.doorOverlay.setAlpha(0.7);
      this.tweens.add({
        targets: this.doorOverlay,
        alpha: 0,
        delay: 320,
        duration: 240,
      });
    }

    const total = this.founderRigs.length;
    if (total === 0) {
      onDone?.();
      return;
    }

    this.founderRigs.forEach((rig, idx) => {
      this.tweens.add({
        targets: rig.sprite,
        x: 98,
        scale: 1.35,
        alpha: 0,
        delay: idx * 70,
        duration: 360,
        ease: 'Quad.easeIn',
        onComplete: () => {
          if (idx === total - 1) {
            this.clearFounders();
            onDone?.();
          }
        },
      });
    });
  }

  public spawnCelebrationConfetti(): void {
    this.spawnPixelBurst(
      270,
      260,
      [0xf6d57a, 0x38a169, 0x2d8a8a, 0xff6b6b, 0xfff6e0],
      48,
    );
  }

  private spawnPixelBurst(
    cx: number,
    cy: number,
    colours: number[],
    count: number,
  ): void {
    for (let i = 0; i < count; i++) {
      const col = colours[i % colours.length];
      const size = Phaser.Math.Between(5, 9);
      const p = this.add.rectangle(cx, cy, size, size, col, 1).setDepth(25);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(55, 190);
      this.tweens.add({
        targets: p,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist + Phaser.Math.FloatBetween(20, 80),
        angle: Phaser.Math.Between(-180, 180),
        alpha: 0,
        duration: Phaser.Math.Between(550, 950),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private setRigFrame(rig: ActiveFounderRig, frame: FounderAnimFrame): void {
    if (rig.currentFrame === frame) return;
    const key = `${rig.appearanceId}_${frame}`;
    if (this.textures.exists(key)) {
      rig.sprite.setTexture(key);
      rig.currentFrame = frame;
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsedSec += dt;

    // Gentle rising pixel steam from coffee mug
    for (const sp of this.steamParticles) {
      const cycle = (this.elapsedSec * 0.75 + sp.phase) % 1;
      sp.rect.x = sp.baseX + Math.sin(this.elapsedSec * 3 + sp.phase) * 4;
      sp.rect.y = sp.baseY - cycle * 34;
      sp.rect.alpha = (1 - cycle) * 0.45;
    }

    // Update each founder: ONLY the active speaker lip-syncs + nods/gestures; others stay idle
    const count = this.founderRigs.length;
    for (let i = 0; i < count; i++) {
      const rig = this.founderRigs[i];
      if (!rig || !rig.sprite.active) continue;
      if (this.tweens.isTweening(rig.sprite)) continue;

      const isActiveSpeaker =
        this.isSpeaking && i === this.activeSpeakerIdx % count;

      if (isActiveSpeaker) {
        // Cycle subtle talking pose (head nod / hand gesture / upright talk) while speaking
        if (this.elapsedSec >= rig.nextTalkPoseAt) {
          const r = Math.random();
          rig.talkPose = r < 0.38 ? 'nod' : r < 0.76 ? 'gesture' : 'talk';
          rig.nextTalkPoseAt = this.elapsedSec + 0.55 + Math.random() * 0.5;
        }
        const talkBounce = this.activeMouthFrame !== 'closed' && Math.floor(this.elapsedSec * 8) % 2 === 0 ? -1 : 0;
        rig.sprite.x = Math.round(rig.baseX);
        rig.sprite.y = Math.round(rig.baseY) + talkBounce;

        const desired = resolveTalkingFrame(rig.talkPose, this.activeMouthFrame);
        this.setRigFrame(rig, desired);
        continue;
      }

      // Non-speaking / idle founders: calm breathing, periodic blink, and small subtle shift
      if (this.elapsedSec >= rig.nextShiftAt) {
        rig.shiftX = rig.shiftX === 0 ? (Math.random() < 0.5 ? -1 : 1) : 0;
        rig.nextShiftAt = this.elapsedSec + 2.8 + Math.random() * 2.6;
      }
      rig.sprite.x = Math.round(rig.baseX) + rig.shiftX;
      rig.sprite.y = Math.round(rig.baseY);

      const breathPhase = Math.floor(this.elapsedSec * 1.3 + i * 0.7) % 2;
      let desired: FounderAnimFrame = breathPhase === 0 ? 'idle' : 'idle_2';

      if (this.elapsedSec >= rig.nextBlinkAt) {
        rig.blinkStartAt = this.elapsedSec;
        rig.blinkEndAt = this.elapsedSec + 0.22;
        rig.nextBlinkAt = this.elapsedSec + 2.4 + Math.random() * 2.4;
      }

      if (this.elapsedSec < rig.blinkEndAt) {
        const p = (this.elapsedSec - rig.blinkStartAt) / Math.max(0.01, rig.blinkEndAt - rig.blinkStartAt);
        desired = p > 0.25 && p < 0.75 ? 'blink_2' : 'blink_1';
      }

      this.setRigFrame(rig, desired);
    }

    // Pulsing folder badge when interactive
    if (this.folderEnabled && this.folderBadge) {
      this.folderBadge.y = 616 + Math.sin(this.elapsedSec * 4.5) * 3;
    }

    // Shaking desk phone when ringing
    if (this.phoneRinging && this.phoneSprite) {
      this.phoneSprite.setAngle(Math.sin(this.elapsedSec * 34) * 7);
    }
  }
}
