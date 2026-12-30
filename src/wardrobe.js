// What the engine's figure rig does not draw for a golfer: a cap or visor in any colour, a skirt, a golf glove and neater shoes. View only; code-drawn, no assets.
import * as THREE from 'three';
import { capParts, meshField, smoothGeometry } from '@prime-time/engine/figure/body.js';

const lambert = (side) => new THREE.MeshLambertMaterial(side ? { side } : {});
const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; return m; };

// ---------------------------------------------------------------- hair
// The rig's hair is a close cap with a tail or a bun hung on it, which reads as a bare head on a woman. This is a fuller
// shape worn over it: volume on top, a side-swept fringe, and hair down past the ears to the nape, open at the face.
const egg = (x, y, z, c, r) => (Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * Math.min(...r);
const smin = (a, b, k = 0.028) => { const h = Math.max(0, Math.min(1, 0.5 + (0.5 * (b - a)) / k)); return b + (a - b) * h - k * h * (1 - h); };
// balls along a line, tapering: a lock or a tail
const lock = (x, y, z, pts) => pts.reduce((d, [c, r]) => smin(d, Math.hypot(x - c[0], y - c[1], z - c[2]) - r), 1);
// a man's cut: a swept top, short at the sides and back, clear of the ears
function cropShape(style, capped) {
  const curly = style === 'shortCurly';
  return (x, y, z) => {
    let d = smin(egg(x, y, z, [0, 0.032, -0.012], [0.124, 0.13, 0.134]), egg(x, y, z, [0.016, 0.108, 0.04], [0.09, 0.042, 0.082]), 0.04);
    if (curly) d -= 0.008 * Math.sin(x * 140) * Math.sin(y * 140) * Math.sin(z * 140) + 0.003;
    d = Math.max(d, -egg(x, y, z, [0, -0.04, 0.105], [0.11, 0.122, 0.11])); // the face
    d = Math.max(d, 0.004 + 0.5 * z + 0.8 * Math.max(0, Math.abs(x) - 0.094) - y); // the hairline: down to the nape, up round the ears
    if (capped) d = Math.max(d, y - 0.068 + 0.2 * Math.min(0, z));
    if (style === 'shortBun') d = smin(d, egg(x, y, z, [0, 0.07, -0.145], [0.055, 0.052, 0.048]), 0.008);
    return d;
  };
}

function hairShape(style, capped) {
  if (style.startsWith('short')) return cropShape(style, capped);
  const curly = style === 'curly';
  return (x, y, z) => {
    let d = smin(egg(x, y, z, [0, 0.028, -0.014], [0.132, 0.136, 0.14]), egg(x, y, z, [0, -0.04, -0.046], [0.11, 0.1, 0.092]));
    d = smin(d, egg(x, y, z, [-0.026, 0.092, 0.056], [0.1, 0.044, 0.072]), 0.045); // volume swept across the front
    for (const s of [-1, 1]) d = smin(d, lock(x, y, z, [[[s * 0.102, -0.01, -0.012], 0.034], [[s * 0.102, -0.06, -0.014], 0.03], [[s * 0.094, -0.105, -0.018], 0.02]]));
    if (curly) d -= 0.009 * Math.sin(x * 140) * Math.sin(y * 140) * Math.sin(z * 140) + 0.004;
    d = Math.max(d, -egg(x, y, z, [0.006, -0.038, 0.112], [0.094, 0.116, 0.105])); // the face
    d = Math.max(d, -0.135 - y);
    if (capped) d = Math.max(d, y - 0.068 + 0.2 * Math.min(0, z)); // under a cap only what shows below its edge
    // a tail or a knot stands clear of the head, to read from behind, where the game camera is
    if (style === 'ponytail') d = smin(d, lock(x, y, z, [[[0, 0.02, -0.15], 0.036], [[0, -0.02, -0.182], 0.05], [[0, -0.08, -0.19], 0.047], [[0, -0.14, -0.182], 0.033], [[0, -0.19, -0.17], 0.017]]), 0.012);
    if (style === 'bun') d = smin(d, egg(x, y, z, [0, 0.03, -0.165], [0.064, 0.06, 0.052]), 0.008);
    return d;
  };
}

/** Hair with some shape on the head; `wear(style, capped, color)` shows it, or hides it for a null style. */
export function buildHair(head) {
  const mat = lambert(), m = mesh(new THREE.BufferGeometry(), mat), made = new Map();
  m.visible = false; head.add(m);
  return function wear(style, capped, color) {
    m.visible = !!style; if (!style) return;
    const key = `${style}${capped}`;
    if (!made.has(key)) made.set(key, meshField(hairShape(style, capped), [-0.17, -0.23, -0.25], [0.17, 0.19, 0.17], 0.008));
    m.geometry = made.get(key); mat.color.set(color);
  };
}

/** A cap and a visor on the head, sharing a peak; `wear(kind, color, peak, style)` shows one of them, or neither for null; `style` is the hair under a visor's band. */
export function buildHeadwear(head) {
  const { crown, peak } = capParts(), main = lambert(), brim = lambert(THREE.DoubleSide);
  const g = new THREE.Group(); g.rotation.x = -0.08; g.position.set(0, 0.018, -0.004); // tipped back, so the eyes show
  const top = mesh(crown, main), button = mesh(new THREE.SphereGeometry(0.009, 8, 6).scale(1, 0.6, 1).translate(0, 0.162, -0.006), brim);
  // the visor's band: a narrow strap from the peak round the back of the head, wrapped onto whatever hair is under it
  const round = new THREE.CylinderGeometry(1, 1, 0.026, 40, 1, true), unit = round.attributes.position.array.slice(), band = mesh(round, lambert(THREE.DoubleSide)), at = new THREE.Vector3(), fitted = new Map();
  function fit(style) {
    if (!fitted.has(style)) {
      const hair = style ? hairShape(style, false) : null, geo = round.clone(), P = geo.attributes.position;
      g.updateMatrix();
      for (let i = 0; i < P.count; i++) {
        const l = Math.hypot(unit[i * 3], unit[i * 3 + 2]), sx = unit[i * 3] / l, sz = unit[i * 3 + 2] / l, y = 0.052 + unit[i * 3 + 1];
        const skull = 1 / Math.hypot(sx / 0.121, sz / 0.134); // never inside the head
        let r = 0.2;
        if (hair) while (r > skull) { at.set(sx * r, y, sz * r - 0.008).applyMatrix4(g.matrix); if (hair(at.x, at.y, at.z) < 0) break; r -= 0.002; }
        const R = hair ? Math.max(skull, r + 0.004) : skull;
        P.setXYZ(i, sx * R, y, sz * R - 0.008);
      }
      geo.computeVertexNormals(); geo.computeBoundingSphere(); fitted.set(style, geo);
    }
    band.geometry = fitted.get(style);
  }
  g.add(top, button, band, mesh(peak, brim)); g.visible = false; head.add(g);
  return function wear(kind, color, peakColor, style = null) {
    if (kind === 'visor') fit(style);
    g.visible = kind === 'cap' || kind === 'visor';
    top.visible = button.visible = kind === 'cap'; band.visible = kind === 'visor';
    if (g.visible) { main.color.set(color); band.material.color.set(color); brim.color.set(peakColor); }
  };
}

// ---------------------------------------------------------------- skirt
const SEG = 40, ROWS = 6, TOP = 0.115, LEN = 0.37;
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _inv = new THREE.Matrix4();

/** A pleated skirt on the hips. `colour(skirt, hem)` paints it; `drape(legs, lean)` lays it over the thighs (the rig's joints)
 * for this frame; `lean` is the trunk's forward pitch in radians, which the waistband follows. */
export function buildSkirt(hips) {
  const n = (SEG + 1) * (ROWS + 1), geo = new THREE.BufferGeometry(), idx = [];
  for (const k of ['position', 'color']) geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  for (let r = 0; r < ROWS; r++) for (let i = 0; i < SEG; i++) { const a = r * (SEG + 1) + i, b = a + SEG + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  geo.setIndex(idx); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -0.07, 0), 0.6);
  const m = mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.visible = false; hips.add(m);
  const P = geo.attributes.position, C = geo.attributes.color, main = new THREE.Color(), edge = new THREE.Color(), t = new THREE.Color();
  return {
    mesh: m,
    colour(skirt, hem) {
      main.set(skirt); edge.set(hem);
      for (let r = 0; r <= ROWS; r++) for (let i = 0; i <= SEG; i++) {
        t.copy(r === ROWS ? edge : main).multiplyScalar(r < 2 || r === ROWS ? 1 : 0.86 + 0.14 * (0.5 + 0.5 * Math.cos((i / SEG) * Math.PI * 2 * 10)));
        C.setXYZ(r * (SEG + 1) + i, t.r, t.g, t.b);
      }
      C.needsUpdate = true;
    },
    drape(legs, lean = 0) {
      const shift = 0.7 * TOP * Math.sin(lean);
      hips.updateWorldMatrix(true, false); _inv.copy(hips.matrixWorld).invert();
      const thighs = [legs.legR, legs.legL].map((l) => { const a = _a.copy(l.a).applyMatrix4(_inv).toArray(), b = _b.copy(l.b).applyMatrix4(_inv).toArray(); const d = b.map((v, i) => v - a[i]); return { a, d, l2: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1 }; });
      for (let r = 0; r <= ROWS; r++) {
        const v = r / ROWS, rx = 0.15 + 0.11 * v ** 0.8, rz = 0.118 + 0.11 * v ** 0.85;
        for (let i = 0; i <= SEG; i++) {
          const a = (i / SEG) * Math.PI * 2, fold = 1 + 0.05 * v * v * Math.cos(a * 10);
          let x = Math.cos(a) * rx * fold, y = TOP - LEN * v, z = Math.sin(a) * rz * fold;
          z += shift * Math.max(0, 1 - v * 1.6); // the waist goes forward with the trunk, so no lip stands off the back
          if (r > 1) for (const c of thighs) { // out past a thigh that would come through the cloth
            const k = Math.max(0, Math.min(1, ((x - c.a[0]) * c.d[0] + (y - c.a[1]) * c.d[1] + (z - c.a[2]) * c.d[2]) / c.l2)), q = c.d.map((d, j) => c.a[j] + d * k);
            let nx = x - q[0], ny = y - q[1], nz = z - q[2]; const dist = Math.hypot(nx, ny, nz) || 1e-4, R = (0.112 - 0.022 * k) * (0.74 + 0.26 * Math.min(1, v * 1.7));
            if (dist < R) { nx /= dist; ny /= dist; nz /= dist; const s = nx * Math.cos(a) + nz * Math.sin(a) < 0 ? -1 : 1; x = q[0] + nx * R * s; y = q[1] + ny * R * s * 0.6 + (y - q[1]) * 0.4; z = q[2] + nz * R * s; }
          }
          P.setXYZ(r * (SEG + 1) + i, x, y, z);
        }
      }
      P.needsUpdate = true; geo.computeVertexNormals();
    },
  };
}

// ---------------------------------------------------------------- glove
/**
 * A white glove on the lead hand (the left hand of a right-hander). The rig's two hands share one geometry and one skin
 * material, so the glove is a change of material on the hand that sits at the lead arm's end. Call after each update.
 */
export function buildGlove(figure) {
  const HAND = 0.84;
  // told apart by their vertex count: a dev server can load the engine's body.js twice, so the objects need not be the same
  const count = smoothGeometry('hand').attributes.position.count, glove = new THREE.MeshLambertMaterial({ color: 0xf6f6f2 }), at = new THREE.Vector3();
  let hands = null, skin = null;
  return function wear() {
    if (!hands) {
      hands = []; figure.body.traverse((o) => { if (o.isMesh && o.geometry.attributes.position.count === count) hands.push(o); });
      if (hands.length === 2) skin = hands[0].material;
    }
    if (!skin) return;
    const lead = figure.joints.armL.c; // the rig mirrors a left-hander's joints itself
    const near = hands.map((h) => h.getWorldPosition(at).distanceToSquared(lead));
    hands.forEach((h, i) => {
      h.material = near[i] <= near[1 - i] ? glove : skin;
      h.scale.set(Math.sign(h.scale.x) * HAND, HAND, HAND); // the rig's fists are large on a golfer; a mirrored hand stays mirrored
    });
  };
}

/** The rig's trainers are large for a golfer: draw them a size down. Call after each change of kit, which resets their size. */
export function buildShoes(figure) {
  const count = smoothGeometry('shoe').attributes.position.count;
  return function trim(height) { figure.body.traverse((o) => { if (o.isMesh && o.geometry.attributes.position.count === count) o.scale.set(0.84 * height, 0.86 * height, 0.86 * height); }); };
}
