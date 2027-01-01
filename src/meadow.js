// Planting that makes a course look alive: grass tufts, flowers and bushes in the rough, and woodland beyond the edge of play.
// View only: the sim never reads it, so the ball passes through. Seeded by the hole, so a hole always looks the same.
import * as THREE from 'three';
import { forkRng } from '@prime-time/engine/core/rng.js';
import { atS } from './geom.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// per theme: flower colours, two tuft greens, leaf greens for bushes and far trees, and how thick each is (1 = parkland)
export const MEADOW = {
  links:    { flowers: [0xf2e15a, 0xb48ad8, 0xffffff], tufts: [0xb9b458, 0x74993a], leaves: [0x4f7a32, 0x6f9440], flower: 0.6, tuft: 1.4, wood: 0.25 },
  parkland: { flowers: [0xffffff, 0xf6d84e, 0x8ab4f0], tufts: [0x4f9a3e, 0x6cb24a], leaves: [0x2f6e2c, 0x4c9038, 0x6aa84a], flower: 1, tuft: 1, wood: 1 },
  magnolia: { flowers: [0xff6fa8, 0xffffff, 0xd84f8a], tufts: [0x54a844, 0x72bc50], leaves: [0x2c6c30, 0x46903c, 0x5ea848], flower: 1.6, tuft: 0.7, wood: 1.1 },
  desert:   { flowers: [0xf2a93a, 0xe8603a, 0xf6e27a], tufts: [0xb9a45c, 0x8f9a52], leaves: [0x6f8a46, 0x8a9650], flower: 0.35, tuft: 0.6, wood: 0.12 },
  ocean:    { flowers: [0xf29ac0, 0xffffff, 0xf6d84e], tufts: [0x8fa850, 0xb6b664], leaves: [0x4f7a3a, 0x6c9044], flower: 0.9, tuft: 1.3, wood: 0 },
  alpine:   { flowers: [0x6f8cf0, 0xf6e04e, 0xffffff, 0xc87ae0], tufts: [0x4a9448, 0x68ac54], leaves: [0x24573a, 0x367046], flower: 1.7, tuft: 1.1, wood: 1.3 },
  tropical: { flowers: [0xff4f6a, 0xffa23a, 0xff6fd0], tufts: [0x5cb83e, 0x86cc4c], leaves: [0x2f8c3a, 0x55ac3e, 0x78c048], flower: 1.3, tuft: 1.1, wood: 0 },
  autumn:   { flowers: [0xe8602a, 0xf2b23a, 0xb83a2a], tufts: [0xc0a048, 0x9a9a44], leaves: [0xc8601e, 0xd89a2a, 0x8a3a22, 0x6f7a30], flower: 0.7, tuft: 1.1, wood: 1.1 },
  metro:    { flowers: [0xffffff, 0xf29ac0, 0xf6d84e], tufts: [0x4f9a42, 0x6cae4c], leaves: [0x2f6a34, 0x559040, 0xb8872e], flower: 1, tuft: 0.7, wood: 0.6 },
  oldtown:  { flowers: [0xd84f4f, 0xf6d84e, 0x9a7ad8], tufts: [0x5a9a44, 0x78ac50], leaves: [0x35682e, 0x578a3a, 0x759a44], flower: 1.2, tuft: 1, wood: 0.9 },
};

/** Where everything goes (pure): { tufts, flowers, bushes, wood }, each a list of { x, z, s, c } (size and colour). `scale` thins it on a weaker device. */
export function meadowSpots(hole, scale = 1) {
  const m = MEADOW[hole.theme.id], rnd = forkRng(hole.spec.seed, 'meadow'), b = hole.bounds, w = b.maxX - b.minX, d = b.maxZ - b.minZ;
  const out = { tufts: [], flowers: [], bushes: [], wood: [] }, pick = (list) => list[Math.floor(rnd() * list.length)];
  const rough = (x, z) => { const s = hole.surfaceAt(x, z); return s === 'rough' || s === 'deep'; };
  const free = (x, z, r) => hole.trees.every((t) => Math.hypot(t.x - x, t.z - z) > r + (t.trunk ?? 0.5));
  // patches, not an even sprinkle: a centre in the rough, then plants round it
  const patches = (list, total, per, radius, size, colours) => {
    const want = Math.round(total * scale);
    for (let k = 0; k < want * 3 && list.length < want; k++) {
      // beside the line of play, where the camera sees it
      const on = atS(hole.path, rnd() * hole.path.total), off = (rnd() < 0.5 ? -1 : 1) * (9 + rnd() * 32);
      const cx = on.x + on.tz * off, cz = on.z - on.tx * off, c = pick(colours);
      if (!rough(cx, cz)) continue;
      for (let i = 0; i < per && list.length < want; i++) {
        const a = rnd() * 6.283, r = Math.sqrt(rnd()) * radius, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
        if (rough(x, z) && free(x, z, 0.3)) list.push({ x, z, s: size * (0.7 + rnd() * 0.6), c });
      }
    }
  };
  patches(out.tufts, 5000 * m.tuft, 14, 4, 1.25, m.tufts);
  patches(out.flowers, 2400 * m.flower, 26, 3, 1.35, m.flowers);
  // bushes only in the deep rough, away from the line of play
  for (let k = 0; k < 1500 && out.bushes.length < Math.round(220 * scale); k++) {
    const x = b.minX + rnd() * w, z = b.minZ + rnd() * d;
    if (hole.surfaceAt(x, z) === 'deep' && free(x, z, 1.5)) out.bushes.push({ x, z, s: 0.6 + rnd() * 0.9, c: pick(m.leaves) });
  }
  // woodland beyond the edge of play, in clumps of mixed heights
  const want = Math.round(420 * m.wood * scale);
  for (let k = 0; k < want * 5 && out.wood.length < want; k++) {
    const x = b.minX - 30 + rnd() * (w + 60), z = b.minZ - 20 + rnd() * (d + 70);
    const inside = x > b.minX && x < b.maxX && z > b.minZ && z < b.maxZ;
    if (inside && hole.surfaceAt(x, z) !== 'oob') continue;
    out.wood.push({ x, z, s: 0.7 + rnd() * 0.9, c: pick(m.leaves) });
  }
  return out;
}

function instanced(hole, list, geo, { lift = 0, shadow = false } = {}) {
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), Math.max(1, list.length));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  list.forEach((p, i) => {
    q.setFromAxisAngle(up, (p.x * 13.7 + p.z * 7.3) % 6.283);
    m.compose(new THREE.Vector3(p.x, hole.height(p.x, p.z) + lift * p.s, p.z), q, new THREE.Vector3(p.s, p.s, p.s));
    mesh.setMatrixAt(i, m); mesh.setColorAt(i, col.set(p.c));
  });
  mesh.count = list.length; mesh.castShadow = shadow; mesh.computeBoundingSphere();
  return mesh;
}

/** A clump of rounded lumps [x, y, z, radius], smooth shaded, as one geometry (so a clump costs no extra draw call). */
function clump(lumps) {
  const parts = lumps.map(([x, y, z, r]) => { let g = new THREE.IcosahedronGeometry(r, 1); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g); g.computeVertexNormals(); g.translate(x, y, z); return g; });
  return mergeGeometries(parts);
}
/** Three thin blades leaning apart. */
function tuftGeo() {
  const pos = [];
  for (let k = 0; k < 3; k++) { const a = k * 2.1, c = Math.cos(a), s = Math.sin(a); pos.push(-0.05 * s, 0, 0.05 * c, 0.05 * s, 0, -0.05 * c, 0.16 * c, 0.42, 0.16 * s); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length / 3).fill([0, 1, 0]).flat(), 3));
  return g;
}

export function buildMeadow(hole, scale = 1) {
  const spots = meadowSpots(hole, scale), group = new THREE.Group();
  const soft = hole.theme.soft;
  const tree = soft ? clump([[0, 0.3, 0, 2.5], [-1.9, -1, 0.7, 1.9], [1.9, -0.8, -0.6, 2], [0.2, 2.2, 0.3, 1.8]]) : new THREE.IcosahedronGeometry(3, 0); tree.scale(1, soft ? 1.15 : 1.35, 1);
  const bush = soft ? clump([[0, 0, 0, 0.65], [-0.6, -0.15, 0.25, 0.48], [0.6, -0.12, -0.2, 0.52]]) : new THREE.IcosahedronGeometry(0.8, 0); bush.scale(1.2, soft ? 0.9 : 0.8, 1.1);
  group.add(instanced(hole, spots.tufts, tuftGeo()), instanced(hole, spots.flowers, new THREE.OctahedronGeometry(0.11, 0), { lift: 0.2 }),
    instanced(hole, spots.bushes, bush, { lift: 0.35, shadow: true }), instanced(hole, spots.wood, tree, { lift: 3.2 }));
  return group;
}
