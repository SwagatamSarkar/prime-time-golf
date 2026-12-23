// A grandstand and a gallery at the last green (R2). View only: the sim never reads this, so the ball does not hit the stand (it is set well back).
// `standSite(hole)` finds flat, dry, tree-free ground behind the green; `buildStand(hole)` returns a THREE.Group (stepped tiers, a roof, seated spectators, a gallery
// of standing ones around the green) or null when there is no room. Deterministic: the crowd's colours come from a hash of the pin's position.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const STAND = { w: 26, depth: 6, tiers: 5, tierH: 0.62, tierD: 1.15 }; // metres: the footprint is w wide and about depth deep
const OK_FOR_STAND = new Set(['rough', 'deep', 'oob', 'fairway']);
const OK_FOR_FANS = new Set(['rough', 'deep']);
const hash = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/** Is the oriented box (centre cx,cz, half-width hw along `yaw`, half-depth hd) clear of water, sand, the green, trees, and flat enough? Returns the highest ground in it, or null. */
function clear(hole, cx, cz, yaw, hw, hd, ok) {
  const c = Math.cos(yaw), s = Math.sin(yaw); let hi = -Infinity, lo = Infinity;
  for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) {
    const lx = (i / 3) * hw, lz = (j / 2) * hd, x = cx + lx * c + lz * s, z = cz - lx * s + lz * c;
    if (!ok.has(hole.surfaceAt(x, z))) return null;
    const y = hole.height(x, z); hi = Math.max(hi, y); lo = Math.min(lo, y);
  }
  if (hi - lo > 2.6) return null;
  for (const t of hole.trees) if (Math.hypot(t.x - cx, t.z - cz) < Math.hypot(hw, hd) + t.r + 1) return null;
  return hi;
}

/** Where the stand goes: behind the pin as seen from the tee if possible, else off to a side; { x, z, y, yaw } where local +z faces the pin, or null. */
export function standSite(hole) {
  const [px, pz] = hole.pin, [tx, tz] = hole.tee, L = Math.hypot(px - tx, pz - tz) || 1, base = Math.atan2((px - tx) / L, (pz - tz) / L); // the line from the tee, as an angle from +z
  for (const turn of [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.2, -2.2, Math.PI]) {
    for (const d of [30, 36, 44, 54]) {
      const a = base + turn, x = px + Math.sin(a) * d, z = pz + Math.cos(a) * d, yaw = Math.atan2(px - x, pz - z); // local +z points at the pin
      const y = clear(hole, x, z, yaw, STAND.w / 2 + 1, STAND.depth / 2 + 2.5, OK_FOR_STAND);
      if (y !== null) return { x, z, y, yaw };
    }
  }
  return null;
}

/** Where the standing gallery goes: clusters on the rough a few metres off the green, clear of trees and of the stand. Returns [{ x, z, y, yaw }] with each fan facing the pin. */
export function gallerySpots(hole, site, n = 36) {
  const [px, pz] = hole.pin, out = [], seed = Math.round(px * 7 + pz * 13);
  const clusters = 4 + Math.floor(hash(seed) * 3);
  for (let k = 0; k < clusters * 14 && out.length < n; k++) {
    const a = hash(seed, k) * Math.PI * 2, r = 12 + hash(seed, k + 100) * 14, cx = px + Math.cos(a) * r, cz = pz + Math.sin(a) * r;
    if (!OK_FOR_FANS.has(hole.surfaceAt(cx, cz))) continue;
    if (site && Math.hypot(cx - site.x, cz - site.z) < STAND.w / 2 + 4) continue;
    if (hole.trees.some((t) => Math.hypot(t.x - cx, t.z - cz) < t.r + 1.2)) continue;
    const members = 3 + Math.floor(hash(seed, k + 200) * 5);
    for (let m = 0; m < members && out.length < n; m++) {
      const x = cx + (hash(seed, k * 31 + m) - 0.5) * 5, z = cz + (hash(seed, k * 37 + m) - 0.5) * 3.5;
      if (!OK_FOR_FANS.has(hole.surfaceAt(x, z)) || hole.trees.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + 0.8)) continue;
      out.push({ x, z, y: hole.height(x, z), yaw: Math.atan2(px - x, pz - z) });
    }
    k += 6; // the next cluster is somewhere else
  }
  return out;
}

const CLOTHES = [0xd8453c, 0x2f6f9a, 0xf2f2f2, 0xf6d84e, 0x3a8a4a, 0x8a4a9a, 0xe8873a, 0x20242a, 0x5ab0c8];
const SKIN = [0xf0c8a0, 0xd9a577, 0xb07a4f, 0x8a5a3a, 0x5a3a26];
const tone = (list, i, seed) => new THREE.Color(list[Math.floor(hash(seed, i) * list.length)]);

function box(w, h, d, x, y, z, color) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); g.deleteAttribute('uv');
  const rgb = new Float32Array(g.attributes.position.count * 3), c = new THREE.Color(color); for (let i = 0; i < rgb.length; i += 3) { rgb[i] = c.r; rgb[i + 1] = c.g; rgb[i + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(rgb, 3)); return g;
}

/** The stand's solid parts (plinth, tiers, seat strips, roof and posts) as one merged vertex-coloured geometry, in the stand's local frame (+z faces the pin, y up from the plinth top). */
function standGeometry(accent) {
  const { w, tiers, tierH, tierD } = STAND, parts = [];
  parts.push(box(w + 2, 3, tiers * tierD + 2, 0, -1.5, -(tiers - 1) * tierD / 2, 0x8a8f96)); // the plinth that hides a slope
  for (let i = 0; i < tiers; i++) {
    const h = tierH * (i + 1), z = -i * tierD;
    parts.push(box(w, h, tierD, 0, h / 2, z, 0xb9bdc3));
    parts.push(box(w - 1.2, 0.1, tierD * 0.55, 0, h + 0.05, z + tierD * 0.12, accent)); // the seat strip
  }
  const back = -(tiers - 1) * tierD - tierD / 2, top = tierH * tiers + 3.4;
  parts.push(box(w + 1, 0.25, tiers * tierD + 1.2, 0, top, back / 2 + tierD * 0.1, 0xf2f2f2), box(w + 1, 0.12, 0.3, 0, top + 0.18, back / 2 + tiers * tierD / 2 + 0.4, accent)); // the roof and its front trim
  for (const x of [-w / 2, -w / 4, 0, w / 4, w / 2]) parts.push(box(0.22, top - tierH * tiers, 0.22, x, tierH * tiers + (top - tierH * tiers) / 2, back + 0.1, 0x5a5f66)); // posts at the back
  const g = mergeGeometries(parts, false); g.computeVertexNormals(); return g;
}

/** How a fan moves `t` seconds after the ball drops: { lift: metres off the ground (hops), stretch: extra height factor (standing, arms up) }. Pure.
 *  Up in a quarter of a second, a full cheer to 2.5 s, easing out by 4.5 s, then still. `power` 1 is a clap, 1.5 a roar; `phase` (0..1) keeps the fans out of step. */
export function cheerPose(t, power = 1, phase = 0) {
  if (!(t > 0) || t >= 4.5) return { lift: 0, stretch: 0 };
  const env = t < 0.25 ? t / 0.25 : t < 2.5 ? 1 : 1 - (t - 2.5) / 2;
  return { lift: 0.16 * power * env * Math.abs(Math.sin(t * 7 + phase * 6.283)), stretch: 0.22 * power * env };
}

/** The whole group, or null if there is nowhere flat to put a stand (the gallery is still built then). */
export function buildStand(hole) {
  const group = new THREE.Group(), site = standSite(hole), seed = Math.round(hole.pin[0] * 7 + hole.pin[1] * 13);
  const fans = []; // { x, y, z, yaw, seated }
  if (site) {
    const accent = new THREE.Color(hole.theme.palette.deep).lerp(new THREE.Color(0x2f6f9a), 0.4);
    const mesh = new THREE.Mesh(standGeometry(accent), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.position.set(site.x, site.y, site.z); mesh.rotation.y = site.yaw; group.add(mesh);
    const { w, tiers, tierH, tierD } = STAND, c = Math.cos(site.yaw), s = Math.sin(site.yaw);
    for (let i = 0; i < tiers; i++) for (let k = 0; k < 22; k++) {
      if (hash(seed + i, k) < 0.14) continue; // an empty seat here and there
      const lx = ((k + 0.5) / 22 - 0.5) * (w - 2), lz = -i * tierD + tierD * 0.12, ly = tierH * (i + 1) + 0.1;
      fans.push({ x: site.x + lx * c + lz * s, y: site.y + ly, z: site.z - lx * s + lz * c, yaw: site.yaw, seated: true });
    }
  }
  for (const g of gallerySpots(hole, site)) fans.push({ ...g, seated: false });
  if (!fans.length) return site ? group : null;
  const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.26, 0.3, 1, 6), new THREE.MeshLambertMaterial({ color: 0xffffff }), fans.length);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 7, 5), new THREE.MeshLambertMaterial({ color: 0xffffff }), fans.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const place = (f, i, lift = 0, stretch = 0) => {
    const h = f.seated ? 0.62 : 1.05, tall = (0.88 + 0.2 * hash(seed, i + 400)) * (1 + stretch * (f.seated ? 1.6 : 1));
    e.set(0, f.yaw, 0); q.setFromEuler(e);
    m.compose(new THREE.Vector3(f.x, f.y + lift + h * tall / 2, f.z), q, new THREE.Vector3(1, h * tall, 1)); body.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(f.x, f.y + lift + h * tall + 0.17, f.z), q, new THREE.Vector3(1, 1, 1)); head.setMatrixAt(i, m);
  };
  fans.forEach((f, i) => { place(f, i); body.setColorAt(i, tone(CLOTHES, i, seed + 1)); head.setColorAt(i, tone(SKIN, i, seed + 2)); });
  body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; body.instanceColor.needsUpdate = head.instanceColor.needsUpdate = true;
  // the crowd reacts when the ball drops: cheer(nowMs, power) starts it, update(nowMs) is called every frame and does nothing once it is over
  let cheerAt = -1, power = 1, moving = false;
  group.userData.crowd = {
    cheer(now, p = 1) { cheerAt = now; power = p; moving = true; },
    stop() { if (moving) { fans.forEach((f, i) => place(f, i)); body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; } moving = false; cheerAt = -1; },
    update(now) {
      if (!moving) return;
      const t = (now - cheerAt) / 1000;
      if (t >= 4.5) { this.stop(); return; }
      fans.forEach((f, i) => { const c = cheerPose(t, power, hash(seed, i + 900)); place(f, i, c.lift, c.stretch); });
      body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
    },
  };
  body.castShadow = true; group.add(body, head);
  return group;
}
