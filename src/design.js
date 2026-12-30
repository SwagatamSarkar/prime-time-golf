// Designs a hole from a short description: a line from tee to green with bends, a fairway ribbon along it, a green, bunkers,
// water, hills, and trees. The same spec always gives the same hole (it is seeded by spec.seed, not by the round).
// The result is what the sim and the view both use: shapes as polygons, a height function, a surface lookup, trees.
import { forkRng } from '@prime-time/engine/core/rng.js';
import { Poly, makePath, atS, ribbon, blob, ellipseDn, smoothstep, clamp } from './geom.js';
import { compileTerrain } from './terrain.js';
import { TREE_KINDS } from './themes.js';

export const SURFACE_CODES = ['oob', 'deep', 'rough', 'fairway', 'tee', 'fringe', 'green', 'sand', 'water'];
const CODE = Object.fromEntries(SURFACE_CODES.map((n, i) => [n, i]));
const D2R = Math.PI / 180;
const GREEN_SIZES = { small: [8.5, 6.8], medium: [11, 8.8], large: [14, 10.8] };
const RELIEF = {
  flat:    { amp: 0.25, mounds: 0, h: [0.5, 1], r: [10, 16] },
  rolling: { amp: 0.6, mounds: 6, h: [0.8, 2.0], r: [10, 17] },
  hilly:   { amp: 1.0, mounds: 9, h: [2, 5], r: [12, 20] },
  alpine:  { amp: 1.0, mounds: 10, h: [3, 7], r: [15, 26] },
  coast:   { amp: 0.8, mounds: 9, h: [2, 6], r: [10, 18] },
  dunes:   { amp: 0.7, mounds: 16, h: [3, 8], r: [10, 22] },
};

/** spec: { name, par, length, seed, legs:[{f, h}], fw, elev, relief, green:{size, tilt}, pin, greenBunkers, fwBunkers, waste, hazards:[...] } */
export const PIN_SPOTS = ['front', 'back', 'left', 'right', 'mid'];
/** `opts.pin` (one of PIN_SPOTS) moves the pin on the green and changes nothing else about the hole. */
export function designHole(spec, theme, opts = {}) {
  const rnd = forkRng(spec.seed, 'design'), P = theme.palette;
  const L = spec.length, par = spec.par;

  // ---- the line from tee to green
  const legs = spec.legs || [{ f: 1, h: 0 }];
  const ctl = [[0, 0]]; let cur = [0, 0];
  const dirOf = (h) => [Math.sin(h * D2R), Math.cos(h * D2R)];
  const lens = legs.map((l) => l.f * L);
  legs.forEach((leg, i) => {
    const u = dirOf(leg.h), last = i === legs.length - 1;
    const cr = last ? 0 : Math.min(34, 0.35 * lens[i], 0.35 * lens[i + 1]);
    const crPrev = i === 0 ? 0 : Math.min(34, 0.35 * lens[i - 1], 0.35 * lens[i]);
    const e = [cur[0] + u[0] * lens[i], cur[1] + u[1] * lens[i]];
    if (i > 0) ctl.push([cur[0] + u[0] * crPrev, cur[1] + u[1] * crPrev]);
    if (!last) ctl.push([e[0] - u[0] * cr, e[1] - u[1] * cr]); else ctl.push(e);
    cur = e;
  });
  const path = makePath(ctl, 3), total = path.total;
  // opts.teeShare < 1 is a forward tee: that share of the hole is left to play, everything else stays where it is
  const teeS = total * (1 - (opts.teeShare ?? 1));
  const start0 = atS(path, 0), start = atS(path, teeS), end = atS(path, total);
  const tee = teeS ? [start.x, start.z] : [0, 0], tAng = Math.atan2(start.tz, start.tx), gAng = Math.atan2(end.tz, end.tx);

  // ---- widths
  const fw0 = spec.fw ?? theme.fw, ph = rnd() * 6;
  const widthAt = (s) => Math.max(8.5, fw0 * (1 + 0.16 * Math.sin(s / 42 + ph)) * (1 + 0.2 * Math.exp(-(((s - 215) / 45) ** 2))) * (1 - 0.22 * smoothstep(total - 60, total - 6, s)));
  const hz = spec.hazards || [];
  const hasCarry = hz.some((h) => h.type === 'carry' || h.type === 'island');

  // ---- green
  const gs = GREEN_SIZES[spec.green?.size || 'medium'];
  const flip = rnd() < 0.5;
  const gE = { c: [end.x, end.z], rx: flip ? gs[0] : gs[1], rz: flip ? gs[1] : gs[0], rot: gAng + (rnd() - 0.5) * 0.7 };
  const green = blob({ ...gE, wob: 0.1, seed: spec.seed * 3 + 1, n: 40 });
  const fringe = blob({ c: gE.c, rx: gE.rx + 1.7, rz: gE.rz + 1.7, rot: gE.rot, wob: 0.1, seed: spec.seed * 3 + 1, n: 40 });
  const pinSpots = { front: [-0.55, 0], back: [0.55, 0], left: [0, -0.55], right: [0, 0.55], mid: [0.05, 0.05] };
  const roll = spec.pin ? 0 : rnd(); // the draw is made even when a pin is forced, so the rest of the hole is the same whichever pin is used
  const ps = pinSpots[opts.pin || spec.pin || PIN_SPOTS[Math.floor(roll * 5)]] || pinSpots.mid;
  const cs = Math.cos(gE.rot), sn = Math.sin(gE.rot);
  let pin = [gE.c[0] + (ps[0] * gE.rx * cs - ps[1] * gE.rz * sn) * 0.8, gE.c[1] + (ps[0] * gE.rx * sn + ps[1] * gE.rz * cs) * 0.8];
  if (!green.contains(pin[0], pin[1])) pin = gE.c.slice();

  // ---- tee
  const teeE = { c: tee, rx: 5, rz: 3.2, rot: tAng };
  const teePoly = blob({ ...teeE, wob: 0.05, seed: spec.seed + 7, n: 24 });

  // ---- fairway and first cut
  const fairways = [], cuts = [];
  const addRibbon = (s0, s1, wScale = 1) => { fairways.push(ribbon(path, (s) => widthAt(s) * wScale, s0, s1)); cuts.push(ribbon(path, (s) => widthAt(s) * wScale + 5.5, s0 - 3, Math.min(total + 4, s1 + 4)).poly); };
  if (par === 3) {
    if (hasCarry) addRibbon(Math.max(10, total - 48), total - 2, 0.75); else addRibbon(8, total - 2, 0.62);
  } else addRibbon(8, total - 2, 1);
  cuts.push(blob({ c: gE.c, rx: gE.rx + 7, rz: gE.rz + 7, rot: gE.rot, wob: 0.1, seed: spec.seed * 3 + 1, n: 40 }));
  cuts.push(blob({ c: tee, rx: 9, rz: 7, rot: tAng, wob: 0.05, seed: spec.seed + 9, n: 24 }));
  const playable = ribbon(path, () => fw0 + 42, -34, total + 38).poly;

  // ---- hazards: sand
  const sand = [];
  const addSand = (b, depth = 0.9) => { sand.push({ poly: blob({ ...b, n: 30 }), e: { c: b.c, rx: b.rx, rz: b.rz, rot: b.rot, depth } }); };
  const nGreen = spec.greenBunkers ?? (par === 3 ? 3 : 2);
  const angles = [-140, 140, -70, 75, 180, 25, -30].slice(0, nGreen);
  angles.forEach((a, i) => {
    const alpha = gAng + (a + (rnd() - 0.5) * 30) * D2R, beta = alpha - gE.rot;
    const rg = (gE.rx * gE.rz) / Math.hypot(gE.rz * Math.cos(beta), gE.rx * Math.sin(beta));
    const br = { rx: 4.5 + rnd() * 3, rz: 3 + rnd() * 2.5 };
    const c = [gE.c[0] + Math.cos(alpha) * (rg + 1.8 + br.rx * 0.6), gE.c[1] + Math.sin(alpha) * (rg + 1.8 + br.rx * 0.6)];
    addSand({ c, ...br, rot: alpha + Math.PI / 2, wob: 0.2, seed: spec.seed * 11 + i });
  });
  const nFw = spec.fwBunkers ?? (par === 3 ? 0 : par === 4 ? 2 : 3);
  const fwSpots = par === 5 ? [205, 245, total * 0.62] : [Math.min(total - 70, 210), Math.min(total - 60, 235), Math.min(total - 90, 190)];
  let fwSide = 1;
  for (let i = 0; i < nFw; i++) {
    const s = fwSpots[i % fwSpots.length] + (rnd() - 0.5) * 16, a = atS(path, s), w = widthAt(s);
    if (i === 0) fwSide = rnd() < 0.5 ? -1 : 1; else fwSide = -fwSide;
    const lat = w + 0.5, rx = 6 + rnd() * 3, rz = 3 + rnd() * 2;
    addSand({ c: [a.x - a.tz * lat * fwSide, a.z + a.tx * lat * fwSide], rx, rz, rot: Math.atan2(a.tz, a.tx), wob: 0.22, seed: spec.seed * 13 + i });
  }
  for (let i = 0; i < (spec.waste || 0); i++) {
    const s = total * (0.3 + 0.5 * rnd()), a = atS(path, s), side = rnd() < 0.5 ? -1 : 1, w = widthAt(s) + 12 + rnd() * 10;
    addSand({ c: [a.x - a.tz * w * side, a.z + a.tx * w * side], rx: 16 + rnd() * 8, rz: 6 + rnd() * 3, rot: Math.atan2(a.tz, a.tx) + (rnd() - 0.5) * 0.3, wob: 0.3, seed: spec.seed * 17 + i }, 0.4);
  }

  // ---- hazards: water
  const water = [];
  const addWater = (shape, kind) => { const poly = shape.poly || shape; water.push({ poly, e: shape.e || null, kind, dn: shape.dn || null }); };
  for (const h of hz) {
    if (h.type === 'carry') {
      const depth = h.depth ?? 26, sc = h.back - depth / 2, a = atS(path, sc), wide = h.wide ?? 40;
      const e = { c: [a.x, a.z], rx: depth / 2, rz: wide, rot: Math.atan2(a.tz, a.tx) };
      addWater({ poly: blob({ ...e, wob: 0.12, seed: spec.seed * 19, n: 44 }), e }, 'carry');
    } else if (h.type === 'pond') {
      const a = atS(path, h.s), side = h.side || 1, rz = h.rz ?? 14, rx = h.rx ?? 20, off = widthAt(h.s) + rz + (h.gap ?? 6);
      const e = { c: [a.x - a.tz * off * side, a.z + a.tx * off * side], rx, rz, rot: Math.atan2(a.tz, a.tx) };
      addWater({ poly: blob({ ...e, wob: 0.18, seed: spec.seed * 23 + Math.round(h.s), n: 36 }), e }, 'pond');
    } else if (h.type === 'island') {
      const e = { c: gE.c, rx: gE.rx + 17, rz: gE.rz + 17, rot: gE.rot };
      addWater({ poly: blob({ ...e, wob: 0.1, seed: spec.seed * 29, n: 44 }), e }, 'island');
    } else if (h.type === 'creek') {
      const a = atS(path, h.s), half = h.half ?? 3, span = h.span ?? 70, pts = [];
      for (let k = -4; k <= 4; k++) { const lat = (k / 4) * span, wig = Math.sin(k * 1.3 + spec.seed) * 5; pts.push([a.x - a.tz * lat + a.tx * wig, a.z + a.tx * lat + a.tz * wig]); }
      const cp = makePath(pts, 2), rib = ribbon(cp, () => half, 0, cp.total, 2);
      const dn = (x, z) => { let best = Infinity; for (const p of cp.pts) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < best) best = d; } return Math.sqrt(best) / half; };
      addWater({ poly: rib.poly, dn }, 'creek');
    }
  }
  const waterE = water.map((w) => ({ c: w.e ? w.e.c : [0, 0], ...(w.e || {}), shore: shoreOf(w) }));

  // ---- the ground
  const chord = { x0: 0, z0: 0, dx: end.x / Math.hypot(end.x, end.z), dz: end.z / Math.hypot(end.x, end.z), len: Math.hypot(end.x, end.z) };
  const relief = RELIEF[spec.relief || 'rolling'];
  const mounds = [];
  for (let i = 0; i < relief.mounds; i++) {
    const s = total * (0.08 + 0.82 * rnd()), a = atS(path, s), side = rnd() < 0.5 ? -1 : 1, inFw = i % 5 === 4;
    if (s > total - 38 && !inFw) continue;
    const h = (relief.h[0] + rnd() * (relief.h[1] - relief.h[0])) * (inFw ? 0.14 : 1), r = relief.r[0] + rnd() * (relief.r[1] - relief.r[0]);
    const lat = inFw ? (rnd() - 0.5) * widthAt(s) : widthAt(s) + 6 + r * 0.95 + rnd() * 26;
    if (inFw && s > total - 60) continue;
    mounds.push({ c: [a.x - a.tz * lat * side, a.z + a.tx * lat * side], r: inFw ? r * 1.2 : r, rz: (inFw ? r * 1.2 : r) * (0.7 + 0.5 * rnd()), rot: Math.atan2(a.tz, a.tx) + (rnd() - 0.5), h });
  }
  const tilt = spec.green?.tilt ?? (0.012 + rnd() * 0.018), ta = rnd() * Math.PI * 2;
  const gHumps = [0, 1].map(() => ({ c: [gE.c[0] + (rnd() - 0.5) * gE.rx, gE.c[1] + (rnd() - 0.5) * gE.rz], r: 5 + rnd() * 3, h: (rnd() < 0.5 ? -1 : 1) * (0.12 + rnd() * 0.16) }));
  const T = compileTerrain({
    chord, elev: spec.elev || 0, rolling: { amp: relief.amp, wl: 38, seed: spec.seed }, mounds,
    plateaus: [{ c: [0, 0], r: 7, h: spec.teeRise ?? 0.5 }, { c: gE.c, r: gE.rx + 5, h: spec.greenRise ?? 0.3 }],
    flat: [{ ...gE, rx: gE.rx + 3, rz: gE.rz + 3 }, { ...teeE, c: [0, 0], rot: Math.atan2(start0.tz, start0.tx), rx: 8, rz: 8 }],
    green: { ...gE, gx: Math.cos(ta) * tilt, gz: Math.sin(ta) * tilt, humps: gHumps },
    levels: teeS ? [{ c: tee, r: 4.5 }] : [], bunkers: sand.map((s) => s.e), lakes: waterE.map((w, i) => ({ ...w, dn: water[i].dn || undefined })),
    greenKeep: water.some((w) => w.kind === 'island'),
  });
  const height = T.height;

  // ---- the surface under any point
  const exact = (x, z) => {
    if (green.contains(x, z)) return CODE.green;
    if (fringe.contains(x, z)) return CODE.fringe;
    if (teePoly.contains(x, z)) return CODE.tee;
    for (const s of sand) if (s.poly.contains(x, z)) return CODE.sand;
    for (const w of water) if (w.poly.contains(x, z)) return CODE.water;
    for (const f of fairways) if (f.poly.contains(x, z)) return CODE.fairway;
    if (!playable.contains(x, z)) return CODE.oob;
    for (const c of cuts) if (c.contains(x, z)) return CODE.rough;
    return CODE.deep;
  };
  const bounds = { minX: playable.minX - 6, maxX: playable.maxX + 6, minZ: playable.minZ - 6, maxZ: playable.maxZ + 6 };
  const CELL = 2, nx = Math.ceil((bounds.maxX - bounds.minX) / CELL), nz = Math.ceil((bounds.maxZ - bounds.minZ) / CELL);
  const corner = new Uint8Array((nx + 1) * (nz + 1)), grid = new Uint8Array(nx * nz);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) corner[j * (nx + 1) + i] = exact(bounds.minX + i * CELL, bounds.minZ + j * CELL);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = corner[j * (nx + 1) + i], b = corner[j * (nx + 1) + i + 1], c = corner[(j + 1) * (nx + 1) + i], d = corner[(j + 1) * (nx + 1) + i + 1];
    grid[j * nx + i] = a === b && b === c && c === d ? a : 255;
  }
  const surfaceCode = (x, z) => {
    const i = Math.floor((x - bounds.minX) / CELL), j = Math.floor((z - bounds.minZ) / CELL);
    if (i < 0 || j < 0 || i >= nx || j >= nz) return CODE.oob;
    const v = grid[j * nx + i];
    return v === 255 ? exact(x, z) : v;
  };

  // ---- trees (only in the deep rough, never near a hazard, the tee or the green)
  const trees = [], tr = theme.trees, kinds = tr.kinds;
  const tryTree = (x, z, kind, scale) => {
    const k = TREE_KINDS[kind];
    if (Math.hypot(x - gE.c[0], z - gE.c[1]) < gE.rx + 18 || Math.hypot(x, z) < 14 || Math.hypot(x - tee[0], z - tee[1]) < 14) return;
    const inside = surfaceCode(x, z);
    if (inside !== CODE.deep && inside !== CODE.oob) return;
    for (const dx of [-k.r * scale, k.r * scale]) for (const dz of [-k.r * scale, k.r * scale]) { const c = surfaceCode(x + dx, z + dz); if (c !== CODE.deep && c !== CODE.oob) return; }
    trees.push({ x, z, y: height(x, z), kind, s: scale, r: k.r * scale, h: k.h * scale });
  };
  for (let s = -20; s < total + 30 && trees.length < 320; s += 8) for (const side of [-1, 1]) {
    const a = atS(path, s);
    for (let row = 0; row < 3; row++) {
      const p = row === 0 ? tr.density : row === 1 ? tr.density * 0.7 * tr.edge : tr.edge;
      if (rnd() > p) continue;
      const lat = widthAt(clamp(s, 0, total)) + 9 + row * 17 + rnd() * 14 + (row === 2 ? 10 : 0);
      tryTree(a.x - a.tz * lat * side + (rnd() - 0.5) * 5, a.z + a.tx * lat * side + (rnd() - 0.5) * 5, kinds[Math.floor(rnd() * kinds.length)], 0.8 + rnd() * 0.7);
    }
  }
  const TC = 10, tmap = new Map();
  for (const t of trees) { const key = Math.floor(t.x / TC) + ',' + Math.floor(t.z / TC); (tmap.get(key) || tmap.set(key, []).get(key)).push(t); }

  return {
    name: spec.name, par, length: Math.round(total - teeS), teeS, tee, pin, path, theme, bounds, spec,
    shapes: { fairways, cuts, green, fringe, greenE: gE, tee: teePoly, teeE, sand, water, playable },
    height, surfaceCode, surfaceAt: (x, z) => SURFACE_CODES[surfaceCode(x, z)],
    trees, treesNear(x, z) { const i = Math.floor(x / TC), j = Math.floor(z / TC), out = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = tmap.get((i + a) + ',' + (j + b)); if (l) for (const t of l) out.push(t); } return out; },
    waterLevel: (i) => T.lakes[i]?.level ?? 0,
  };

  function shoreOf(w) {
    const p = w.poly.pts, out = [], n = 16;
    for (let i = 0; i < n; i++) { const q = p[Math.floor((i / n) * p.length)]; out.push([q[0], q[1]]); }
    return out;
  }
}

/** Problems with a designed hole (empty list = fine): tee and pin on the right surface, sane slopes, trees only in the deep rough. */
export function validateHole(h) {
  const bad = [];
  if (h.surfaceAt(h.tee[0], h.tee[1]) !== 'tee') bad.push('tee is not on the tee box');
  if (h.surfaceAt(h.pin[0], h.pin[1]) !== 'green') bad.push('pin is not on the green');
  if (h.shapes.green.area() < 60) bad.push('green too small');
  if (h.shapes.fairways.every((f) => f.poly.area() < 500)) bad.push('no fairway');
  if (![3, 4, 5].includes(h.par)) bad.push('par must be 3, 4 or 5');
  if (Math.abs(h.length + h.teeS - h.spec.length) > h.spec.length * 0.12) bad.push(`path length ${h.length} is far from ${h.spec.length}`);
  const slope = (x, z) => Math.hypot((h.height(x + 0.5, z) - h.height(x - 0.5, z)) / 1, (h.height(x, z + 0.5) - h.height(x, z - 0.5)) / 1);
  const nearHazard = (x, z) => [[5, 0], [-5, 0], [0, 5], [0, -5], [4, 4], [-4, -4], [4, -4], [-4, 4]].some(([dx, dz]) => { const c = h.surfaceAt(x + dx, z + dz); return c === 'sand' || c === 'water'; });
  let worstFw = 0, worstGreen = 0;
  for (const f of h.shapes.fairways) for (const s of f.strips) for (const t of [0.15, 0.5, 0.85]) { const x = s.l[0] + (s.r[0] - s.l[0]) * t, z = s.l[1] + (s.r[1] - s.l[1]) * t; if (h.surfaceAt(x, z) === 'fairway' && !nearHazard(x, z)) worstFw = Math.max(worstFw, slope(x, z)); }
  const g = h.shapes.greenE;
  for (let a = 0; a < 16; a++) for (const k of [0.3, 0.8]) { const x = g.c[0] + (Math.cos(a * 0.39) * g.rx * k) * Math.cos(g.rot) - (Math.sin(a * 0.39) * g.rz * k) * Math.sin(g.rot), z = g.c[1] + (Math.cos(a * 0.39) * g.rx * k) * Math.sin(g.rot) + (Math.sin(a * 0.39) * g.rz * k) * Math.cos(g.rot); if (h.surfaceAt(x, z) === 'green') worstGreen = Math.max(worstGreen, slope(x, z)); }
  if (worstFw > 0.24) bad.push(`fairway slope ${worstFw.toFixed(2)} is too steep`);
  if (worstGreen > 0.1) bad.push(`green slope ${worstGreen.toFixed(2)} is too steep`);
  for (const t of h.trees) { const c = h.surfaceAt(t.x, t.z); if (c !== 'deep' && c !== 'oob') bad.push(`tree on ${c}`); }
  if (!Number.isFinite(h.height(h.tee[0], h.tee[1])) || !Number.isFinite(h.height(h.pin[0], h.pin[1]))) bad.push('height is not finite');
  return bad;
}
