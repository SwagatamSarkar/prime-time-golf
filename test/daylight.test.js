import test from 'node:test';
import assert from 'node:assert/strict';
import { daylight } from '../src/daylight.js';
import { damp } from '../src/smooth.js';

test('midday is neutral and the evening is warmer and lower than the morning', () => {
  const mid = daylight(4, 9), morning = daylight(0, 9), evening = daylight(8, 9);
  assert.deepEqual(mid.tint, [1, 1, 1]); assert.equal(mid.low, 1);
  assert.ok(evening.tint[2] < morning.tint[2] && morning.tint[2] < 1);
  assert.ok(evening.low < morning.low && morning.low < 1);
});

test('one-hole and short courses do not divide by zero', () => {
  for (const n of [1, 2, 3]) for (let i = 0; i < n; i++) assert.ok(Object.values(daylight(i, n)).flat().every(Number.isFinite));
});

test('damping closes the same gap per second at any frame rate', () => {
  const after = (fps) => { let gap = 1; for (let i = 0; i < fps; i++) gap *= 1 - damp(0.08, 1 / fps); return gap; };
  assert.ok(Math.abs(after(30) - after(144)) < 1e-9);
  assert.equal(damp(0.08, 0), 0);
});
