// Landing and cup effects: sand and grass kicked up, a water splash with a ripple, a sparkle burst when the ball drops.
// Pure (no three.js): a small particle list that view.js draws. The same calls always give the same particles (own seeded
// random numbers), so the effects are testable and never touch the sim.
export const KINDS = {
  sand:  { n: 18, color: [0.93, 0.85, 0.62], speed: [1.0, 3.6], up: [1.8, 4.6], size: [0.14, 0.32], life: [0.55, 1.0], g: 9.8, ring: null },
  grass: { n: 9,  color: [0.36, 0.64, 0.22], speed: [0.7, 2.2], up: [1.2, 3.2], size: [0.06, 0.13], life: [0.35, 0.65], g: 9.8, ring: null },
  dust:  { n: 7,  color: [0.62, 0.56, 0.4],  speed: [0.6, 1.8], up: [0.8, 2.2], size: [0.08, 0.18], life: [0.4, 0.8], g: 7, ring: null },
  water: { n: 26, color: [0.86, 0.96, 1.0],  speed: [0.8, 2.8], up: [3.2, 7.5], size: [0.11, 0.26], life: [0.7, 1.25], g: 9.8, ring: { color: [0.9, 0.97, 1], r: 3.2, life: 1.1 } },
  cup:   { n: 28, color: [1.0, 0.86, 0.3],   speed: [1.0, 3.2], up: [2.2, 5.5], size: [0.09, 0.19], life: [0.9, 1.6], g: 4.5, ring: { color: [1, 0.9, 0.4], r: 1.8, life: 0.9 } },
};
export const MAX_PARTICLES = 240, MAX_RINGS = 6;

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function createFx(seed = 1) {
  const rnd = rng(seed), parts = [], rings = [], lerp = (r, u) => r[0] + (r[1] - r[0]) * u;
  return {
    enabled: true, parts, rings,
    /** A burst at (x, y, z). `k` scales how many particles and how hard they fly (a hard landing is bigger than a roll). */
    burst(kind, x, y, z, k = 1) {
      const K = KINDS[kind]; if (!K || !this.enabled) return;
      const n = Math.max(2, Math.round(K.n * k));
      for (let i = 0; i < n && parts.length < MAX_PARTICLES; i++) {
        const a = rnd() * Math.PI * 2, s = lerp(K.speed, rnd()) * (0.6 + 0.4 * k), life = lerp(K.life, rnd()), v = 0.85 + rnd() * 0.3;
        parts.push({ x, y, z, y0: y - 0.05, vx: Math.cos(a) * s, vy: lerp(K.up, rnd()) * (0.6 + 0.4 * k), vz: Math.sin(a) * s, life, max: life, size: lerp(K.size, rnd()), r: K.color[0] * v, g: K.color[1] * v, b: K.color[2] * v, grav: K.g });
      }
      if (K.ring) { if (rings.length >= MAX_RINGS) rings.shift(); rings.push({ x, y: y + 0.04, z, t: 0, life: K.ring.life, maxR: K.ring.r * (0.7 + 0.3 * k), color: K.ring.color }); }
    },
    step(dt) {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life -= dt; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.vx *= 1 - 1.2 * dt; p.vz *= 1 - 1.2 * dt;
        if (p.life <= 0 || p.y < p.y0) parts.splice(i, 1);
      }
      for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t >= rings[i].life) rings.splice(i, 1); }
    },
    clear() { parts.length = 0; rings.length = 0; },
  };
}

/** How far the ball has dropped into the cup (0 to 1) `t` seconds after it was holed: it sinks in about a third of a second. */
export const sinkAmount = (t) => Math.max(0, Math.min(1, t / 0.35));
/** The flag's shake `t` seconds after the ball drops: a quick wobble that dies away. */
export const flagShake = (t) => (t < 0 ? 0 : Math.sin(t * 38) * 0.22 * Math.exp(-t * 3.5));
/** The effect for a ball that bounced on `surface`, or null for none; `first` is true for the first bounce (the hard one). */
export function landingKind(surface, first) {
  if (surface === 'sand') return { kind: 'sand', k: first ? 1.3 : 0.55 };
  if (surface === 'rough' || surface === 'deep') return { kind: 'dust', k: first ? 1 : 0.5 };
  if (surface === 'water') return null;
  return first ? { kind: 'grass', k: 0.9 } : { kind: 'grass', k: 0.3 };
}
