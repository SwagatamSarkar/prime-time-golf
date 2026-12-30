// Venue dressing: one landmark per course, pennants and marquees, and a shore with reeds and lily pads on the ponds.
// View only: the sim never reads any of it, so the ball passes through. The same hole always gets the same spots.
import * as THREE from 'three';
import { forkRng } from '@prime-time/engine/core/rng.js';
import { atS } from './geom.js';

/** The landmark each course is known by, and its pennant colour. Keyed by course theme. */
export const VENUE = {
  links: { landmark: 'windmill', pennant: 0xf2e15a }, parkland: { landmark: 'gazebo', pennant: 0x2f9a6a }, magnolia: { landmark: 'pavilion', pennant: 0xff6fa8 },
  desert: { landmark: 'arch', pennant: 0xe8603a }, ocean: { landmark: 'beacon', pennant: 0x2f80ed }, alpine: { landmark: 'chalet', pennant: 0xd8453c },
  tropical: { landmark: 'huts', pennant: 0xffa23a }, autumn: { landmark: 'barn', pennant: 0xc8601e }, metro: { landmark: 'fountain', pennant: 0xffffff }, oldtown: { landmark: 'clock', pennant: 0x8a3a8a },
};

const DRY = new Set(['rough', 'deep', 'oob']);
/** Is there dry ground, off the fairway, for a circle of radius r at (x, z)? */
function open(hole, x, z, r) {
  for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7]]) if (!DRY.has(hole.surfaceAt(x + dx, z + dz))) return false;
  return true;
}
/** The best spot beside the line of play between shares `from` and `to` of it (measured from the tee in use): dry, off the fairway, with as few trees as possible. { x, z, y, yaw } (local +z faces the line). */
export function besideLine(hole, { from, to, side = 1, r = 6 }) {
  let best = null, score = Infinity;
  for (const s of [side, -side]) for (let off = 22; off <= 60; off += 3) for (let k = 0; k <= 6; k++) {
    const t0 = hole.teeS || 0, on = atS(hole.path, t0 + (hole.path.total - t0) * (from + ((to - from) * k) / 6)), x = on.x + on.tz * off * s, z = on.z - on.tx * off * s;
    if (!open(hole, x, z, r)) continue;
    const n = hole.trees.filter((t) => Math.hypot(t.x - x, t.z - z) < r + t.r).length, v = n * 100 + off + (s === side ? 0 : 20);
    if (v < score) { score = v; best = { x, z, y: hole.height(x, z), yaw: Math.atan2(on.x - x, on.z - z) }; }
  }
  return best;
}
/** Where the landmark and the two marquees go on a hole. The landmark is well up the hole, so it shows from the tee; its side alternates with the hole's seed. */
export function venueSpots(hole) {
  const side = hole.spec.seed % 2 ? 1 : -1;
  return { landmark: besideLine(hole, { from: 0.24, to: 0.46, side, r: 8 }), tents: [besideLine(hole, { from: 0.82, to: 1, side: -side, r: 4 }), besideLine(hole, { from: 0.08, to: 0.22, side: -side, r: 4 })].filter(Boolean) };
}
/** Pennant poles along both sides of the first stretch of the hole. */
export function pennantSpots(hole) {
  const out = [];
  const from = hole.teeS || 0;
  for (let s = 24; s <= Math.min(96, (hole.path.total - from) * 0.6); s += 12) for (const side of [-1, 1]) {
    const on = atS(hole.path, from + s);
    for (let off = 11; off <= 30; off += 2) {
      const x = on.x + on.tz * off * side, z = on.z - on.tx * off * side;
      if (!['rough', 'deep'].includes(hole.surfaceAt(x, z))) continue;
      if (hole.trees.every((t) => Math.hypot(t.x - x, t.z - z) > t.r)) out.push({ x, z, y: hole.height(x, z) });
      break;
    }
  }
  return out;
}

const mat = (color, extra) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
function add(g, geo, color, x, y, z, ry = 0) { const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; g.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), cone = (r, h, n = 4) => new THREE.ConeGeometry(r, h, n);

/** Each builder fills a group with its foot at y = 0 and may return an update(seconds) for what moves. */
export const LANDMARKS = {
  windmill(g) {
    add(g, cyl(2, 3.2, 10, 8), 0xe8e0cc, 0, 5, 0); add(g, cone(2.6, 2.6, 8), 0x7a3a2a, 0, 11.3, 0);
    const sails = new THREE.Group(); sails.position.set(0, 9.6, 2.9);
    for (let i = 0; i < 4; i++) { const arm = new THREE.Group(); arm.rotation.z = (i * Math.PI) / 2; add(arm, box(0.25, 7, 0.2), 0x5a3a26, 0, 3.5, 0); add(arm, box(1.3, 5, 0.08), 0xf4f0e4, 0.7, 4.3, 0); sails.add(arm); }
    g.add(sails);
    return (t) => { sails.rotation.z = t * 0.5; };
  },
  gazebo(g) {
    add(g, cyl(4, 4.3, 0.6, 8), 0xcfc7b4, 0, 0.3, 0);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; add(g, cyl(0.16, 0.16, 3.4, 6), 0xffffff, Math.cos(a) * 3.4, 2.3, Math.sin(a) * 3.4); }
    add(g, cone(4.6, 2.4, 8), 0x2f6a4a, 0, 5.2, 0); add(g, new THREE.SphereGeometry(0.35, 8, 6), 0xf6d84e, 0, 6.6, 0);
  },
  pavilion(g) {
    add(g, box(12, 0.5, 7), 0xe6e0d0, 0, 0.25, 0);
    for (let x = -5; x <= 5; x += 2.5) add(g, cyl(0.28, 0.32, 4, 8), 0xffffff, x, 2.5, 3);
    add(g, box(10.6, 3.6, 4), 0xfbf7ec, 0, 2.3, -0.8); add(g, box(12, 0.6, 7), 0xffffff, 0, 4.8, 0);
    const roof = add(g, cone(8.4, 2.6, 4), 0x2c5a44, 0, 6.4, 0, Math.PI / 4); roof.scale.z = 0.62;
    for (let x = -3.6; x <= 3.6; x += 2.4) add(g, box(1, 1.8, 0.1), 0x3a5a78, x, 2, 1.25);
  },
  arch(g) {
    const rock = (w, h, d, x, y, ry, c) => add(g, box(w, h, d), c, x, y, 0, ry);
    rock(3.4, 5, 3.2, -5, 2.5, 0.2, 0xb4653c); rock(2.8, 4, 2.8, -4.6, 6.8, -0.15, 0xc27846); rock(4, 6, 3.6, 5, 3, -0.25, 0xa85a36); rock(3, 3.6, 3, 4.4, 7.4, 0.2, 0xc27846);
    rock(12.5, 2.4, 2.8, 0, 9.8, 0.04, 0xb86c40); rock(6, 1.2, 2.4, -1, 11.4, -0.1, 0xcf8a54);
  },
  beacon(g) {
    add(g, cyl(3.6, 4, 1.2, 10), 0x8a8f94, 0, 0.6, 0); add(g, cyl(1.3, 1.9, 9, 10), 0xf4f4f0, 0, 5.6, 0);
    for (const y of [3.4, 7]) add(g, cyl(1.62, 1.72, 1.2, 10), 0xd8453c, 0, y, 0);
    add(g, cyl(1.8, 1.8, 0.3, 10), 0x20242a, 0, 10.2, 0); add(g, cyl(0.9, 0.9, 1.4, 8), 0xfff0a8, 0, 11, 0); add(g, cone(1.4, 1.4, 8), 0xd8453c, 0, 12.4, 0);
  },
  chalet(g) {
    add(g, box(9, 1.4, 6.5), 0x9a9a94, 0, 0.7, 0); add(g, box(8.4, 3.4, 6), 0x8a5a34, 0, 3.1, 0);
    for (const s of [-1, 1]) { const roof = add(g, box(5.6, 0.35, 7.6), 0x5a2a22, s * 2.3, 5.8, 0); roof.rotation.z = -s * 0.55; }
    add(g, box(6, 1.5, 5.9), 0x8a5a34, 0, 5.4, 0); add(g, box(9.2, 0.25, 1.2), 0x6a4228, 0, 3.4, 3.5);
    for (const x of [-2.8, 0, 2.8]) add(g, box(1.1, 1.1, 0.1), 0xf6e2a0, x, 4.2, 3.02);
    add(g, box(1, 2.2, 1), 0x8a8a84, 2.6, 6.8, -1);
  },
  huts(g) {
    for (const [x, z, s] of [[-5, 0, 1], [1, -2, 1.25], [6.5, 0.5, 0.85]]) {
      for (const dx of [-1.6, 1.6]) for (const dz of [-1.3, 1.3]) add(g, cyl(0.15, 0.15, 1.2 * s, 6), 0x6a4a2a, x + dx * s, 0.6 * s, z + dz * s);
      add(g, box(3.8 * s, 2 * s, 3.2 * s), 0xd8a868, x, 2.2 * s, z); add(g, cone(3.4 * s, 2.4 * s, 4), 0xb8903a, x, 4.4 * s, z, Math.PI / 4); add(g, box(0.9 * s, 1.5 * s, 0.1), 0x5a3a22, x, 1.95 * s, z + 1.62 * s);
    }
  },
  barn(g) {
    add(g, box(9, 4.6, 7), 0xa8342a, 0, 2.3, 0);
    for (const s of [-1, 1]) { const roof = add(g, box(5.8, 0.4, 7.8), 0x4a4a50, s * 2.35, 6, 0); roof.rotation.z = -s * 0.6; }
    add(g, box(5.6, 2, 6.9), 0xa8342a, 0, 5.3, 0); add(g, box(3, 3.4, 0.15), 0xf4ead4, 0, 1.7, 3.55);
    add(g, cyl(1.6, 1.6, 8, 10), 0xcfc4ac, 6.6, 4, -1); add(g, new THREE.SphereGeometry(1.6, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0x8a8f94, 6.6, 8, -1);
    for (const [x, z] of [[-6.4, 2], [-7.6, -0.4], [-6, -2.4]]) { const bale = add(g, cyl(0.9, 0.9, 1.4, 10), 0xe2bc54, x, 0.9, z); bale.rotation.z = Math.PI / 2; }
  },
  fountain(g) {
    add(g, cyl(5.4, 5.8, 0.9, 16), 0xd8d2c2, 0, 0.45, 0); add(g, cyl(4.8, 4.8, 0.2, 16), 0x4aa8d8, 0, 0.95, 0);
    add(g, cyl(0.6, 0.9, 2.4, 10), 0xd8d2c2, 0, 2.1, 0); add(g, cyl(2, 1.2, 0.5, 14), 0xd8d2c2, 0, 3.4, 0);
    const jet = add(g, cone(0.55, 4, 8), 0xdff4ff, 0, 5.6, 0);
    return (t) => { jet.scale.y = 1 + 0.12 * Math.sin(t * 5); };
  },
  clock(g) {
    add(g, box(4.4, 12, 4.4), 0xc9a878, 0, 6, 0); add(g, box(5, 0.6, 5), 0x8a6a48, 0, 12.2, 0); add(g, cone(3.6, 5, 4), 0x3a5a5a, 0, 15, 0, Math.PI / 4);
    const face = add(g, cyl(1.4, 1.4, 0.15, 20), 0xfffbe8, 0, 9.6, 2.27); face.rotation.x = Math.PI / 2;
    add(g, box(0.14, 1.05, 0.06), 0x20242a, 0, 10.05, 2.38); add(g, box(0.75, 0.14, 0.06), 0x20242a, 0.3, 9.6, 2.38); add(g, box(1.6, 2.6, 0.12), 0x5a3a26, 0, 1.3, 2.25);
  },
};

function marquee(g, colour) {
  for (const x of [-3, 3]) for (const z of [-2, 2]) add(g, cyl(0.08, 0.08, 2.6, 6), 0xf2f2f2, x, 1.3, z);
  add(g, box(6.4, 0.5, 4.4), 0xffffff, 0, 2.75, 0); const roof = add(g, cone(4.6, 1.8, 4), 0xffffff, 0, 3.9, 0, Math.PI / 4); roof.scale.z = 0.7;
  add(g, box(6.5, 0.18, 4.5), colour, 0, 2.55, 0); add(g, box(3.4, 1, 0.7), colour, 0, 0.5, 1.4);
}

/** The shore of each pond: a pale rim on the waterline, reeds on the bank and lily pads just inside. */
function shores(hole, group) {
  const rnd = forkRng(hole.spec.seed, 'shore'), rim = [], reeds = [], pads = [];
  hole.shapes.water.forEach((w, i) => {
    const pts = w.poly.pts, level = hole.waterLevel(i), n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cz = pts.reduce((a, p) => a + p[1], 0) / n;
    const out = (p, by) => { const d = Math.hypot(p[0] - cx, p[1] - cz) || 1; return [p[0] + ((p[0] - cx) / d) * by, p[1] + ((p[1] - cz) / d) * by]; };
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[(k + 1) % n], a2 = out(a, -0.7), b2 = out(b, -0.7), y = level + 0.06;
      rim.push(a[0], y, a[1], b[0], y, b[1], b2[0], y, b2[1], a[0], y, a[1], b2[0], y, b2[1], a2[0], y, a2[1]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let j = 0; j < len; j += 0.5) {
        const t = j / len, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        if (rnd() < 0.2) { const q = out(p, rnd() * 0.9); if (['rough', 'deep'].includes(hole.surfaceAt(q[0], q[1]))) reeds.push({ x: q[0], y: hole.height(q[0], q[1]), z: q[1], s: 0.7 + rnd() * 0.8 }); }
        if (rnd() < 0.05) { const q = out(p, -(1.2 + rnd() * 2.5)); if (w.poly.contains(q[0], q[1])) pads.push({ x: q[0], y: level + 0.08, z: q[1], s: 0.6 + rnd() * 0.7 }); }
      }
    }
  });
  if (!rim.length) return;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(rim, 3));
  const foam = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xe8f8ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })); foam.renderOrder = 2; group.add(foam);
  const many = (list, g, colour) => {
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(g, mat(colour), list.length), m = new THREE.Matrix4();
    list.forEach((p, i) => { m.makeScale(p.s, p.s, p.s).setPosition(p.x, p.y, p.z); mesh.setMatrixAt(i, m); });
    mesh.computeBoundingSphere(); group.add(mesh);
  };
  many(reeds, cone(0.09, 1.3, 4).translate(0, 0.65, 0), 0x8a9a46);
  many(pads, new THREE.CircleGeometry(0.34, 9, 0.5, 5.6).rotateX(-Math.PI / 2), 0x3f8a3a);
}

/** Everything as one group, plus update(ms) for the sails, the fountain and the pennants. `still` (reduced motion) holds them. */
export function buildVenue(hole) {
  const group = new THREE.Group(), venue = VENUE[hole.theme.id], spots = venueSpots(hole), moving = [], flags = [];
  const place = (s) => { const g = new THREE.Group(); g.position.set(s.x, s.y - 0.15, s.z); g.rotation.y = s.yaw; group.add(g); return g; };
  if (spots.landmark) { const at = place(spots.landmark); at.scale.setScalar(1.7); const u = LANDMARKS[venue.landmark](at); if (u) moving.push(u); } // big enough to read from the tee
  for (const s of spots.tents) marquee(place(s), venue.pennant);
  const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, -0.9, 0, 1.8, -0.45, 0], 3)); shape.computeVertexNormals();
  for (const p of pennantSpots(hole)) {
    add(group, cyl(0.05, 0.05, 3.4, 6), 0xf2f2f2, p.x, p.y + 1.7, p.z);
    const f = add(group, shape, venue.pennant, p.x, p.y + 3.4, p.z); f.material.side = THREE.DoubleSide; flags.push(f);
  }
  shores(hole, group);
  return {
    group,
    update(now, still = false) { const t = still ? 0 : now / 1000; for (const u of moving) u(t); flags.forEach((f, i) => { f.rotation.y = still ? 0 : 0.35 * Math.sin(t * 2.6 + i * 0.7); }); },
  };
}
