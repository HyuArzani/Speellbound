class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    delaySec = 0,
    freqEnd?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playClick() {
    this.playTone(540, 0.07, 'sine', 0.08, 0, 620);
  }

  playCorrectAttack() {
    this.playTone(523.25, 0.11, 'triangle', 0.14, 0); // C5
    this.playTone(659.25, 0.11, 'triangle', 0.14, 0.06); // E5
    this.playTone(783.99, 0.16, 'triangle', 0.16, 0.12); // G5
    this.playTone(220, 0.12, 'sawtooth', 0.1, 0.1, 90); // impact thud
  }

  playWrongPunish() {
    this.playTone(240, 0.15, 'sawtooth', 0.12, 0, 160);
    this.playTone(175, 0.22, 'sawtooth', 0.13, 0.12, 110);
  }

  playMonsterTimerAttack() {
    this.playTone(190, 0.18, 'square', 0.1, 0, 95);
  }

  playPurchase() {
    this.playTone(659.25, 0.09, 'sine', 0.12, 0);
    this.playTone(987.77, 0.18, 'sine', 0.14, 0.07);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.2, 'triangle', 0.14, i * 0.09);
    });
  }

  playDefeat() {
    this.playTone(392, 0.2, 'triangle', 0.12, 0);
    this.playTone(349.23, 0.22, 'triangle', 0.12, 0.16);
    this.playTone(293.66, 0.35, 'triangle', 0.12, 0.32);
  }
}

export const soundEngine = new SoundEngine();
