// Small 2D geometry for laying out holes: smooth paths, ribbons (a fairway is a ribbon along a path), irregular blobs
// (greens, bunkers, lakes) and fast point-in-shape tests. Pure. Everything is in metres on the ground plane (x, z).
import { forkRng } from '@prime-time/engine/core/rng.js';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** A closed shape with a bounding box, so most "is the ball in this?" questions are answered by the box alone. */
export class Poly {
  constructor(pts) {
    this.pts = pts;
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    this.minX = a; this.minZ = b; this.maxX = c; this.maxZ = d;
  }
  contains(x, z) {
    if (x < this.minX || x > this.maxX || z < this.minZ || z > this.maxZ) return false;
    const p = this.pts; let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], zi = p[i][1], xj = p[j][0], zj = p[j][1];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
    }
    return inside;
  }
  area() { const p = this.pts; let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return Math.abs(s) / 2; }
}

/** Catmull-Rom through the points, sampled about every `step` metres. Open by default. */
export function smoothPath(points, step = 4) {
  const P = points, n = P.length, out = [];
  const at = (i) => P[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), k = Math.max(2, Math.ceil(len / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  out.push(P[n - 1].slice());
  return out;
}

/** A path with its arc length: pts, cumulative s, total. */
export function makePath(points, step = 3) {
  const pts = smoothPath(points, step), s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, s, total: s[s.length - 1] };
}

/** Point and unit tangent at arc length `d` along a path; beyond either end the first or last direction carries on straight. */
export function atS(path, d) {
  const { pts, s, total } = path, n = pts.length;
  const tang = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  if (d <= 0) { const t = tang(0); return { x: pts[0][0] + t[0] * d, z: pts[0][1] + t[1] * d, tx: t[0], tz: t[1] }; }
  if (d >= total) { const t = tang(n - 1); return { x: pts[n - 1][0] + t[0] * (d - total), z: pts[n - 1][1] + t[1] * (d - total), tx: t[0], tz: t[1] }; }
  let lo = 0, hi = n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= d) lo = m; else hi = m; }
  const f = (d - s[lo]) / (s[hi] - s[lo] || 1), t0 = tang(lo), t1 = tang(hi), tx = lerp(t0[0], t1[0], f), tz = lerp(t0[1], t1[1], f), l = Math.hypot(tx, tz) || 1;
  return { x: lerp(pts[lo][0], pts[hi][0], f), z: lerp(pts[lo][1], pts[hi][1], f), tx: tx / l, tz: tz / l };
}

/** A band of half-width widthAt(s) around the path from arc length s0 to s1. Returns the shape and the cross-strips (for mowing stripes). */
export function ribbon(path, widthAt, s0, s1, step = 2) {
  const L = [], R = [], strips = [];
  const n = Math.max(2, Math.ceil((s1 - s0) / step));
  for (let i = 0; i <= n; i++) {
    const d = s0 + ((s1 - s0) * i) / n, a = atS(path, d), w = widthAt(d);
    const l = [a.x - a.tz * w, a.z + a.tx * w], r = [a.x + a.tz * w, a.z - a.tx * w];
    L.push(l); R.push(r); strips.push({ s: d, l, r });
  }
  return { poly: new Poly([...L, ...R.reverse()]), strips };
}

/** An irregular closed shape: centre, radii along and across, rotation, how lumpy (wob), and a seed. */
export function blob({ c, rx, rz, rot = 0, wob = 0.12, seed = 1, n = 36, bend = 0 }) {
  const r = forkRng(seed, 'blob'), ph = [r() * 6.28, r() * 6.28, r() * 6.28], cs = Math.cos(rot), sn = Math.sin(rot);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const k = 1 + wob * (0.55 * Math.sin(2 * t + ph[0]) + 0.3 * Math.sin(3 * t + ph[1]) + 0.2 * Math.sin(5 * t + ph[2]));
    let x = Math.cos(t) * rx * k, z = Math.sin(t) * rz * k;
    z += bend * (x * x) / Math.max(rx, 1); // a bent, kidney-like shape
    pts.push([c[0] + x * cs - z * sn, c[1] + x * sn + z * cs]);
  }
  return new Poly(pts);
}

/** How far a point is from an ellipse's centre, in units of its radius (1 = on the edge); rot as in blob(). */
export function ellipseDn(e, x, z) {
  const dx = x - e.c[0], dz = z - e.c[1], cs = Math.cos(-(e.rot || 0)), sn = Math.sin(-(e.rot || 0));
  const u = (dx * cs - dz * sn) / e.rx, v = (dx * sn + dz * cs) / e.rz;
  return Math.hypot(u, v);
}

/** Distance from a point to the nearest point of a path's samples (good enough for "how far off the line"). */
export function distToPath(path, x, z) {
  let best = Infinity;
  for (const p of path.pts) { const d = (p[0] - x) * (p[0] - x) + (p[1] - z) * (p[1] - z); if (d < best) best = d; }
  return Math.sqrt(best);
}
