// Cheap life in the sky: now and then a flock of birds crosses the course, and a far-off plane draws a contrail. Looks only; nothing here
// touches the sim. The scenery is in world space and respawns ahead of the camera, so it does not slide along with it.
import * as THREE from 'three';
import { forkRng } from '@prime-time/engine/core/rng.js';

/** Pure timing for one visitor: hidden for a random gap, then visible for a random time. `rnd` is a 0..1 source. Returns { active, left } per call to step(dt). */
export function makeVisitor(rnd, { gap = [20, 60], stay = [18, 30], first = [3, 10] } = {}) {
  const pick = ([a, b]) => a + (b - a) * rnd();
  const v = { active: false, left: pick(first), arrived: false, gone: false };
  v.step = (dt) => {
    v.arrived = v.gone = false; v.left -= dt;
    if (v.left > 0) return v;
    v.active = !v.active; v.left = pick(v.active ? stay : gap); if (v.active) v.arrived = true; else v.gone = true;
    return v;
  };
  return v;
}

/** Birds and a plane. update(dt, camera, { calm }) moves them; calm = false (rain) hides them. */
export function buildLife(seed = 7) {
  const rnd = forkRng(seed, 'life'), group = new THREE.Group();
  const ink = new THREE.MeshBasicMaterial({ color: 0x20262b, side: THREE.DoubleSide, fog: false });
  const wingGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.12, 0, 0, -0.12, 1.1, 0, -0.05], 3));
  const birds = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(), l = new THREE.Mesh(wingGeo, ink), r = new THREE.Mesh(wingGeo, ink); r.scale.x = -1;
    g.add(l, r); g.scale.setScalar(2.6); g.visible = false; group.add(g);
    birds.push({ g, l, r, off: new THREE.Vector3((rnd() - 0.5) * 26, (rnd() - 0.5) * 7, (rnd() - 0.5) * 26), ph: rnd() * 6.28 });
  }
  const flock = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), visit: makeVisitor(rnd) };
  // a plane: a thin body and wings, plus a long faint trail behind it, far up
  const plane = new THREE.Group(), white = new THREE.MeshBasicMaterial({ color: 0xf4f6f8, fog: false });
  plane.add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.45), white), new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 3.2), white));
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(160, 0.7), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, fog: false, side: THREE.DoubleSide, depthWrite: false }));
  trail.position.x = -82; plane.add(trail); plane.visible = false; plane.scale.setScalar(2.2); group.add(plane);
  const jet = { pos: new THREE.Vector3(), vel: new THREE.Vector3(), visit: makeVisitor(rnd, { gap: [70, 150], stay: [30, 45], first: [20, 50] }) };
  const place = (o, camera, dist, alt, speed, spread) => { // start on one side of the camera and cross toward the other
    const a = rnd() * 6.283, c = camera.position;
    o.pos.set(c.x + Math.cos(a) * dist, alt, c.z + Math.sin(a) * dist);
    const b = a + Math.PI + (rnd() - 0.5) * spread; o.vel.set(Math.cos(b) * speed, 0, Math.sin(b) * speed).add(new THREE.Vector3(Math.cos(a + 1.57), 0, Math.sin(a + 1.57)).multiplyScalar((rnd() - 0.5) * speed * 0.3));
  };
  return {
    group, flock, jet,
    update(dt, camera, { calm = true } = {}) {
      group.visible = calm;
      if (!calm) return;
      const f = flock.visit.step(dt);
      if (f.arrived) place(flock, camera, 170 + rnd() * 110, 45 + rnd() * 50, 7 + rnd() * 3, 0.5);
      const fOn = f.active; birds.forEach((b) => { b.g.visible = fOn; });
      if (fOn) {
        flock.pos.addScaledVector(flock.vel, dt); const yaw = Math.atan2(-flock.vel.z, flock.vel.x);
        birds.forEach((b) => {
          b.ph += dt * (9 + (b.off.x % 2)); const fl = Math.sin(b.ph) * 0.7;
          b.g.position.copy(flock.pos).add(b.off); b.g.position.y += Math.sin(b.ph * 0.15 + b.off.z) * 1.5; b.g.rotation.y = yaw;
          b.l.rotation.z = fl; b.r.rotation.z = -fl;
        });
      }
      const j = jet.visit.step(dt);
      if (j.arrived) place(jet, camera, 700 + rnd() * 200, 520 + rnd() * 120, 32, 0.3);
      plane.visible = j.active;
      if (j.active) { jet.pos.addScaledVector(jet.vel, dt); plane.position.copy(jet.pos); plane.rotation.y = Math.atan2(-jet.vel.z, jet.vel.x); }
    },
  };
}

/** Rewrites the flag's vertices as a travelling wave. `geo` comes from flagGeometry(). `wind` in metres per second. */
export function flagGeometry(n = 8, w = 1.2) {
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = w * t; pos.push(x, 2.95 - 0.3 * t, 0, x, 2.35 + 0.3 * t, 0); }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  geo.userData.base = Float32Array.from(pos); geo.userData.n = n;
  return geo;
}
export function waveFlag(geo, now, wind = 3) {
  const p = geo.attributes.position, b = geo.userData.base, n = geo.userData.n, amp = 0.05 + Math.min(wind, 9) * 0.02, sp = 3 + Math.min(wind, 9) * 0.9;
  for (let i = 0; i <= n; i++) {
    const t = i / n, z = amp * t * Math.sin(b[i * 6] * 6 - (now / 1000) * sp);
    p.setZ(i * 2, z); p.setZ(i * 2 + 1, z * 0.9);
    p.setY(i * 2, b[i * 6 + 1] + 0.02 * t * Math.sin((now / 1000) * sp * 0.7 + t * 3)); p.setY(i * 2 + 1, b[i * 6 + 4]);
  }
  p.needsUpdate = true;
}
