// The ground's height at any point, as a sum of smooth features: a long fall from tee to green, gentle rolling, hills,
// flat plateaus for tees and greens, the tilt and humps of a green, bowls for bunkers and basins for lakes.
// Analytic, so the ball's physics can ask for height and slope at any point, and the view can sample it for a mesh.
import { forkRng } from '@prime-time/engine/core/rng.js';
import { smoothstep, lerp, ellipseDn } from './geom.js';

/**
 * t = { chord: {x0,z0,dx,dz,len}, elev (green minus tee, metres), rolling {amp, wl, seed}, mounds [{c,r,h,rz?,rot?}],
 *       plateaus [{c,r,h}], flat [{c,rx,rz,rot}] (rolling and the fall fade out here), green {c,rx,rz,rot,gx,gz,humps[]},
 *       levels [{c,r}] (eased to the height at the centre), bunkers [{c,rx,rz,rot,depth}], lakes [{c,rx,rz,rot,shore:[[x,z]...]}] }
 */
export function compileTerrain(t) {
  const rr = forkRng(t.rolling?.seed ?? 1, 'roll');
  const waves = [0, 1, 2].map((i) => { const a = rr() * Math.PI * 2, wl = (t.rolling?.wl ?? 38) * (0.6 + 0.5 * i + rr() * 0.3); return { kx: Math.cos(a) * 6.283 / wl, kz: Math.sin(a) * 6.283 / wl, ph: rr() * 6.283, w: [1, 0.6, 0.35][i] }; });
  const amp = t.rolling?.amp ?? 0.5, wsum = 1.95;
  const ch = t.chord, elev = t.elev || 0;
  const flatW = (x, z) => { let w = 0; for (const f of t.flat || []) w = Math.max(w, 1 - smoothstep(0.85, 1.6, ellipseDn(f, x, z))); return w; };
  const g = t.green;

  function base(x, z) {
    let h = 0;
    const flat = flatW(x, z);
    if (elev) { const u = ((x - ch.x0) * ch.dx + (z - ch.z0) * ch.dz) / ch.len; h += elev * smoothstep(0.1, 0.92, u) * (1 - flat * 0.0); }
    if (amp) { let s = 0; for (const w of waves) s += w.w * Math.sin(w.kx * x + w.kz * z + w.ph); h += (amp * s / wsum) * (1 - flat); }
    for (const m of t.mounds || []) {
      const dx = x - m.c[0], dz = z - m.c[1];
      const d2 = m.rz ? ((() => { const cs = Math.cos(-(m.rot || 0)), sn = Math.sin(-(m.rot || 0)); const u = (dx * cs - dz * sn) / m.r, v = (dx * sn + dz * cs) / m.rz; return u * u + v * v; })()) : (dx * dx + dz * dz) / (m.r * m.r);
      if (d2 < 6) h += m.h * Math.exp(-2 * d2) * (1 - flat * 0.9);
    }
    for (const p of t.plateaus || []) { const d = Math.hypot(x - p.c[0], z - p.c[1]) / p.r; h += p.h * (1 - smoothstep(0.7, 1.5, d)); }
    if (g) {
      const dn = ellipseDn(g, x, z), w = 1 - smoothstep(0.9, 1.5, dn);
      if (w > 0) {
        h += (g.gx * (x - g.c[0]) + g.gz * (z - g.c[1])) * w;
        for (const m of g.humps || []) { const d = Math.hypot(x - m.c[0], z - m.c[1]) / m.r; if (d < 3) h += m.h * Math.exp(-2 * d * d) * w; }
      }
    }
    return h;
  }

  // lake levels come from the land around them, before the basins are cut
  const lakes = (t.lakes || []).map((l) => {
    const shore = l.shore || [];
    const lv = shore.length ? Math.min(...shore.map((p) => base(p[0], p[1]))) - 0.1 : base(l.c[0], l.c[1]) - 0.3;
    return { ...l, level: lv };
  });

  function height(x, z) {
    let h = base(x, z);
    for (const b of t.bunkers || []) { const dn = ellipseDn(b, x, z); if (dn < 1.2) h -= (b.depth ?? 0.9) * (1 - smoothstep(0.35, 1.1, dn)); }
    for (const l of lakes) {
      const dn = l.dn ? l.dn(x, z) : ellipseDn(l, x, z);
      if (dn < 1.3) {
        let w = 1 - smoothstep(0.7, 1.15, dn);
        if (t.greenKeep && g) w *= smoothstep(0.9, 1.25, ellipseDn(g, x, z)); // an island green stays above the water
        if (w > 0) h = lerp(h, Math.min(h, l.level - 1.1), w);
      }
    }
    // a levelled patch (a forward tee): the ground within it is eased to the height at its centre
    for (const p of t.levels || []) { const w = 1 - smoothstep(0.7, 2.6, Math.hypot(x - p.c[0], z - p.c[1]) / p.r); if (w > 0) h = lerp(h, base(p.c[0], p.c[1]), w); }
    return h;
  }
  return { height, base, lakes };
}

/** Slope components (rise per metre along x and z) by central differences. */
export function gradient(height, x, z, e = 0.5) {
  return [(height(x + e, z) - height(x - e, z)) / (2 * e), (height(x, z + e) - height(x, z - e)) / (2 * e)];
}
