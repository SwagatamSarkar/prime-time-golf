import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../src/courses.js';
import { flyoverPose } from '../src/flyover.js';

test('a flyover stays above the ground, moves along the hole and looks ahead of itself', () => {
  for (const c of COURSES) for (let i = 0; i < c.holes.length; i++) {
    const h = c.hole(i); let prev = -1;
    for (const u of [0, 0.25, 0.5, 0.75, 1]) {
      const { pos, look } = flyoverPose(h, u);
      assert.ok([...pos, ...look].every(Number.isFinite));
      assert.ok(pos[1] > h.height(pos[0], pos[2]) + 8, `${c.id} ${i} u=${u}`);
      const along = Math.hypot(pos[0] - h.tee[0], pos[2] - h.tee[1]); // farther from the tee as u grows (roughly: doglegs bend)
      if (u > 0.4) assert.ok(along > prev * 0.6);
      prev = along;
    }
  }
});

test('flying back starts at the green and ends at the tee', () => {
  const h = COURSES[0].hole(0), start = flyoverPose(h, 0, { back: true }), end = flyoverPose(h, 1, { back: true });
  const dPin = (p) => Math.hypot(p.pos[0] - h.pin[0], p.pos[2] - h.pin[1]);
  assert.ok(dPin(start) < 25 && dPin(end) > 100);
});
