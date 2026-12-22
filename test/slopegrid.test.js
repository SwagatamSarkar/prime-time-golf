import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../src/courses.js';
import { arrows } from '../src/slopegrid.js';

const box = (minX, minZ, maxX, maxZ) => ({ minX, minZ, maxX, maxZ, contains: (x, z) => x >= minX && x <= maxX && z >= minZ && z <= maxZ });

test('arrows point downhill, only on the green, and flat ground gets none', () => {
  const hill = { shapes: { green: box(-6, -6, 6, 6) }, height: (x) => 0.04 * x }; // rises toward +x, so downhill is -x
  const a = arrows(hill);
  assert.ok(a.length > 10); assert.ok(a.every((r) => r.dx < -0.99 && Math.abs(r.dz) < 1e-6 && Math.abs(r.x) <= 6));
  assert.equal(arrows({ shapes: { green: box(-6, -6, 6, 6) }, height: () => 0 }).length, 0);
});

test('steeper slopes give longer, steeper arrows, capped at 1', () => {
  const at = (k) => arrows({ shapes: { green: box(-3, -3, 3, 3) }, height: (x) => k * x })[0];
  assert.ok(at(0.02).len < at(0.05).len && at(0.02).steep < at(0.05).steep);
  assert.equal(at(0.5).steep, 1);
});

test('every real green gets a usable grid', () => {
  for (const c of COURSES) for (let i = 0; i < c.holes.length; i++) {
    const h = c.hole(i), a = arrows(h);
    assert.ok(a.length > 0 && a.length < 200, `${c.id} hole ${i + 1}: ${a.length} arrows`);
    assert.ok(a.every((r) => h.shapes.green.contains(r.x, r.z) && Math.abs(Math.hypot(r.dx, r.dz) - 1) < 1e-9));
  }
});
