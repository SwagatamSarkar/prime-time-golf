// Calm background sound, all synthesised (no audio files): a breeze, birdsong or surf to suit the course, and slow soft music.
// It plays through the SoundFX master, so the volume slider and mute apply.

// per theme: breeze loudness, birds (calls a minute), surf loudness
export const SCENES = {
  links: { wind: 0.09, birds: 5, surf: 0.03 }, parkland: { wind: 0.045, birds: 14, surf: 0 }, magnolia: { wind: 0.035, birds: 18, surf: 0 },
  desert: { wind: 0.07, birds: 3, surf: 0 }, ocean: { wind: 0.08, birds: 5, surf: 0.14 }, alpine: { wind: 0.065, birds: 9, surf: 0 },
  tropical: { wind: 0.045, birds: 12, surf: 0.1 }, autumn: { wind: 0.06, birds: 8, surf: 0 }, metro: { wind: 0.04, birds: 9, surf: 0 }, oldtown: { wind: 0.04, birds: 11, surf: 0 },
};
// a slow four-chord loop (Hz): Cmaj7, Am7, Fmaj7, G6
export const CHORDS = [[130.8, 196, 246.9, 329.6], [110, 164.8, 196, 261.6], [87.3, 174.6, 220, 329.6], [98, 146.8, 196, 246.9]];
export const BELLS = [523.3, 587.3, 659.3, 784, 880];
const CHORD_S = 8;

export class Ambience {
  constructor(sound) { this.sound = sound; this.nodes = null; this.nextBird = 0; this.nextChord = 0; this.chord = 0; }

  _bed(type, freq, q) {
    const { ctx, master, noise } = this.sound, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noise; src.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(master); src.start(0, Math.random());
    return { f, g };
  }
  _note(f, t, dur, peak, attack, type = 'sine') {
    const { ctx, master } = this.sound, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.1);
  }
  _bird(t) {
    const { ctx, master } = this.sound, base = 2200 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator(), g = ctx.createGain(), at = t + i * (0.11 + Math.random() * 0.05);
      o.frequency.setValueAtTime(base * (1 + Math.random() * 0.15), at); o.frequency.exponentialRampToValueAtTime(base * (0.75 + Math.random() * 0.5), at + 0.08);
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.035, at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
      o.connect(g); g.connect(master); o.start(at); o.stop(at + 0.12);
    }
  }

  /** Call every frame. `theme` is the course's theme id, `on` and `music` the two settings, `rain` whether it is raining (no birds then). */
  update({ theme, on, music, rain }) {
    const ctx = this.sound.ctx;
    if (!ctx || ctx.state !== 'running') return;
    if (!this.nodes) this.nodes = { wind: this._bed('lowpass', 420, 0.7), surf: this._bed('lowpass', 700, 0.5) };
    const t = ctx.currentTime, s = SCENES[theme] || SCENES.parkland, { wind, surf } = this.nodes;
    // the breeze swells and the surf rolls in and out
    wind.g.gain.setTargetAtTime(on ? s.wind * (1 + 0.45 * Math.sin(t * 0.37) * Math.sin(t * 0.13)) : 0, t, 0.5);
    surf.g.gain.setTargetAtTime(on ? s.surf * Math.max(0.15, Math.sin(t * 0.72)) ** 2 : 0, t, 0.4);
    if (on && !rain && t >= this.nextBird) { if (this.nextBird) this._bird(t + 0.05); this.nextBird = t + (60 / s.birds) * (0.5 + Math.random()); }
    if (music && t >= this.nextChord - 0.5) {
      const at = Math.max(t + 0.05, this.nextChord), notes = CHORDS[this.chord++ % CHORDS.length];
      for (const f of notes) this._note(f, at, CHORD_S + 2.5, 0.028, 2.5, 'triangle');
      for (let i = 0; i < 3; i++) if (Math.random() < 0.65) this._note(BELLS[Math.floor(Math.random() * BELLS.length)], at + 1.5 + i * 2 + Math.random(), 2.6, 0.022, 0.03);
      this.nextChord = at + CHORD_S;
    }
  }
}
