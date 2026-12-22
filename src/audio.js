// The golf sounds on top of the engine's synth: the club strike, the ball dropping in the cup, the splash and the thud.
// Volume, mute, cheers, groans and the crowd bed come from the engine's SoundFX.
import { SoundFX as BaseSoundFX } from '@prime-time/engine/audio/audio.js';

export class SoundFX extends BaseSoundFX {
  strike(power = 0.7, club = 'iron') {
    if (!this.ctx) return;
    const t = this._t(), p = Math.max(0.15, power);
    if (club === 'putter') { this._tone(t, 0.07, { f: 520, f2: 300, type: 'triangle', gain: 0.18 }); this._noise(t, 0.04, { type: 'bandpass', f: 2500, q: 1.5, gain: 0.08 }); return; }
    this._noise(t, 0.06, { type: 'bandpass', f: 2200 + 900 * p, f2: 1200, q: 1.3, gain: 0.2 + 0.25 * p });
    this._tone(t, 0.12, { f: 260 + 80 * p, f2: 110, gain: 0.18 + 0.2 * p });
    this._noise(t + 0.02, 0.18, { type: 'bandpass', f: 400, f2: 1800, q: 1, gain: 0.05 + 0.08 * p, attack: 0.07 });
  }
  thud(vol = 1) {
    if (!this.ctx) return;
    const t = this._t();
    this._tone(t, 0.09, { f: 130, f2: 60, gain: 0.18 * vol });
    this._noise(t, 0.05, { type: 'lowpass', f: 380, q: 0.8, gain: 0.1 * vol });
  }
  splash() {
    if (!this.ctx) return;
    const t = this._t();
    this._noise(t, 0.5, { type: 'bandpass', f: 1800, f2: 500, q: 0.8, gain: 0.3, attack: 0.02 });
    this._tone(t, 0.25, { f: 300, f2: 90, gain: 0.12 });
  }
  cup() {
    if (!this.ctx) return;
    const t = this._t();
    this._tone(t, 0.08, { f: 190, f2: 120, gain: 0.25 });
    this._tone(t + 0.1, 0.12, { f: 150, f2: 100, gain: 0.18 });
    this._tone(t + 0.28, 0.35, { f: 880, f2: 880, type: 'triangle', gain: 0.1 });
  }
  /** A steady rain bed (filtered noise), faded in and out. Safe to call before audio has started. */
  rain(on) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    if (on && !this._rain) {
      const src = ctx.createBufferSource(); src.buffer = this._crowdBuffer(); src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1100;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
      const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.5, ctx.currentTime, 0.6);
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(this.master); src.start(0, Math.random() * 6);
      this._rain = { src, g };
    } else if (!on && this._rain) {
      const r = this._rain; this._rain = null; r.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
      setTimeout(() => { try { r.src.stop(); } catch { /* already stopped */ } }, 1500);
    }
  }
}
