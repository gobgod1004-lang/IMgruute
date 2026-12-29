import type {BinType} from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(mute: boolean): void {
    this.muted = mute;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
  ): void {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCorrect(bin: BinType, combo: number): void {
    const pitchBoost = Math.min(combo, 12) * 18;
    if (bin === 'COMPOST') {
      // Warm organic leaf pop
      this.tone(320 + pitchBoost, 520 + pitchBoost, 0.1, 'triangle', 0.14);
      this.tone(480 + pitchBoost, 640 + pitchBoost, 0.12, 'sine', 0.09, 0.05);
    } else if (bin === 'TOILET') {
      // Playful bubbly splash chime
      this.tone(390 + pitchBoost, 660 + pitchBoost, 0.09, 'sine', 0.13);
      this.tone(580 + pitchBoost, 340 + pitchBoost, 0.08, 'sine', 0.08, 0.05);
      this.tone(680 + pitchBoost, 860 + pitchBoost, 0.12, 'triangle', 0.07, 0.09);
    } else {
      // Crisp lid clack chime
      this.tone(280 + pitchBoost, 460 + pitchBoost, 0.08, 'square', 0.055);
      this.tone(520 + pitchBoost, 680 + pitchBoost, 0.11, 'triangle', 0.11, 0.04);
    }
  }

  public playGolden(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.03, 0.18, 'triangle', 0.12, idx * 0.055);
    });
  }

  public playFeverStart(): void {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      this.tone(n, n, 0.15, 'sine', 0.11, idx * 0.05);
    });
  }

  public playWrong(): void {
    this.tone(210, 130, 0.18, 'sawtooth', 0.09);
    this.tone(165, 110, 0.22, 'sawtooth', 0.08, 0.07);
  }

  public playStart(): void {
    this.tone(392, 392, 0.1, 'triangle', 0.12, 0);
    this.tone(523.25, 523.25, 0.12, 'triangle', 0.12, 0.08);
    this.tone(659.25, 783.99, 0.2, 'triangle', 0.14, 0.16);
  }

  public playTick(): void {
    this.tone(880, 740, 0.06, 'sine', 0.055);
  }

  public playGameOver(): void {
    this.tone(392, 360, 0.18, 'triangle', 0.12, 0);
    this.tone(349.23, 320, 0.18, 'triangle', 0.11, 0.16);
    this.tone(293.66, 220, 0.34, 'triangle', 0.12, 0.32);
  }
}

export const soundEngine = new SoundEngine();
