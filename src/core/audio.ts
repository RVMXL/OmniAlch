/** Tiny Web Audio synth — no audio assets needed. */
class Sfx {
  private ctx: AudioContext | null = null;
  enabled = true;

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctor();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, dur: number, type: OscillatorType, gain = 0.12, delay = 0): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  place(): void { this.tone(560, 0.09, 'sine', 0.1); }
  remove(): void { this.tone(320, 0.09, 'sine', 0.08); }
  error(): void { this.tone(150, 0.22, 'sawtooth', 0.09); }

  success(rarity: 'common' | 'rare' | 'epic'): void {
    const base = [523.25, 659.25, 783.99];
    base.forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.11, i * 0.06));
    if (rarity === 'rare') this.tone(1046.5, 0.25, 'triangle', 0.1, 0.2);
    if (rarity === 'epic') {
      this.tone(1046.5, 0.22, 'triangle', 0.1, 0.2);
      this.tone(1318.5, 0.3, 'triangle', 0.1, 0.32);
    }
  }

  discover(rarity: 'common' | 'rare' | 'epic'): void {
    const seq = rarity === 'epic' ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : rarity === 'rare' ? [523.25, 659.25, 783.99, 1046.5]
      : [523.25, 783.99, 1046.5];
    seq.forEach((f, i) => this.tone(f, 0.28, 'sine', 0.13, i * 0.09));
  }

  upgrade(): void {
    [392, 523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.2, 'square', 0.06, i * 0.07));
  }

  hint(): void { this.tone(880, 0.12, 'sine', 0.08); this.tone(1108.7, 0.18, 'sine', 0.08, 0.09); }
}

export const sfx = new Sfx();
