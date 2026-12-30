// The tee: a pair of markers, a hole sign and a golf bag. View only: the sim never reads this, and the ball does not hit any of it.
// Offsets are in metres from the tee. Every hole starts along +z, so +x is on the left of the aim view (the golfer's side) and -x on the right.
import * as THREE from 'three';
import { dist } from './units.js';

export const TEE_SPOTS = { markers: [[-2.4, 0.9], [2.4, 0.9]], sign: [-3.1, 3.6], bag: [2.7, 2.2] };
/** World positions of the tee furniture on a hole (pure). The markers sit just ahead of the ball, so the ball is played from behind them. */
export function teeLayout(hole) {
  const at = ([dx, dz]) => { const x = hole.tee[0] + dx, z = hole.tee[1] + dz; return { x, y: hole.height(x, z), z }; };
  return { markers: TEE_SPOTS.markers.map(at), sign: at(TEE_SPOTS.sign), bag: at(TEE_SPOTS.bag) };
}

const flat = (color) => new THREE.MeshLambertMaterial({ color });
function part(geo, color, x, y, z) { const m = new THREE.Mesh(geo, flat(color)); m.position.set(x, y, z); m.castShadow = true; return m; }

function signFace(hole, number) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const g = cv.getContext('2d');
  g.fillStyle = '#173226'; g.fillRect(0, 0, 256, 160);
  g.fillStyle = '#f6d84e'; g.fillRect(0, 0, 70, 160);
  g.fillStyle = '#173226'; g.font = 'bold 56px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(number), 35, 80);
  g.fillStyle = '#ffffff'; g.textAlign = 'left';
  g.font = 'bold 26px system-ui, sans-serif'; g.fillText(hole.name, 82, 40, 164);
  g.font = '24px system-ui, sans-serif'; g.fillText(`Par ${hole.par}`, 82, 86, 164); g.fillText(dist(hole.length), 82, 122, 164);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

/** The furniture as one group. Without `number` (the menu flyover) there is no sign. */
export function buildTee(hole, number) {
  const group = new THREE.Group(), at = teeLayout(hole);
  for (const p of at.markers) group.add(part(new THREE.BoxGeometry(0.22, 0.12, 0.14), 0xf6d84e, p.x, p.y + 0.06, p.z));
  if (number && typeof document !== 'undefined') {
    const s = at.sign;
    for (const dx of [-0.42, 0.42]) group.add(part(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), 0x5a3a26, s.x + dx, s.y + 0.3, s.z));
    group.add(part(new THREE.BoxGeometry(1.12, 0.72, 0.06), 0x5a3a26, s.x, s.y + 0.9, s.z));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.65), new THREE.MeshBasicMaterial({ map: signFace(hole, number) }));
    face.position.set(s.x, s.y + 0.9, s.z - 0.035); face.rotation.y = Math.PI; group.add(face); // faces back toward the tee
  }
  const b = at.bag, bag = new THREE.Group(); bag.position.set(b.x, b.y, b.z); bag.rotation.z = -0.12;
  bag.add(part(new THREE.CylinderGeometry(0.17, 0.14, 0.85, 10), 0x2f6f9a, 0, 0.45, 0), part(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 10), 0x20242a, 0, 0.9, 0), part(new THREE.BoxGeometry(0.2, 0.34, 0.1), 0x20242a, 0, 0.35, -0.17));
  for (const [dx, dz, h] of [[-0.08, 0, 0.3], [0.02, 0.07, 0.38], [0.08, -0.05, 0.26], [0, -0.08, 0.22]]) {
    bag.add(part(new THREE.CylinderGeometry(0.012, 0.012, h, 6), 0xcfd4d8, dx, 0.94 + h / 2, dz), part(new THREE.BoxGeometry(0.09, 0.07, 0.06), 0x20242a, dx, 0.94 + h, dz));
  }
  group.add(bag);
  return group;
}
