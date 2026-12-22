import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../src/courses.js';
import * as S from '../src/sim.js';

// Found by the balance run (docs/Balance report.md): the caddie's putt power ignored the faster Pro greens, so a 1 m putt at 17% rolled 5.2 m past.
test('the caddie\'s putt power allows for the green speed on every difficulty', () => {
  const h0 = COURSES[0].hole(0);
  for (const diff of ['easy', 'standard', 'pro']) for (const m of [1, 3, 6]) {
    const r = S.newRound(COURSES[0], 5, diff), h = S.holeOf(r), b = r.ball;
    assert.equal(h, h0);
    b.x = h.pin[0] + m; b.z = h.pin[1]; b.y = h.height(b.x, b.z); b.surface = 'green';
    const c = S.caddie(r), p = S.predictShot(h, b, { club: 'putter', power: c.power, aim: c.aim }, { rules: r.rules, every: 99, maxSteps: 3000 });
    assert.equal(c.club, 'putter');
    assert.ok(p.dist < m + 1.2, `${diff} ${m} m: the caddie's putt rolls ${p.dist.toFixed(2)} m`);
  }
});

test('a Pro caddie putt needs less power than a Standard one for the same distance', () => {
  const power = (diff) => { const r = S.newRound(COURSES[0], 5, diff), h = S.holeOf(r), b = r.ball; b.x = h.pin[0] + 3; b.z = h.pin[1]; b.y = h.height(b.x, b.z); b.surface = 'green'; return S.caddie(r).power; };
  assert.ok(power('pro') < power('standard'));
});
