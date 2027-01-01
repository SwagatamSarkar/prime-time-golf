// Drawing a hole with three.js. The ground is a real mesh built from the hole's height function, painted from its shapes
// onto one canvas texture (mown stripes, fringe, bunkers, water edges); the water, trees, pin and sky are added on top.
// Nothing here is a file: it is all drawn in code. Canvas north (up) is +z, so the texture and the world agree.
import * as THREE from 'three';
import { forkRng } from '@prime-time/engine/core/rng.js';
import { TREE_KINDS } from './themes.js';
import { blocksView } from './sightline.js';
import { treeParts } from './trees.js';
import { buildStand } from './stand.js';
import { addDetail } from './surface.js';
import { arrows } from './slopegrid.js';
import { flagGeometry, waveFlag } from './life.js';
import { buildTee } from './tee.js';
import { buildMeadow } from './meadow.js';
import { buildVenue } from './venue.js';

const PX = 3; // texture pixels per metre

const hex = (s) => parseInt(s.slice(1), 16);
const mix = (a, b, t) => { const A = hex(a), B = hex(b), c = (s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t); return `rgb(${c(16)},${c(8)},${c(0)})`; };

/** The hole's ground painted from above, north (+z) up. Returns a canvas of PX pixels per metre. */
export function paintHole(hole) {
  const b = hole.bounds, P = hole.theme.palette, w = Math.ceil((b.maxX - b.minX) * PX), h = Math.ceil((b.maxZ - b.minZ) * PX);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  const X = (x) => (x - b.minX) * PX, Y = (z) => (b.maxZ - z) * PX;
  const path = (poly) => { g.beginPath(); poly.pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.closePath(); };
  const fill = (poly, color) => { path(poly); g.fillStyle = color; g.fill(); };
  const rnd = forkRng(Math.round(hole.pin[0] * 7 + hole.pin[1] * 13 + hole.length), 'paint');

  // rough: a smooth blotchy base (a small noise image scaled up) plus fine flecks
  const nw = Math.ceil(w / 24), nh = Math.ceil(h / 24), noise = document.createElement('canvas'); noise.width = nw; noise.height = nh;
  const ng = noise.getContext('2d'), img = ng.createImageData(nw, nh), A = hex(P.deep), B = hex(P.deepAlt);
  const vals = new Float32Array(nw * nh); for (let i = 0; i < vals.length; i++) vals[i] = rnd();
  for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) {
    const t = (vals[j * nw + i] + vals[((j + 1) % nh) * nw + i] + vals[j * nw + ((i + 1) % nw)]) / 3, o = (j * nw + i) * 4;
    for (let k = 0; k < 3; k++) { const s = 16 - 8 * k; img.data[o + k] = ((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t; } img.data[o + 3] = 255;
  }
  ng.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(noise, 0, 0, w, h);
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(20,50,20,0.10)' : 'rgba(210,230,150,0.07)'; const s = 2 + rnd() * 5; g.fillRect(rnd() * w, rnd() * h, s, s * 2); }

  if (hole.theme.soft) { // lusher ground: soft clumps of deeper and sunnier grass across the rough (its own stream, so the rest of the painting is unchanged)
    const lush = forkRng(Math.round(hole.length), 'lush');
    for (let i = 0; i < (w * h) / 900; i++) {
      const x = lush() * w, y = lush() * h, r = (2 + lush() * 5) * PX, gr = g.createRadialGradient(x, y, 0, x, y, r), tone = lush() < 0.6 ? '52,92,30' : '186,196,96';
      gr.addColorStop(0, `rgba(${tone},0.30)`); gr.addColorStop(1, `rgba(${tone},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  for (const c of hole.shapes.cuts) fill(c, P.cut);
  // fairway with mowing stripes across it
  for (const f of hole.shapes.fairways) {
    fill(f.poly, P.fairway);
    g.save(); path(f.poly); g.clip(); g.fillStyle = P.fairwayAlt;
    for (let i = 0; i + 1 < f.strips.length; i++) {
      if (Math.floor(f.strips[i].s / 7) % 2) continue;
      const a = f.strips[i], c = f.strips[i + 1];
      g.beginPath(); g.moveTo(X(a.l[0]), Y(a.l[1])); g.lineTo(X(c.l[0]), Y(c.l[1])); g.lineTo(X(c.r[0]), Y(c.r[1])); g.lineTo(X(a.r[0]), Y(a.r[1])); g.closePath(); g.fill();
    }
    g.restore();
  }
  // water sits under green, fringe, tee and sand (the same order the sim uses), so an island green stays dry
  for (const wt of hole.shapes.water) {
    path(wt.poly); g.strokeStyle = mix(P.deep, '#203a28', 0.4); g.lineWidth = 2 * PX; g.stroke(); fill(wt.poly, P.water);
    g.save(); path(wt.poly); g.clip(); g.strokeStyle = P.waterShallow; g.globalAlpha = 0.55; g.lineWidth = 5 * PX; path(wt.poly); g.stroke(); g.restore();
  }
  fill(hole.shapes.tee, mix(P.tee, '#000000', 0.12)); g.save(); path(hole.shapes.tee); g.clip(); g.fillStyle = P.tee; g.scale(0.9, 0.9); g.translate(X(hole.tee[0]) * 0.11, Y(hole.tee[1]) * 0.11); path(hole.shapes.tee); g.fill(); g.restore();
  fill(hole.shapes.fringe, P.fringe);
  fill(hole.shapes.green, P.green);
  // a few light rings on the green so its tilt reads from above
  g.save(); path(hole.shapes.green); g.clip(); g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 2 * PX;
  const gE = hole.shapes.greenE; for (let k = 1; k < 5; k++) { g.beginPath(); g.ellipse(X(gE.c[0]), Y(gE.c[1]), gE.rx * PX * (k / 5), gE.rz * PX * (k / 5), -gE.rot, 0, 7); g.stroke(); } g.restore();
  for (const s of hole.shapes.sand) {
    path(s.poly); g.strokeStyle = P.sandEdge; g.lineWidth = 1.2 * PX; g.stroke(); fill(s.poly, P.sand);
    // a shaded lip just inside the edge, so the bunker reads as a hollow
    g.save(); path(s.poly); g.clip(); g.strokeStyle = 'rgba(120,92,50,0.42)'; g.lineWidth = 3.2 * PX; path(s.poly); g.stroke(); g.strokeStyle = 'rgba(255,248,225,0.25)'; g.lineWidth = 1.2 * PX; g.translate(-0.5 * PX, 0.5 * PX); path(s.poly); g.stroke(); g.restore();
    g.save(); path(s.poly); g.clip(); for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(150,120,70,0.12)'; g.fillRect(X(s.poly.minX) + rnd() * (s.poly.maxX - s.poly.minX) * PX, Y(s.poly.maxZ) + rnd() * (s.poly.maxZ - s.poly.minZ) * PX, 2, 2); } g.restore();
  }
  return cv;
}

/** The terrain mesh: a grid of the height function, with the painted texture. Coarser on the low quality tier. */
// the photo-texture layer needs a real browser (image loading); the tests' stand-in document skips it
const CAN_LOAD_IMAGES = typeof document !== 'undefined' && typeof document.createElementNS === 'function';
export function buildGround(hole, canvas, step = 1.5, detail = CAN_LOAD_IMAGES) {
  const b = hole.bounds, nx = Math.ceil((b.maxX - b.minX) / step), nz = Math.ceil((b.maxZ - b.minZ) / step);
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3), uv = new Float32Array((nx + 1) * (nz + 1) * 2), idx = new Uint32Array(nx * nz * 6);
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = b.minX + (i / nx) * (b.maxX - b.minX), z = b.minZ + (j / nz) * (b.maxZ - b.minZ), k = j * (nx + 1) + i;
    pos[k * 3] = x; pos[k * 3 + 1] = hole.height(x, z); pos[k * 3 + 2] = z; uv[k * 2] = i / nx; uv[k * 2 + 1] = j / nz;
  }
  let o = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, c = a + nx + 1;
    idx[o++] = a; idx[o++] = c; idx[o++] = a + 1; idx[o++] = a + 1; idx[o++] = c; idx[o++] = c + 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mat = new THREE.MeshLambertMaterial({ map: tex });
  if (detail) addDetail(mat, hole, { rough: hole.theme.detail });
  const ground = new THREE.Mesh(geo, mat); ground.receiveShadow = true;
  return ground;
}

/** A tiling ripple image drawn in code, used as a bump map that slides across the water. */
let rippleTex = null;
function ripples() {
  if (rippleTex) return rippleTex;
  const n = 128, cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'), rnd = forkRng(77, 'ripple');
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * n, y = rnd() * n, r = 4 + rnd() * 12, light = rnd() < 0.5;
    for (const [ox, oy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { // wrap so the tile has no seam
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, light ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(128,128,128,0)');
      g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
    }
  }
  rippleTex = new THREE.CanvasTexture(cv); rippleTex.wrapS = rippleTex.wrapT = THREE.RepeatWrapping; rippleTex.repeat.set(0.09, 0.09);
  return rippleTex;
}

function waterMesh(hole, i, color) {
  const poly = hole.shapes.water[i].poly, shape = new THREE.Shape(poly.pts.map((p) => new THREE.Vector2(p[0], -p[1])));
  const geo = new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color, transparent: true, opacity: 0.86, shininess: 110, specular: 0xaaccee, bumpMap: ripples(), bumpScale: 1.6 }));
  m.position.y = hole.waterLevel(i) + 0.03; m.renderOrder = 1;
  return m;
}

// trees: code-drawn geometry from src/trees.js, one InstancedMesh for the trunks and one for the crowns of each kind (the crowns hide to clear the view, the trunks stay).
const treeMats = {};
/** Shared by every tree material: the clock, the wind (x, z, m/s) and a master scale (0 = still, for reduced motion). View only; the sim never reads it. */
const treeSway = { uTime: { value: 0 }, uWind: { value: new THREE.Vector2() }, uScale: { value: 1 } };
/** Call every frame: `now` in ms, `wind` is { x, z } as in the round, `still` stops the sway (reduced motion). */
export function setTreeSway(now, wind, still = false) { treeSway.uTime.value = now / 1000; treeSway.uWind.value.set(wind.x, wind.z); treeSway.uScale.value = still ? 0 : 1; }
/** Bend a vertex downwind by its height squared (so the foot is fixed and the crown moves most), swelling and easing with a slow wave plus a faster flutter; each tree has its own phase from where it stands. */
function addSway(mat) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, treeSway);
    sh.vertexShader = 'uniform float uTime; uniform vec2 uWind; uniform float uScale;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float sp = length(uWind), hh = max(transformed.y, 0.0) / 10.0, ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
        vec3 dl = transpose(mat3(instanceMatrix)) * vec3(uWind.x, 0.0, uWind.y); dl = length(dl) > 0.0001 ? normalize(dl) : vec3(0.0);
        float gust = 0.65 + 0.35 * sin(uTime * 1.1 + ph) + 0.12 * sin(uTime * 2.9 + ph * 1.7);
        float amp = (0.05 + 0.045 * min(sp, 12.0)) * hh * hh * gust * uScale;
        transformed.xz += dl.xz * amp + vec2(-dl.z, dl.x) * amp * 0.25 * sin(uTime * 1.7 + ph * 2.0);
      #endif`);
  };
  return mat;
}
/** Rocks and cacti do not sway. */
const SWAYS = (kind) => kind !== 'rock' && kind !== 'cactus';
function treeMat(crown, double, sway, soft) {
  const key = (crown ? 'c' : 't') + (double ? 'd' : '') + (sway ? 's' : '') + (soft ? 'o' : '');
  if (!treeMats[key]) { const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: !soft, side: double ? THREE.DoubleSide : THREE.FrontSide, emissive: crown ? 0x16200f : 0x000000 }); treeMats[key] = sway ? addSway(m) : m; } // a little self-light so the shaded side of a crown is green, not black
  return treeMats[key];
}

function buildTrees(hole) {
  const group = new THREE.Group(), by = {}, crowns = [];
  for (const t of hole.trees) (by[t.kind] = by[t.kind] || []).push(t);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  for (const [kind, list] of Object.entries(by)) {
    const k = TREE_KINDS[kind], tp = treeParts(kind, TREE_KINDS, hole.theme.soft);
    for (const [geo, isCrown] of [[tp.trunk, false], [tp.crown, true]]) {
      if (!geo) continue;
      const mesh = new THREE.InstancedMesh(geo, treeMat(isCrown, tp.double && isCrown, SWAYS(kind), hole.theme.soft && isCrown), list.length); mesh.castShadow = true;
      const full = [];
      list.forEach((t, i) => {
        const sx = t.r / k.r, sy = t.h / k.h, spin = (i * 2.399) % 6.28, tilt = kind === 'palm' ? 0.06 * Math.sin(i * 1.7) : 0;
        e.set(tilt, spin, tilt * 0.5); q.setFromEuler(e);
        m.compose(new THREE.Vector3(t.x, t.y, t.z), q, new THREE.Vector3(sx, sy, sx));
        mesh.setMatrixAt(i, m); full.push(m.clone());
        if (isCrown) { const a = 0.86 + 0.24 * (((i * 53) % 9) / 8); mesh.setColorAt(i, col.setRGB(a, a * (0.94 + 0.1 * (((i * 37) % 11) / 10)), a * (0.92 + 0.12 * (((i * 29) % 7) / 6)))); } // each tree a little different
      });
      if (isCrown) crowns.push({ mesh, list, full }); // trunks stay, so a tree you have to play round can still be seen
      mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      group.add(mesh);
    }
  }
  // soft dark circles under the trees stand in for shadows
  const shadows = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }), Math.max(1, hole.trees.length));
  hole.trees.forEach((t, i) => { e.set(-Math.PI / 2, 0, 0); q.setFromEuler(e); const r = Math.max(0.8, t.r * 0.95); m.compose(new THREE.Vector3(t.x + 1.5, t.y + 0.06, t.z - 1), q, new THREE.Vector3(r, r, 1)); shadows.setMatrixAt(i, m); });
  shadows.count = hole.trees.length; shadows.instanceMatrix.needsUpdate = true; group.add(shadows);
  const gone = new THREE.Matrix4().makeScale(0, 0, 0);
  /** Drop the foliage of trees between the camera and what it is looking at; call with no arguments to show all. */
  group.userData.clearView = (from, to) => {
    for (const { mesh, list, full } of crowns) {
      let changed = false;
      list.forEach((t, i) => {
        const hide = !!from && blocksView(t, from, to), was = !!full[i].hidden;
        if (hide !== was) { full[i].hidden = hide; mesh.setMatrixAt(i, hide ? gone : full[i]); changed = true; }
      });
      if (changed) mesh.instanceMatrix.needsUpdate = true;
    }
  };
  return group;
}

/** A hole as a group: ground, water, cup and pin, tee markers, trees. dispose() frees it. */
export function buildHole(hole, opts = {}) {
  const { step = 1.5 } = opts;
  const group = new THREE.Group(), canvas = paintHole(hole);
  group.add(buildGround(hole, canvas, step));
  hole.shapes.water.forEach((_, i) => group.add(waterMesh(hole, i, hex(hole.theme.palette.water))));
  const py = hole.height(hole.pin[0], hole.pin[1]);
  const cup = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshBasicMaterial({ color: 0x111111 }));
  cup.rotation.x = -Math.PI / 2; cup.position.set(hole.pin[0], py + 0.04, hole.pin[1]); group.add(cup);
  const pin = new THREE.Group(); pin.position.set(hole.pin[0], py, hole.pin[1]);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3, 8), new THREE.MeshLambertMaterial({ color: 0xf2f2f2 })); pole.position.y = 1.5; pole.castShadow = true;
  const flagGeo = flagGeometry();
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ color: 0xe8453c, side: THREE.DoubleSide })); flag.castShadow = true;
  pin.add(pole, flag); group.add(pin);
  group.add(buildTee(hole, opts.number));
  // the land beyond the painted ground, in the theme's outer colour, so the course does not end in fog at its edge
  { const b = hole.bounds; let lo = Infinity; for (let i = 0; i <= 12; i++) for (const [x, z] of [[b.minX + ((b.maxX - b.minX) * i) / 12, b.minZ], [b.minX + ((b.maxX - b.minX) * i) / 12, b.maxZ], [b.minX, b.minZ + ((b.maxZ - b.minZ) * i) / 12], [b.maxX, b.minZ + ((b.maxZ - b.minZ) * i) / 12]]) lo = Math.min(lo, hole.height(x, z));
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: hex(hole.theme.palette.outer) }));
    apron.position.set((b.minX + b.maxX) / 2, lo - 0.3, (b.minZ + b.maxZ) / 2); apron.receiveShadow = true; group.add(apron); group.userData.baseY = lo - 0.3; }
  const trees = buildTrees(hole); group.add(trees);
  const venue = buildVenue(hole); group.add(venue.group);
  group.add(buildMeadow(hole, step > 2 ? 0.6 : 1)); // thinner on the low tier (the coarser ground)
  if (opts.last) { const st = buildStand(hole); if (st) { group.add(st); group.userData.stand = st; } } // R2: a grandstand and a gallery at the last green
  const slope = buildSlopeGrid(hole); group.add(slope);
  return {
    group, flag, canvas, slope, clearView: trees.userData.clearView, baseY: group.userData.baseY ?? 0,
    /** Slide the ripples; call every frame with the time in ms. */
    update(now, wind = 3) { const t = ripples(); t.offset.set((now / 1000) * 0.012, (now / 1000) * 0.007); waveFlag(flagGeo, now, wind); venue.update(now, treeSway.uScale.value === 0); },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of ms) { m.map?.dispose(); m.dispose(); } }); },
  };
}

/** The slope grid on the green: flat arrows pointing downhill, as one instanced mesh. Hidden until asked for. */
export function buildSlopeGrid(hole) {
  const list = arrows(hole), shape = new THREE.Shape();
  // an arrow pointing along +y in shape space: a tail and a head; laid flat it points along +z
  shape.moveTo(-0.09, 0); shape.lineTo(0.09, 0); shape.lineTo(0.09, 0.55); shape.lineTo(0.3, 0.55); shape.lineTo(0, 1); shape.lineTo(-0.3, 0.55); shape.lineTo(-0.09, 0.55); shape.closePath();
  const geo = new THREE.ShapeGeometry(shape); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -0.5);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }), Math.max(1, list.length));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color(), cool = new THREE.Color(0xdff6ff), warm = new THREE.Color(0xff8a3c);
  list.forEach((a, i) => {
    q.setFromAxisAngle(up, Math.atan2(a.dx, a.dz));
    m.compose(new THREE.Vector3(a.x, hole.height(a.x, a.z) + 0.14, a.z), q, new THREE.Vector3(1, 1, a.len));
    mesh.setMatrixAt(i, m); mesh.setColorAt(i, col.copy(cool).lerp(warm, a.steep));
  });
  mesh.count = list.length; mesh.renderOrder = 2; mesh.visible = false; mesh.frustumCulled = false;
  return mesh;
}

/** Sky dome with a gradient, a sun, and soft clouds. Returns { group, update(t) }. */
export function buildSky(theme) {
  const group = new THREE.Group(), sk = theme.sky;
  const geo = new THREE.SphereGeometry(1400, 24, 28), pos = geo.attributes.position, cols = new Float32Array(pos.count * 3), top = new THREE.Color(sk.top).offsetHSL(0, 0.12, -0.05), hor = new THREE.Color(sk.horizon).lerp(top, 0.75), c = new THREE.Color(); // the cameras see only the lowest few degrees of sky, so it is blue right down to the land
  for (let i = 0; i < pos.count; i++) { const t = Math.pow(Math.max(0, pos.getY(i) / 1400), 0.34); c.copy(hor).lerp(top, t); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const domeMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, transparent: true });
  const dome = new THREE.Mesh(geo, domeMat); dome.renderOrder = -10; group.add(dome);
  const sd = new THREE.Vector3(...theme.sun.dir).normalize();
  const sun = new THREE.Mesh(new THREE.SphereGeometry(34, 16, 12), new THREE.MeshBasicMaterial({ color: theme.sun.color, fog: false })); sun.position.copy(sd).multiplyScalar(1250); group.add(sun);
  /** Over a sky photograph the drawn dome is a tint (its blue, `a` of its strength) with the clouds drifting in front; the drawn sun is hidden. a = 1: the drawn sky alone. */
  // a full-strength dome is opaque and drawn first, so the far mountains beyond its radius stay in front of it
  const blend = (a) => { domeMat.opacity = a; sun.visible = a >= 1; if (domeMat.transparent !== a < 1) { domeMat.transparent = a < 1; domeMat.needsUpdate = true; } };
  const cc = document.createElement('canvas'); cc.width = cc.height = 64; const cg = cc.getContext('2d'), gr = cg.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.fillRect(0, 0, 64, 64);
  const ctex = new THREE.CanvasTexture(cc), rnd = forkRng(theme.clouds * 17 + 3, 'clouds'), clouds = [];
  for (let i = 0; i < Math.ceil(theme.clouds * 0.6); i++) { // a few small fair-weather clouds, well up: a blue day
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex, transparent: true, opacity: 0.7 + rnd() * 0.25, fog: false, depthWrite: false }));
    const a = rnd() * 6.28, d = 500 + rnd() * 700; s.position.set(Math.cos(a) * d, 210 + rnd() * 260, Math.sin(a) * d); s.scale.set(170 + rnd() * 240, 45 + rnd() * 45, 1); group.add(s); clouds.push(s);
  }
  let prev = null; // clouds drift 2 to 6 m/s whatever the frame rate, and wrap round the far side
  return { group, blend, update(t) { const dt = prev === null ? 0 : Math.min(0.1, (t - prev) / 1000); prev = t; clouds.forEach((s, i) => { s.position.x += (2 + 2 * (i % 3)) * dt; if (s.position.x > 1300) s.position.x = -1300; }); } };
}

/** The ball, its shadow, and the aim guide: the predicted flight as a line, a ring where it lands, a dot where it ends up. */
export const PATH_POINTS = 160;
export function buildBallRig() {
  const group = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x333333 }));
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 14), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
  shadow.rotation.x = -Math.PI / 2;
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PATH_POINTS * 3), 3)); lg.setDrawRange(0, 0);
  const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
  line.frustumCulled = false;
  const carry = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.3, 24), new THREE.MeshBasicMaterial({ color: 0xf6d84e, side: THREE.DoubleSide }));
  const total = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
  for (const m of [carry, total]) m.rotation.x = -Math.PI / 2;
  group.add(ball, shadow, line, carry, total);
  return { group, ball, shadow, line, carry, total };
}
/** Draws a fx.js particle list: one instanced mesh for the particles and a few flat rings for ripples. Call update() every frame. */
export function buildFxView(fx, max = 240, rings = 6) {
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 }), max);
  mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 4;
  const group = new THREE.Group(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
  const rs = Array.from({ length: rings }, () => { const r = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.visible = false; r.renderOrder = 3; group.add(r); return r; });
  group.add(mesh);
  return {
    group,
    update() {
      const n = Math.min(max, fx.parts.length);
      for (let i = 0; i < n; i++) { const p = fx.parts[i], f = Math.min(1, p.life / Math.min(0.4, p.max)), r = p.size * (0.4 + 0.6 * f); mesh.setMatrixAt(i, m.compose(v.set(p.x, p.y, p.z), q, sc.set(r, r, r))); mesh.setColorAt(i, c.setRGB(p.r, p.g, p.b)); }
      mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      rs.forEach((r, i) => { const g = fx.rings[i]; r.visible = !!g; if (!g) return; const u = g.t / g.life, rad = 0.3 + g.maxR * u; r.position.set(g.x, g.y, g.z); r.scale.set(rad, rad, 1); r.material.color.setRGB(...g.color); r.material.opacity = 0.8 * (1 - u); });
    },
  };
}
/** Rain: short streaks that fall in a box around the camera (positions from weather.js). Call update() every frame while it rains. */
export function buildRain(drops) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(drops.length * 6), 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xcdd8e2, transparent: true, opacity: 0.45, fog: false, depthWrite: false }));
  lines.frustumCulled = false; lines.renderOrder = 5; lines.visible = false;
  return {
    mesh: lines,
    /** Place the streaks round the camera `cam` (a Vector3) and slant them with the fall. */
    update(cam, ground = 0) {
      const a = geo.attributes.position.array;
      drops.forEach((p, i) => { const x = cam.x + p.x, y = ground + p.y, z = cam.z + p.z, k = i * 6; a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = x - 0.1; a[k + 4] = y + 0.9; a[k + 5] = z; });
      geo.attributes.position.needsUpdate = true;
    },
  };
}
/** The sun's glow: a soft additive sprite placed far along the sun's direction from the camera. */
export function buildSunGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,248,225,1)'); gr.addColorStop(0.12, 'rgba(255,236,190,0.65)'); gr.addColorStop(0.4, 'rgba(255,214,150,0.16)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, depthTest: false }));
  spr.renderOrder = 0; spr.scale.set(520, 520, 1); spr.frustumCulled = false;
  return spr;
}
/** The ball tracer: a trail of small bright beads along where the ball has been, larger with distance so it stays visible far away. */
export const TRACER_MAX = 320;
export function buildTracer(color = 0xff5a3c) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color, fog: false }), TRACER_MAX);
  mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = 3;
  const pts = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  return {
    mesh,
    clear() { pts.length = 0; mesh.count = 0; },
    /** Add the ball's position if it has moved far enough from the last bead. */
    push(x, y, z) {
      const l = pts[pts.length - 1];
      if (l && (x - l[0]) ** 2 + (y - l[1]) ** 2 + (z - l[2]) ** 2 < 0.8) return;
      if (pts.length < TRACER_MAX) pts.push([x, y, z]);
    },
    /** Place the beads for the camera at `cam` (a Vector3). Call every frame while visible. */
    update(cam) {
      for (let i = 0; i < pts.length; i++) { const p = pts[i], d = Math.hypot(p[0] - cam.x, p[1] - cam.y, p[2] - cam.z), r = 0.05 + Math.min(d, 400) * 0.0032; mesh.setMatrixAt(i, m.compose(v.set(p[0], p[1], p[2]), q, sc.set(r, r, r))); }
      mesh.count = pts.length; mesh.instanceMatrix.needsUpdate = true;
    },
    get length() { return pts.length; },
  };
}
/** Put a predicted path into the aim line (at most PATH_POINTS points), lifted a little so it stays above the grass. */
export function setPathLine(line, path) {
  const a = line.geometry.attributes.position, n = Math.min(PATH_POINTS, path.length);
  for (let i = 0; i < n; i++) { const p = path[Math.floor((i / Math.max(1, n - 1)) * (path.length - 1))]; a.setXYZ(i, p[0], p[1] + 0.25, p[2]); }
  a.needsUpdate = true; line.geometry.setDrawRange(0, n);
}
