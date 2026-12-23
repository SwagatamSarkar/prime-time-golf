import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, seededCourse, pinSpotFor } from '../src/courses.js';
import { PIN_SPOTS, validateHole } from '../src/design.js';
import { dailyRound } from '../src/shareplay.js';

test('every pin spot is a valid cup on every hole of every course, and moving the pin changes nothing else', () => {
  for (const c of COURSES) c.holes.forEach((_, i) => {
    const base = c.hole(i);
    for (const spot of PIN_SPOTS) {
      const h = c.hole(i, spot);
      assert.deepEqual(validateHole(h), [], `${c.id} hole ${i + 1} pin ${spot}`);
      assert.deepEqual([h.par, h.length, h.tee], [base.par, base.length, base.tee], 'tee, par and length stay');
      assert.equal(h.height(h.tee[0], h.tee[1]), base.height(base.tee[0], base.tee[1]), 'the ground stays');
      assert.equal(h.path.total, base.path.total);
    }
  });
});

test('the default pin (no seed) is the one written in the course description, as before', () => {
  const links = COURSES[0], h = links.hole(0), same = links.hole(0, links.holes[0].pin);
  assert.deepEqual(h.pin, same.pin);
});

test('a round seed draws the pins: the same seed the same cups, other seeds other cups, tees fixed', () => {
  const c = COURSES[0], a = seededCourse(c, 7), b = seededCourse(c, 7), moved = new Set();
  for (let i = 0; i < c.holes.length; i++) { assert.deepEqual(a.hole(i).pin, b.hole(i).pin); assert.deepEqual(a.hole(i).tee, c.hole(i).tee); }
  for (let seed = 1; seed <= 40; seed++) moved.add(seededCourse(c, seed).hole(2).pin.join(','));
  assert.ok(moved.size >= 4, `hole 3 had ${moved.size} different cup positions over 40 seeds`);
  for (const s of PIN_SPOTS) assert.ok([...Array(200)].some((_, seed) => pinSpotFor(seed, 0) === s), `spot ${s} is drawn`);
});

test('the daily round can land on any of the ten courses', () => {
  const seen = new Set(); for (let d = 1; d <= 400; d++) seen.add(COURSES[dailyRound(`2027-01-${String(d).padStart(3, '0')}`, '0.5.0').seed % COURSES.length].id);
  assert.equal(seen.size, 10);
});
