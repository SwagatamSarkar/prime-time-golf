// Distant scenery beyond the course: mountains, headlands, a lighthouse, islands, hills with a barn, mesas, a clubhouse.
// Code-drawn low-poly shapes in a ring around the player, far beyond the fog, tinted toward the fog colour so they read as
// distant. The group follows the camera (like the sky) so it never gets closer. View only.
import * as THREE from 'three';

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hashStr = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/** The shapes for a kind: a list of { make(): Mesh, a: angle, d: distance, depth } placed by the builder. Exported for tests. */
export const KINDS = ['mountains', 'coast', 'island', 'hills', 'mesas', 'clubhouse'];

export function buildBackdrop(theme) {
  const kind = theme.backdrop || 'hills', rnd = rng(hashStr(theme.id) + 11), group = new THREE.Group(), tints = [];
  const base = new THREE.Color(theme.palette.outer);
  const add = (geo, color, x, y, z, depth, sx = 1, sy = 1, sz = 1, ry = 0) => {
    const mat = new THREE.MeshBasicMaterial({ color, fog: false }), m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; m.frustumCulled = false; group.add(m); tints.push({ mat, c: new THREE.Color(color), depth }); return m;
  };
  const ring = (n, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * (Math.PI * 2 / n) * 0.8; f(a, i); } };
  const at = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
  const cone = (s = 6) => new THREE.ConeGeometry(1, 1, s), cyl = (s = 8) => new THREE.CylinderGeometry(1, 1, 1, s), box = () => new THREE.BoxGeometry(1, 1, 1), sph = () => new THREE.SphereGeometry(1, 10, 6);
  const green = new THREE.Color(theme.palette.deep).multiplyScalar(0.8);

  // a clubhouse with a flagpole, far out; Magnolia's is nearer and bigger, the others a small one at the edge of the view
  const clubhouse = (a, d, s, roof = 0x4a5560) => { const [x, z] = at(a, d), face = -a + Math.PI / 2;
    add(box(), 0xf4f1e8, x, 11 * s, z, 0.3, 70 * s, 22 * s, 26 * s, face); add(box(), 0xf4f1e8, x, 22 * s, z, 0.3, 30 * s, 14 * s, 22 * s, face);
    add(cone(4), roof, x, 34 * s, z, 0.3, 24 * s, 10 * s, 24 * s, face + Math.PI / 4); add(cone(4), roof, x, 23 * s, z, 0.3, 54 * s, 7 * s, 20 * s, face + Math.PI / 4);
    add(cyl(6), 0xffffff, x + 60 * s, 24 * s, z, 0.3, 0.6 * s, 48 * s, 0.6 * s); };

  if (kind === 'mountains') {
    ring(20, (a, i) => { const [x, z] = at(a, 1250 + rnd() * 450), h = 330 + rnd() * 420, r = 230 + rnd() * 200;
      add(cone(6), 0x6a7c96, x, h / 2 - 40, z, 0.75, r, h, r, rnd() * 3);
      add(cone(6), 0xf4f7fb, x, h * 0.78 - 40, z, 0.75, r * 0.36, h * 0.46, r * 0.36, 0); });
    ring(16, (a) => { const [x, z] = at(a, 900 + rnd() * 200), h = 90 + rnd() * 110, r = 200 + rnd() * 150; add(cone(7), green, x, h / 2 - 30, z, 0.5, r, h, r, rnd() * 3); });
  } else if (kind === 'coast') {
    ring(9, (a, i) => { if (i % 3 === 0) return; const [x, z] = at(a, 1150 + rnd() * 300), h = 45 + rnd() * 60, r = 260 + rnd() * 200; add(sph(), 0x7f9a62, x, h * 0.25 - 25, z, 0.55, r, h, r * 0.8, rnd() * 3); });
    const [lx, lz] = at(rnd() * Math.PI * 2, 1050);
    add(cyl(10), 0xf2f2f2, lx, 45, lz, 0.35, 7, 90, 7); add(cyl(10), 0xc8362c, lx, 62, lz, 0.35, 7.3, 14, 7.3); add(cyl(8), 0x333a44, lx, 96, lz, 0.35, 5.5, 8, 5.5); add(cone(8), 0xc8362c, lx, 104, lz, 0.35, 6, 7, 6);
  } else if (kind === 'island') {
    ring(2, (a) => { const [x, z] = at(a + 0.7, 1500), h = 380, r = 340; add(cone(9), 0x3e6b4a, x, h / 2 - 30, z, 0.7, r, h, r, 0); add(cone(9), 0x5a5048, x, h * 0.86 - 30, z, 0.7, r * 0.26, h * 0.3, r * 0.26, 0); });
    ring(7, (a) => { const [x, z] = at(a, 1100 + rnd() * 500), h = 26 + rnd() * 40, r = 110 + rnd() * 140; add(sph(), 0x4f8f5a, x, h * 0.2 - 12, z, 0.5, r, h, r, 0); });
  } else if (kind === 'mesas') {
    ring(14, (a) => { const [x, z] = at(a, 1100 + rnd() * 500), h = 80 + rnd() * 120, r = 90 + rnd() * 130; add(cyl(9), 0xc47f55, x, h / 2 - 20, z, 0.6, r, h, r * 0.8, rnd() * 3); add(cyl(9), 0xd9a06b, x, h * 0.85 - 20, z, 0.6, r * 0.98, h * 0.3, r * 0.78, 0); });
  } else if (kind === 'clubhouse') {
    ring(14, (a) => { const [x, z] = at(a, 1000 + rnd() * 400), h = 40 + rnd() * 50, r = 220 + rnd() * 160; add(sph(), green, x, h * 0.25 - 20, z, 0.5, r, h, r * 0.8, 0); });
    const a = rnd() * Math.PI * 2; clubhouse(a, 760, 1);
    ring(26, (aa) => { if (Math.abs(((aa - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) > 2.9) return; const [tx, tz] = at(aa, 700 + rnd() * 120), h = 28 + rnd() * 18; add(cone(7), 0x1f4a2c, tx, h / 2 - 5, tz, 0.3, 9, h, 9, 0); });
  } else { // hills: rolling country with a barn and a spire
    ring(16, (a) => { const [x, z] = at(a, 1000 + rnd() * 500), h = 50 + rnd() * 70, r = 260 + rnd() * 220; add(sph(), base.clone().lerp(new THREE.Color(theme.palette.deep), 0.4), x, h * 0.25 - 25, z, 0.55, r, h, r * 0.8, rnd() * 3); });
    const a = rnd() * Math.PI * 2, [x, z] = at(a, 820), face = -a;
    if (theme.id === 'autumn') { add(box(), 0xa5382c, x, 8, z, 0.3, 30, 16, 18, face); add(cone(4), 0x4a3a34, x, 20, z, 0.3, 24, 10, 17, face + Math.PI / 4); }
    else { add(box(), 0xe8e2d4, x, 9, z, 0.3, 14, 18, 14, face); add(cone(4), 0x555d66, x, 34, z, 0.3, 10, 30, 10, face + Math.PI / 4); }
  }
  if (kind !== 'clubhouse') clubhouse(rnd() * Math.PI * 2, 640 + rnd() * 120, 0.9, kind === 'mesas' ? 0x8a4a34 : kind === 'island' ? 0x2f6f7a : 0x4a5560);
  return {
    group, kind,
    /** Tint toward the fog colour: far shapes more than near ones. `amount` 0..1 (weather raises it). */
    setFog(color, amount = 0.5) { for (const t of tints) t.mat.color.copy(t.c).lerp(color, Math.min(1, amount * (0.55 + t.depth * 0.6))); },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); },
  };
}
