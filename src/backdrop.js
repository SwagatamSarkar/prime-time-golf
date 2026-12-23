// Distant scenery beyond the course: mountains, headlands, a lighthouse, islands, hills with a barn, mesas, a clubhouse, a glass skyline, an old town with spires and a castle.
// Code-drawn low-poly shapes in a ring around the player, far beyond the fog, tinted toward the fog colour so they read as
// distant. Lambert-lit (fog off) like cricket's scenery, so walls and roofs shade with the sun instead of reading as flat silhouettes. The group follows the camera (like the sky) so it never gets closer. View only.
import * as THREE from 'three';
import { makeTerrain } from '@prime-time/engine/scenery/terrain.js';

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hashStr = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/** The shapes for a kind: a list of { make(): Mesh, a: angle, d: distance, depth } placed by the builder. Exported for tests. */
/** Which of the engine's heightfield shapes (scenery/terrain.js) each backdrop kind uses, as [hero, left, right, back, back]: the hero sits straight ahead
 *  where the camera looks, the rest go round the ring. `tint` pulls their colours toward a season's colour (autumn). Kinds not listed keep their drawn shapes. */
export const TERRAIN_RING = {
  mountains: { ids: ['snow-range', 'jagged-alps', 'snow-peaks', 'snow-peaks', 'snow-range'] },
  hills: { ids: ['rolling-hills', 'pine-hills', 'rolling-hills', 'tree-line', 'pine-hills'] },
  clubhouse: { ids: ['pine-hills', 'rolling-hills', 'pine-hills', 'tree-line', 'rolling-hills'] },
  mesas: { ids: ['desert-ridge', 'hammerhead', 'desert-ridge', 'desert-dunes', 'desert-ridge'] },
  island: { ids: ['volcano-cone', 'soufriere', 'rolling-hills', 'rolling-hills', 'tree-line'] },
  // R2 polish: far ranges behind the drawn headlands, the skyline and the old town (the drawn landmarks stay nearer and in front)
  coast: { ids: ['rolling-hills', 'jagged-alps', 'rolling-hills', 'snow-peaks', 'rolling-hills'] },
  skyline: { ids: ['rolling-hills', 'pine-hills', 'rolling-hills', 'pine-hills', 'rolling-hills'] },
  oldtown: { ids: ['pine-hills', 'rolling-hills', 'pine-hills', 'tree-line', 'rolling-hills'] },
};
const AUTUMN = new THREE.Color(0xb8862e), RED_ROCK = new THREE.Color(0xb5603a); // desert shapes are pulled toward red rock and darkened a little: their own sand read as pale ghosts through the haze
const TERRAIN_SCALE = 6.5, TERRAIN_DIST = 1900; // the shapes are built for views of about 300 m; golf's ring is 700 to 1700 m
const geoCache = new Map(); // one geometry per shape, shared by every theme and copy (the engine's builders are slow-ish and the data is read-only)
function terrainGeo(id, autumn, desert) {
  const key = id + (autumn ? '|autumn' : '') + (desert ? '|desert' : '');
  if (!geoCache.has(key)) {
    const t = makeTerrain(id), col = t.geo.attributes.color, c = new THREE.Color();
    if (autumn) for (let i = 0; i < col.count; i++) { c.setRGB(col.getX(i), col.getY(i), col.getZ(i)); if (c.g > c.r * 0.95) c.lerp(AUTUMN, 0.55); col.setXYZ(i, c.r, c.g, c.b); } // the greens (not the rock) turn gold
    if (desert) for (let i = 0; i < col.count; i++) { c.setRGB(col.getX(i), col.getY(i), col.getZ(i)); c.lerp(RED_ROCK, 0.35).multiplyScalar(0.88); col.setXYZ(i, c.r, c.g, c.b); }
    geoCache.set(key, t.geo);
  }
  return geoCache.get(key);
}

export const KINDS = ['mountains', 'coast', 'island', 'hills', 'mesas', 'clubhouse', 'skyline', 'oldtown'];

const FWD = Math.PI / 2; // every hole runs toward +z, so landmarks go ahead of the golfer, where the camera looks
export function buildBackdrop(theme) {
  const kind = theme.backdrop || 'hills', rnd = rng(hashStr(theme.id) + 11), group = new THREE.Group(), tints = [];
  const base = new THREE.Color(theme.palette.outer);
  // What every backdrop material shares: the haze colour and how much of it sits at the foot of a shape (aerial perspective).
  const air = { uHaze: { value: new THREE.Color() }, uLowFog: { value: 0.4 }, uAll: { value: 0.15 } }; // uAll: haze over the whole of a terrain shape (aerial perspective)
  const EMIS = 0.22; // a floor of self-light: the sun is often behind the scenery, and a Lambert face turned away from it would go black
  const add = (geo, color, x, y, z, depth, sx = 1, sy = 1, sz = 1, ry = 0, vc = false) => {
    geo.computeBoundingBox(); const y0 = geo.boundingBox.min.y, y1 = geo.boundingBox.max.y;
    const mat = new THREE.MeshLambertMaterial({ color: vc ? 0xffffff : color, vertexColors: vc, fog: false, flatShading: true, emissive: vc ? new THREE.Color(0.09, 0.09, 0.09) : new THREE.Color(color).multiplyScalar(EMIS) }), m = new THREE.Mesh(geo, mat);
    mat.onBeforeCompile = (sh) => { // a lit gradient up each shape, haze toward its foot, and (when asked, mat.userData.win = [cell width, cell height, tone]) rows of windows
      const win = mat.userData.win || [0, 0, 0];
      sh.uniforms.uHaze = air.uHaze; sh.uniforms.uLowFog = air.uLowFog; sh.uniforms.uAll = vc ? air.uAll : { value: 0 }; sh.uniforms.uY = { value: new THREE.Vector2(y0, y1) }; sh.uniforms.uWin = { value: new THREE.Vector3(...win) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uY;\nvarying float vT;\nvarying vec3 vObj;\nvarying vec3 vN0;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = (position.y - uY.x) / max(0.001, uY.y - uY.x);\nvObj = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));\nvN0 = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHaze;\nuniform float uLowFog;\nuniform float uAll;\nuniform vec3 uWin;\nvarying float vT;\nvarying vec3 vObj;\nvarying vec3 vN0;')
        .replace('#include <opaque_fragment>', `outgoingLight *= mix(0.88, 1.08, vT);
if (uWin.x > 0.0 && abs(vN0.y) < 0.5) {
  vec2 cell = fract(vec2((vObj.x * abs(vN0.z) + vObj.z * abs(vN0.x)) / uWin.x, vObj.y / uWin.y));
  float w = step(0.18, cell.x) * step(cell.x, 0.82) * step(0.22, cell.y) * step(cell.y, 0.78);
  outgoingLight = mix(outgoingLight, outgoingLight * (uWin.z > 0.0 ? 1.28 : 0.55) + (uWin.z > 0.0 ? vec3(0.05, 0.07, 0.09) : vec3(0.0)), w);
}
outgoingLight = mix(outgoingLight, uHaze, (1.0 - smoothstep(0.0, 0.42, vT)) * uLowFog);
outgoingLight = mix(outgoingLight, uHaze, uAll);
#include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => (vc ? 'golf-backdrop-vc' : 'golf-backdrop');
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.y = ry; m.frustumCulled = false; group.add(m); if (!vc) tints.push({ mat, c: new THREE.Color(color), depth }); return m;
  };
  const win = (m, w, h, tone = 0) => { m.material.userData.win = [w, h, tone]; return m; }; // rows of windows on the walls of a box
  const ring = (n, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * (Math.PI * 2 / n) * 0.8; f(a, i); } };
  const at = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
  const cone = (s = 6) => new THREE.ConeGeometry(1, 1, s), cyl = (s = 8) => new THREE.CylinderGeometry(1, 1, 1, s), box = () => new THREE.BoxGeometry(1, 1, 1), sph = () => new THREE.SphereGeometry(1, 10, 6);
  const green = new THREE.Color(theme.palette.deep).multiplyScalar(0.8);

  // a clubhouse with a flagpole, far out; Magnolia's is nearer and bigger, the others a small one at the edge of the view
  const clubhouse = (a, d, s, roof = 0x4a5560) => { const [x, z] = at(a, d), face = -a + Math.PI / 2;
    win(add(box(), 0xf4f1e8, x, 11 * s, z, 0.3, 70 * s, 22 * s, 26 * s, face), 6 * s, 7 * s, 0); add(box(), 0xf4f1e8, x, 22 * s, z, 0.3, 30 * s, 14 * s, 22 * s, face);
    add(cone(4), roof, x, 34 * s, z, 0.3, 24 * s, 10 * s, 24 * s, face + Math.PI / 4); add(cone(4), roof, x, 23 * s, z, 0.3, 54 * s, 7 * s, 20 * s, face + Math.PI / 4);
    add(cyl(6), 0xffffff, x + 60 * s, 24 * s, z, 0.3, 0.6 * s, 48 * s, 0.6 * s); };

  // the engine's heightfield shapes, one every 72 degrees round the ring (the hero straight ahead), each facing the player; a separate random stream so the drawn shapes below do not change
  const trRng = rng(hashStr(theme.id) + 77), TR = TERRAIN_RING[kind];
  if (TR) TR.ids.forEach((id, i) => {
    const a = FWD + (i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI * 2 / TR.ids.length) + (trRng() - 0.5) * 0.12, [x, z] = at(a, TERRAIN_DIST + trRng() * 200);
    const s = TERRAIN_SCALE * (0.9 + trRng() * 0.25);
    add(terrainGeo(id, theme.id === 'autumn', kind === 'mesas'), 0xffffff, x, -18, z, 0.8, s, s * (id === 'rolling-hills' || id === 'tree-line' || id === 'pine-hills' ? 1.5 : 1), s, Math.atan2(-Math.cos(a), -Math.sin(a)), true);
  });
  if (kind === 'mountains') {
    ring(16, (a) => { const [x, z] = at(a, 900 + rnd() * 200), h = 90 + rnd() * 110, r = 200 + rnd() * 150; add(cone(7), green, x, h / 2 - 30, z, 0.5, r, h, r, rnd() * 3); });
  } else if (kind === 'coast') {
    ring(9, (a, i) => { if (i % 3 === 0) return; const [x, z] = at(a, 1150 + rnd() * 300), h = 45 + rnd() * 60, r = 260 + rnd() * 200; add(sph(), 0x7f9a62, x, h * 0.25 - 25, z, 0.55, r, h, r * 0.8, rnd() * 3); });
    const [lx, lz] = at(FWD + (rnd() - 0.5) * 1.4, 1050);
    add(cyl(10), 0xf2f2f2, lx, 45, lz, 0.35, 7, 90, 7); add(cyl(10), 0xc8362c, lx, 62, lz, 0.35, 7.3, 14, 7.3); add(cyl(8), 0x333a44, lx, 96, lz, 0.35, 5.5, 8, 5.5); add(cone(8), 0xc8362c, lx, 104, lz, 0.35, 6, 7, 6);
  } else if (kind === 'island') {
    ring(7, (a) => { const [x, z] = at(a, 1100 + rnd() * 500), h = 26 + rnd() * 40, r = 110 + rnd() * 140; add(sph(), 0x4f8f5a, x, h * 0.2 - 12, z, 0.5, r, h, r, 0); });
  } else if (kind === 'mesas') {
  } else if (kind === 'clubhouse') {
    const a = FWD + (rnd() - 0.5) * 1.4; clubhouse(a, 760, 1);
    ring(26, (aa) => { if (Math.abs(((aa - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) > 2.9) return; const [tx, tz] = at(aa, 700 + rnd() * 120), h = 28 + rnd() * 18; add(cone(7), 0x1f4a2c, tx, h / 2 - 5, tz, 0.3, 9, h, 9, 0); });
  } else if (kind === 'skyline') { // a US downtown: glass towers of every height along one side, a needle tower, a stadium, low sprawl around
    const a0 = FWD + (rnd() - 0.5) * 1.4, glass = [0x8aa2bd, 0x7a96b4, 0xa2b6c8, 0x6a86a4, 0x94acc2];
    const arc = (n, span, f) => { for (let i = 0; i < n; i++) f(a0 + (i / (n - 1) - 0.5) * span + (rnd() - 0.5) * (span / n) * 0.7, i); };
    arc(64, 3.6, (a, i) => { const [x, z] = at(a, 950 + rnd() * 260), w = 28 + rnd() * 40, h = 70 + rnd() * 150 * (1 - Math.abs(a - a0) / 2.4 + 0.3), c = glass[i % glass.length], face = -a + Math.PI / 2;
      win(add(box(), c, x, h / 2 - 10, z, 0.5, w, h, w * 0.8, face), 4.2, 5.4, 1);
      if (i % 3 === 0) add(box(), c, x, h - 10 + 14, z, 0.5, w * 0.55, 28, w * 0.45, face); // a stepped crown
      if (i % 5 === 2) add(cyl(10), c, x, h / 2 - 10, z, 0.5, w * 0.6, h * 1.15, w * 0.6, 0); }); // a round tower
    { const [x, z] = at(a0 + 0.08, 1000); add(box(), 0x7a96b4, x, 150, z, 0.5, 44, 320, 44, a0); add(cone(4), 0xb9c4cf, x, 320 + 40, z, 0.5, 8, 90, 8, a0); } // the tallest tower with a spire
    { const [x, z] = at(a0 - 0.75, 830); add(cyl(18), 0x9aa2aa, x, 14, z, 0.35, 120, 38, 120, 0); add(cyl(18), 0x3f6a46, x, 34, z, 0.35, 96, 4, 96, 0); } // a stadium bowl
    ring(22, (a) => { const [x, z] = at(a, 820 + rnd() * 300), h = 14 + rnd() * 22, w = 40 + rnd() * 60; add(box(), [0xb6aea2, 0xa4a8ae, 0xc2b8a4][Math.floor(rnd() * 3)], x, h / 2 - 8, z, 0.35, w, h, w * 0.8, rnd() * 3); });
  } else if (kind === 'oldtown') { // a European old town: crowded pitched roofs, a twin-towered church, a clock tower, a castle on a hill
    const a0 = FWD + (rnd() - 0.5) * 1.4, wall = [0xe6d3a8, 0xd9b98a, 0xe8c7b0, 0xcfd6dc, 0xf0e4cf, 0xd8a890], roof = [0xa4503c, 0xb85a42, 0x5d6670, 0x8e4a3a];
    const arc = (n, span, f) => { for (let i = 0; i < n; i++) f(a0 + (i / (n - 1) - 0.5) * span + (rnd() - 0.5) * (span / n) * 0.8, i); };
    arc(80, 3.9, (a, i) => { const [x, z] = at(a, 880 + rnd() * 260), w = 22 + rnd() * 26, h = 20 + rnd() * 26, face = -a + Math.PI / 2;
      win(add(box(), wall[i % wall.length], x, h / 2 - 8, z, 0.4, w, h, w * 0.9, face), 5.5, 7, 0); add(cone(4), roof[i % roof.length], x, h - 8 + 8, z, 0.4, w * 0.74, 16, w * 0.68, face + Math.PI / 4); });
    { const [x, z] = at(a0 + 0.12, 960), face = -(a0 + 0.12) + Math.PI / 2; // the church: nave, two towers with spires, a tall central spire
      win(add(box(), 0xc9c2b2, x, 28, z, 0.45, 44, 56, 120, face), 9, 14, 0); add(cone(4), 0x4e5a63, x, 66, z, 0.45, 34, 20, 82, face + Math.PI / 4);
      for (const k of [-1, 1]) { const tx = x + Math.cos(face) * k * 0, tz = z; add(box(), 0xc9c2b2, tx + k * 16, 48, tz + 50, 0.45, 18, 96, 18, face); add(cone(4), 0x4e5a63, tx + k * 16, 118, tz + 50, 0.45, 13, 46, 13, face + Math.PI / 4); }
      add(cone(4), 0x4e5a63, x, 112, z, 0.45, 7, 110, 7, face + Math.PI / 4); }
    { const [x, z] = at(a0 - 0.55, 900); add(box(), 0xd9cfb8, x, 40, z, 0.4, 20, 88, 20, a0); add(sph(), 0x4a8a78, x, 92, z, 0.4, 14, 16, 14, 0); add(cone(4), 0x4a8a78, x, 112, z, 0.4, 5, 26, 5, 0); } // a clock tower with a copper dome
    { const [x, z] = at(a0 - 1.2, 1250); add(sph(), 0x6f8a56, x, 40, z, 0.7, 230, 110, 190, 0); add(box(), 0xcfc6b0, x, 118, z, 0.7, 70, 38, 46, a0);
      for (const k of [-1, 1]) { add(cyl(8), 0xc4baa4, x + k * 40, 130, z + 22, 0.7, 11, 60, 11, 0); add(cone(8), 0x8e4a3a, x + k * 40, 170, z + 22, 0.7, 14, 22, 14, 0); } } // a castle on a hill
    ring(14, (a) => { const [x, z] = at(a, 1250 + rnd() * 300), h = 40 + rnd() * 50, r = 220 + rnd() * 160; add(sph(), green, x, h * 0.25 - 20, z, 0.6, r, h, r * 0.8, 0); });
  } else { // hills: rolling country with a barn and a spire
    const a = FWD + (rnd() - 0.5) * 1.4, [x, z] = at(a, 820), face = -a;
    if (theme.id === 'autumn') { add(box(), 0xa5382c, x, 8, z, 0.3, 30, 16, 18, face); add(cone(4), 0x4a3a34, x, 20, z, 0.3, 24, 10, 17, face + Math.PI / 4); }
    else { add(box(), 0xe8e2d4, x, 9, z, 0.3, 14, 18, 14, face); add(cone(4), 0x555d66, x, 34, z, 0.3, 10, 30, 10, face + Math.PI / 4); }
  }
  // a low belt of land and treeline just beyond the course, hiding the feet of everything behind it (cricket's stands do the same): without it the far shapes end in a hazy seam. Not for sea backdrops.
  if (kind !== 'coast' && kind !== 'island') {
    const belt = base.clone().lerp(new THREE.Color(theme.palette.deep), 0.55).multiplyScalar(0.82);
    ring(34, (a) => { const [x, z] = at(a, 740 + rnd() * 90), h = 22 + rnd() * 18, r = 110 + rnd() * 90; add(sph(), belt, x, h * 0.2 - 4, z, 0.2, r, h, r * 0.7, rnd() * 3); });
  }
  if (kind !== 'clubhouse') clubhouse(FWD + (rnd() - 0.5) * 1.4, 640 + rnd() * 120, 0.9, kind === 'mesas' ? 0x8a4a34 : kind === 'island' ? 0x2f6f7a : 0x4a5560);
  return {
    group, kind,
    /** Tint toward the fog colour: far shapes more than near ones. `amount` 0..1 (weather raises it). */
    setFog(color, amount = 0.5) { air.uHaze.value.copy(color); air.uLowFog.value = 0.1 + 0.3 * amount; air.uAll.value = (0.02 + 0.3 * amount) * (kind === 'mesas' ? 0.45 : 1); for (const t of tints) { t.mat.color.copy(t.c).lerp(color, Math.min(1, amount * 0.22 * (0.5 + t.depth * 0.5))); t.mat.emissive.copy(t.mat.color).multiplyScalar(EMIS); } },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); },
  };
}
