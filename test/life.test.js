import test from 'node:test';
import assert from 'node:assert/strict';
import { makeVisitor } from '../src/life.js';

test('a visitor waits, arrives, stays, leaves and repeats', () => {
  let n = 0; const rnd = () => ((n++ * 0.37) % 1);
  const v = makeVisitor(rnd, { gap: [10, 10], stay: [5, 5], first: [2, 2] });
  const log = []; for (let t = 0; t < 25; t += 0.5) { v.step(0.5); if (v.arrived) log.push(['in', t]); if (v.gone) log.push(['out', t]); }
  assert.deepEqual(log.map((x) => x[0]), ['in', 'out', 'in', 'out']);
  assert.ok(log[1][1] - log[0][1] >= 4.5 && log[1][1] - log[0][1] <= 5.5);
});
