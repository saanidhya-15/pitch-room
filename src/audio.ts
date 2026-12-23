const MUTE_STORAGE_KEY = 'pitch_room_muted_v1';
const BGM_VOLUME = 0.28;
const SFX_VOLUME = 0.65;

class PitchRoomAudio {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmBuffer: AudioBuffer | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private bgmLoading = false;
  private bgmStarted = false;
  private muted = false;
  private lastTypeMs = 0;

  constructor() {
    try {
      this.muted = window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const bgmGain = ctx.createGain();
    const sfxGain = ctx.createGain();

    bgmGain.gain.value = this.muted ? 0 : BGM_VOLUME;
    sfxGain.gain.value = this.muted ? 0 : SFX_VOLUME;

    bgmGain.connect(ctx.destination);
    sfxGain.connect(ctx.destination);

    this.ctx = ctx;
    this.bgmGain = bgmGain;
    this.sfxGain = sfxGain;
    return ctx;
  }

  private applyMuteGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.bgmGain) {
      this.bgmGain.gain.setTargetAtTime(this.muted ? 0 : BGM_VOLUME, now, 0.03);
    }
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.muted ? 0 : SFX_VOLUME, now, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, this.muted ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
    this.applyMuteGains();
    if (!this.muted && this.bgmBuffer && !this.bgmStarted) {
      this.startBgm();
    }
    return this.muted;
  }

  public async unlockAndStart(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore autoplay rejection until next gesture
      }
    }

    if (!this.bgmBuffer && !this.bgmLoading) {
      this.bgmLoading = true;
      try {
        const res = await fetch('assets/audio/bgm_chiptune.mp3');
        if (res.ok) {
          const arr = await res.arrayBuffer();
          this.bgmBuffer = await ctx.decodeAudioData(arr);
        }
      } catch {
        // BGM optional if fetch/decode fails
      } finally {
        this.bgmLoading = false;
      }
    }

    this.startBgm();
  }

  private startBgm(): void {
    if (this.bgmStarted || this.muted || !this.ctx || !this.bgmGain || !this.bgmBuffer) {
      return;
    }
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.bgmBuffer;
      src.loop = true;
      src.connect(this.bgmGain);
      const now = this.ctx.currentTime;
      this.bgmGain.gain.setValueAtTime(0.001, now);
      this.bgmGain.gain.linearRampToValueAtTime(BGM_VOLUME, now + 0.4);
      src.start(now);
      this.bgmSource = src;
      this.bgmStarted = true;
    } catch {
      // Ignore if context cannot start yet
    }
  }

  public dispose(): void {
    try {
      this.bgmSource?.stop();
    } catch {
      // Ignore
    }
    this.bgmSource = null;
    this.bgmStarted = false;
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.muted) return null;
    const ctx = this.ensureContext();
    const out = this.sfxGain;
    if (!ctx || !out) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return { ctx, out };
  }

  public playTypewriter(): void {
    const now = performance.now();
    if (now - this.lastTypeMs < 42) return;
    this.lastTypeMs = now;
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520 + Math.random() * 140, t);
    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.025);

    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.028);
  }

  public playClick(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.04);
    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  public playCashRegister(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    // Mechanical ka-chunk
    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(190, t);
    osc1.frequency.exponentialRampToValueAtTime(95, t + 0.07);
    g1.gain.setValueAtTime(0.22, t);
    g1.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc1.connect(g1);
    g1.connect(out);
    osc1.start(t);
    osc1.stop(t + 0.085);

    // Bright dual bell "cha-ching!"
    const freqs = [1567.98, 2093.0, 2637.02];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const start = t + 0.08 + idx * 0.045;
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.22, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  public playPassWalkout(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    const notes = [392, 349.23, 293.66];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.11;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  }

  public playDoorOpen(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.linearRampToValueAtTime(210, t + 0.14);
    osc.frequency.linearRampToValueAtTime(165, t + 0.24);
    gain.gain.setValueAtTime(0.09, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  public playFolderRustle(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, t);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(t);
  }

  public playPhoneRing(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const start = t + i * 0.08;
      osc.frequency.setValueAtTime(i % 2 === 0 ? 880 : 1046, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.065);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.07);
    }
  }

  public playPhoneBuzz(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    // Two crisp smartphone vibration pulses
    [0, 0.17].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(118, t + offset);
      osc.frequency.linearRampToValueAtTime(104, t + offset + 0.11);
      gain.gain.setValueAtTime(0.16, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.12);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t + offset);
      osc.stop(t + offset + 0.125);
    });

    // Subtle message alert ping
    const ping = ctx.createOscillator();
    const pg = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(740, t + 0.06);
    ping.frequency.setValueAtTime(987.77, t + 0.13);
    pg.gain.setValueAtTime(0.12, t + 0.06);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    ping.connect(pg);
    pg.connect(out);
    ping.start(t + 0.06);
    ping.stop(t + 0.29);
  }

  public playDoorKnock(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    [0, 0.14, 0.28].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, t + offset);
      osc.frequency.exponentialRampToValueAtTime(65, t + offset + 0.06);
      gain.gain.setValueAtTime(0.3, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.07);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t + offset);
      osc.stop(t + offset + 0.075);
    });
  }

  public playStamp(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
    gain.gain.setValueAtTime(0.34, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  public playTimerTick(urgent = false): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(urgent ? 1040 : 880, t);
    osc.frequency.exponentialRampToValueAtTime(urgent ? 640 : 540, t + 0.032);
    gain.gain.setValueAtTime(urgent ? 0.11 : 0.085, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);

    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + 0.042);
  }

  public playFanfare(): void {
    const rig = this.getCtxAndOut();
    if (!rig) return;
    const { ctx, out } = rig;
    const t = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const start = t + idx * 0.09;
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }
}

export const gameAudio = new PitchRoomAudio();
