// Code-drawn trees, bushes, cacti and rocks (R2 step 5; no asset files). Each kind is two merged, flat-shaded, vertex-coloured geometries at the kind's nominal size
// (metres, from TREE_KINDS in themes.js): a trunk and a crown. view.js scales one instance to a tree's own r and h, and keeps the trunk when the crown is hidden
// to clear the view. Everything is deterministic (hashes of positions, no Math.random), so a tree looks the same every time. View only; the sim never reads this.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const hash3 = (x, y, z) => { const v = Math.sin(Math.round(x * 64) * 12.9898 + Math.round(y * 64) * 78.233 + Math.round(z * 64) * 37.719) * 43758.5453; return v - Math.floor(v); };
const C = (h) => new THREE.Color(h);
const BARK = [C(0x5a3b22), C(0x4a3020)], BARK_PALE = [C(0x8a6a48), C(0x6f5238)];

/** Move every vertex by a deterministic amount (the same for vertices that share a position, so no cracks), then make it flat-faced. */
function rough(geo, amp, sy = 1) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, x + (hash3(x, y, z) - 0.5) * amp, y + (hash3(z, x, y + 3) - 0.5) * amp * sy, z + (hash3(y, z, x + 7) - 0.5) * amp);
  }
  const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); return g;
}
/** Colour each face from `fn(centroidX, centroidY, centroidZ, noise 0..1)`. */
function paint(geo, fn) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, rgb = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    fn(x, y, z, hash3(x * 1.7, y * 1.3, z * 1.9), c);
    for (let k = 0; k < 3; k++) { rgb[(i + k) * 3] = c.r; rgb[(i + k) * 3 + 1] = c.g; rgb[(i + k) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(rgb, 3)); g.deleteAttribute('uv'); return g;
}
const move = (geo, x, y, z, rx = 0, rz = 0) => { if (rx) geo.rotateX(rx); if (rz) geo.rotateZ(rz); geo.translate(x, y, z); return geo; };
const done = (list) => { const g = mergeGeometries(list.map((q) => { const n = q.index ? q.toNonIndexed() : q; n.deleteAttribute('uv'); n.computeVertexNormals(); return n; }), false); g.computeVertexNormals(); return g; };

/** A lumpy leaf mass: a rough icosphere squashed to (rx, ry, rz), lighter on top, darker underneath, speckled with a second tone. */
function blob(cx, cy, cz, rx, ry, rz, a, b, amp = 0.35, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail); g.scale(rx, ry, rz); const r = rough(g, amp);
  const out = paint(r, (x, y, z, n, c) => { const t = y / ry; c.copy(a).lerp(b, n > 0.55 ? (n - 0.55) * 2.2 : 0).multiplyScalar(0.72 + 0.2 * (t + 1) + (n - 0.5) * 0.12); });
  out.translate(cx, cy, cz); return out;
}
/** A tapering trunk from y0 to y1, `bend` metres sideways at the top, with a flared foot. */
function trunk(r0, r1, y0, y1, bend = 0, seg = 6, flare = 0.5, pale = false) {
  const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 4); g.translate(0, (y1 - y0) / 2 + y0, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - y0) / (y1 - y0); p.setX(i, p.getX(i) * (1 + flare * Math.pow(1 - t, 6)) + bend * t * t); }
  const bark = pale ? BARK_PALE : BARK, q = rough(g, 0.05, 0.3);
  return paint(q, (x, y, z, n, c) => { c.copy(bark[0]).lerp(bark[1], n).multiplyScalar(0.8 + 0.3 * Math.min(1, (y - y0) / Math.max(1, y1 - y0))); });
}
/** A drooping cone tier for pines and firs. */
function tier(y, h, r, a, b, sides = 9) {
  const g = new THREE.ConeGeometry(r, h, sides, 2); g.translate(0, y + h / 2, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const rim = (p.getY(i) - y) < h * 0.2; if (rim) { const k = 0.82 + 0.3 * hash3(p.getX(i), 1, p.getZ(i)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) - h * 0.06); } }
  const q = rough(g, 0.12);
  return paint(q, (x, yy, z, n, c) => { const t = (yy - y) / h; c.copy(a).lerp(b, n * 0.8).multiplyScalar(0.62 + 0.5 * t + (n - 0.5) * 0.1); });
}
/** One palm frond: a leaf strip that rises from the crown, arches out and droops. */
function frond(ang, len, wid, a, b, tilt = 0.5) {
  const seg = 5, pos = [], rgb = [], c = new THREE.Color(), cs = Math.cos(ang), sn = Math.sin(ang);
  const at = (t) => { const out = len * t, up = Math.sin(t * 2.2 + tilt) * len * 0.42 - t * t * len * 0.5; return [out * cs, up, out * sn]; };
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg, t1 = (i + 1) / seg, p0 = at(t0), p1 = at(t1), w0 = wid * Math.sin(Math.PI * Math.min(1, t0 * 1.2 + 0.1)), w1 = wid * Math.sin(Math.PI * Math.min(1, t1 * 1.2 + 0.1));
    const l0 = [p0[0] - sn * w0, p0[1], p0[2] + cs * w0], r0 = [p0[0] + sn * w0, p0[1], p0[2] - cs * w0], l1 = [p1[0] - sn * w1, p1[1] - 0.05, p1[2] + cs * w1], r1 = [p1[0] + sn * w1, p1[1] - 0.05, p1[2] - cs * w1];
    for (const v of [l0, r0, l1, r0, r1, l1]) { pos.push(...v); c.copy(a).lerp(b, t0).multiplyScalar(0.8 + 0.3 * (i % 2)); rgb.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3)); return g;
}

const GREENS = { pine: [C(0x1c5530), C(0x2c6e3a)], oak: [C(0x377a32), C(0x56903c)], maple: [C(0xc4561c), C(0xe29a2c)], shrub: [C(0x6f8a44), C(0x8fa254)], azalea: [C(0xd8508a), C(0xf08ab6)] };

// kind -> { trunk: BufferGeometry | null, crown: BufferGeometry, double: crown is drawn on both sides }
const BUILD = {
  pine: (k) => ({ trunk: trunk(0.5, 0.18, 0, k.h * 0.9, 0, 6, 0.6), crown: done([0, 1, 2, 3, 4].map((i) => tier(1.6 + i * 2.0, 4.3 - i * 0.35, k.r * (1 - i * 0.19), GREENS.pine[0], GREENS.pine[1]))) }),
  oak: (k) => ({
    trunk: done([trunk(0.9, 0.5, 0, k.h * 0.55, 0.2, 7, 0.7), move(trunk(0.3, 0.14, 0, 3.2, 0, 5, 0), 0.5, k.h * 0.45, 0, 0, -0.75), move(trunk(0.28, 0.13, 0, 3, 0, 5, 0), -0.4, k.h * 0.42, 0.3, 0.6, 0.7)]),
    crown: done([[0, 7.2, 0, 3.4, 2.4, 3.4], [-2.4, 6.2, 0.6, 2.6, 2, 2.5], [2.5, 6.4, -0.5, 2.7, 2.1, 2.6], [0.4, 8.6, 0.6, 2.4, 1.9, 2.3], [-0.6, 5.7, -2, 2.3, 1.8, 2.2], [1, 5.8, 2.2, 2.2, 1.7, 2.1]].map(([x, y, z, rx, ry, rz], i) => blob(x, y, z, rx, ry, rz, GREENS.oak[i % 2], GREENS.oak[(i + 1) % 2]))),
  }),
  maple: (k) => ({
    trunk: done([trunk(0.75, 0.4, 0, k.h * 0.5, -0.15, 7, 0.7, true), move(trunk(0.26, 0.12, 0, 2.8, 0, 5, 0), -0.4, k.h * 0.42, 0, 0, 0.8), move(trunk(0.24, 0.12, 0, 2.6, 0, 5, 0), 0.3, k.h * 0.4, 0.2, -0.6, -0.7)]),
    crown: done([[0, 6.4, 0, 3.2, 2.2, 3.2], [-2.3, 5.6, 0.4, 2.4, 1.8, 2.3], [2.3, 5.8, -0.4, 2.5, 1.9, 2.4], [0.2, 7.9, 0.4, 2.2, 1.7, 2.1], [-0.5, 5.2, -1.9, 2.1, 1.6, 2.0]].map(([x, y, z, rx, ry, rz], i) => blob(x, y, z, rx, ry, rz, GREENS.maple[i % 2], GREENS.maple[(i + 1) % 2]))),
  }),
  palm: (k) => ({
    trunk: done([trunk(0.45, 0.24, 0, k.h * 0.88, 1.1, 8, 0.5, true)]),
    crown: done([...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => move(frond((i / 9) * Math.PI * 2 + 0.2 * (i % 2), 3.6 + 0.5 * (i % 3), 0.45, C(0x2f7a32), C(0x6aa84a), 0.35 + 0.15 * (i % 2)), 1.1, k.h * 0.88, 0)), move(paint(new THREE.IcosahedronGeometry(0.28, 0), (x, y, z, n, c) => c.setHex(0x4a3a1a)), 1.1, k.h * 0.85, 0)]),
    double: true,
  }),
  cactus: (k) => {
    const a = C(0x4f8a44), b = C(0x6aa050), col = (g) => paint(g, (x, y, z, n, c) => c.copy(a).lerp(b, n).multiplyScalar(0.8 + 0.25 * Math.min(1, y / k.h)));
    const stem = (r, y0, y1) => col(rough(new THREE.CylinderGeometry(r * 0.9, r, y1 - y0, 8, 3).translate(0, (y1 - y0) / 2 + y0, 0), 0.04));
    return { trunk: null, crown: done([stem(0.42, 0, k.h * 0.92), col(rough(new THREE.SphereGeometry(0.38, 8, 5).translate(0, k.h * 0.92, 0), 0.04)),
      stem(0.26, 1.4, 2.8).translate(0.55, 0, 0), stem(0.26, 0.1, 1.4).translate(0.55, 0, 0).translate(0, 0.0, 0), col(rough(new THREE.CylinderGeometry(0.26, 0.26, 0.6, 7).rotateZ(Math.PI / 2).translate(0.28, 1.4, 0), 0.03)),
      stem(0.22, 1.9, 3).translate(-0.5, 0, 0.1), col(rough(new THREE.CylinderGeometry(0.22, 0.22, 0.55, 7).rotateZ(Math.PI / 2).translate(-0.25, 1.9, 0.1), 0.03))]) };
  },
  rock: (k) => { const g = new THREE.DodecahedronGeometry(1, 1); g.scale(k.r, k.h * 0.7, k.r * 0.85); g.translate(0, k.h * 0.3, 0);
    return { trunk: null, crown: paint(rough(g, 0.35), (x, y, z, n, c) => c.setHex(0x8a8478).lerp(C(0xb4aa98), n > 0.6 ? 0.5 : 0).lerp(C(0x5a564e), n < 0.25 ? 0.5 : 0).multiplyScalar(0.8 + 0.3 * Math.min(1, y / k.h))) }; },
  shrub: (k) => ({ trunk: null, crown: done([[0, 0.55, 0, 1.4, 0.85, 1.3], [-0.9, 0.4, 0.5, 0.9, 0.6, 0.9], [0.9, 0.42, -0.4, 1, 0.65, 0.95], [0.1, 0.9, 0.2, 0.8, 0.55, 0.8]].map(([x, y, z, rx, ry, rz], i) => blob(x, y, z, rx, ry, rz, GREENS.shrub[i % 2], GREENS.shrub[(i + 1) % 2], 0.2, 1))) }),
  azalea: (k) => ({ trunk: null, crown: done([[0, 0.7, 0, 1.6, 1, 1.5], [-0.9, 0.55, 0.5, 1, 0.75, 1], [1, 0.6, -0.3, 1.1, 0.8, 1], [0.2, 1.1, 0.1, 0.9, 0.6, 0.85]].map(([x, y, z, rx, ry, rz], i) => blob(x, y, z, rx, ry, rz, GREENS.azalea[i % 2], GREENS.azalea[(i + 1) % 2], 0.18, 1))) }),
};

// ------------------------------------------------------------ the soft look: rounded, clumped shapes with smooth shading
/** One normal per position, so neighbouring faces shade as one surface. */
export function smoothNormals(g) {
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), key = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), s = sum.get(k) || [0, 0, 0]; s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); sum.set(k, s); }
  for (let i = 0; i < p.count; i++) { const [x, y, z] = sum.get(key(i)), l = Math.hypot(x, y, z) || 1; n.setXYZ(i, x / l, y / l, z / l); }
  return g;
}
/** A rounded leaf mass, coloured per vertex: darker underneath, lighter on top. */
function puff(cx, cy, cz, rx, ry, rz, a, b, detail) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.scale(rx, ry, rz); g = rough(g, 0.16);
  const p = g.attributes.position, rgb = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / ry, n = hash3(p.getX(i) * 1.7, p.getY(i) * 1.3, p.getZ(i) * 1.9);
    c.copy(a).lerp(b, Math.max(0, t) * 0.8).multiplyScalar(0.74 + 0.22 * (t + 1) + (n - 0.5) * 0.14);
    rgb[i * 3] = c.r; rgb[i * 3 + 1] = c.g; rgb[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(rgb, 3)); g.translate(cx, cy, cz); return g;
}
const SOFT = {
  pine: (k) => ({ trunk: BUILD.pine(k).trunk, crown: smoothNormals(done([0, 1, 2, 3, 4].map((i) => tier(1.6 + i * 2.0, 4.3 - i * 0.35, k.r * (1 - i * 0.19), GREENS.pine[0], GREENS.pine[1], 14)))) }),
  shrub: () => ({ trunk: null, crown: smoothNormals(done([[0, 0.62, 0, 1.2, 0.95, 1.15], [-0.95, 0.42, 0.5, 0.85, 0.62, 0.85], [0.95, 0.45, -0.4, 0.95, 0.7, 0.9], [0.15, 1.05, 0.2, 0.72, 0.58, 0.72], [0.55, 0.3, 0.85, 0.65, 0.46, 0.65], [-0.5, 0.35, -0.8, 0.7, 0.5, 0.7]].map(([x, y, z, rx, ry, rz], i) => puff(x, y, z, rx, ry, rz, GREENS.shrub[i % 2], GREENS.shrub[1], i ? 1 : 2)))) }),
};

const cache = new Map();
/** { trunk: Geometry | null, crown: Geometry, double } for a kind at its nominal size; built once and shared by every hole. */
export function treeParts(kind, kinds, soft = false) {
  const key = soft && SOFT[kind] ? `soft-${kind}` : kind;
  if (!cache.has(key)) cache.set(key, (key === kind ? BUILD : SOFT)[kind](kinds[kind]));
  return cache.get(key);
}
export const TREE_KIND_IDS = Object.keys(BUILD);
