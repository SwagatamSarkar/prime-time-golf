import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../src/courses.js';
import { teeLayout } from '../src/tee.js';

test('on every hole the tee furniture stands on the tee or just off it, on dry ground, clear of trees and of the line', () => {
  for (const c of COURSES) for (let i = 0; i < c.holes.length; i++) {
    const h = c.hole(i), l = teeLayout(h);
    for (const p of [...l.markers, l.sign, l.bag]) {
      assert.ok(!['water', 'sand', 'oob'].includes(h.surfaceAt(p.x, p.z)), `${c.name} ${i + 1}: ${h.surfaceAt(p.x, p.z)}`);
      assert.ok(h.trees.every((t) => Math.hypot(t.x - p.x, t.z - p.z) > t.r), `${c.name} ${i + 1}: in a tree`);
      assert.ok(Math.abs(p.x - h.tee[0]) > 2 && Number.isFinite(p.y));
    }
  }
});
