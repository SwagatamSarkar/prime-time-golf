import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, seededCourse } from '../src/courses.js';
import { validateHole } from '../src/design.js';
import { GOLFERS, defaultGolfer, golferById } from '../src/field.js';
import { modsFor, forwardTee, WOMEN_SPEED } from '../src/ratings.js';
import { replayLog } from '../src/replay.js';
import * as S from '../src/sim.js';

const women = defaultGolfer('women');

test('the default men\'s golfer has no mods, so plays today\'s game; every other golfer has some', () => {
  assert.equal(modsFor(defaultGolfer('men')), null);
  assert.equal(modsFor(null), null);
  for (const g of GOLFERS) if (g !== defaultGolfer('men')) assert.ok(modsFor(g), g.id);
  assert.equal(forwardTee(golferById('vance')), false);
  assert.equal(forwardTee(women), true);
});

test('a rating step: 2% club speed, 8% scatter and cup, and the women\'s tour is slower', () => {
  const long = modsFor(golferById('vance')); // power +2, short -2
  assert.ok(Math.abs(long.speed - 1.04) < 1e-9 && Math.abs(long.short - 1.16) < 1e-9 && long.spread === 1 && long.cup === 1);
  assert.equal(modsFor(women).speed, WOMEN_SPEED);
});

test('power lengthens full shots and leaves the putter alone', () => {
  const long = modsFor(golferById('vance'));
  assert.ok(S.flatShot('driver', 1, long).total > S.flatShot('driver', 1).total);
  assert.ok(S.flatShot('driver', 1, modsFor(women)).total < S.flatShot('driver', 1).total);
  assert.equal(S.flatShot('putter', 1, long).total, S.flatShot('putter', 1).total);
});

test('accuracy narrows the scatter of long clubs, the short game that of wedges', () => {
  const miss = (club, mods) => { const hole = { height: () => 0, surfaceAt: () => 'fairway', pin: [999, 999], tee: [0, 0] }, b = S.newBall(hole, [0, 0]); if (mods) b.mods = mods; S.strike(b, hole, { club, power: 1, aim: 0 }, () => 0.9); return Math.abs(Math.atan2(b.vx, b.vz)); };
  const tidy = modsFor(golferById('okafor')), artist = modsFor(golferById('brandt')); // accuracy +2; accuracy -2 and short +2
  assert.ok(miss('driver', tidy) < miss('driver', null));
  assert.ok(miss('driver', artist) > miss('driver', null));
  assert.ok(miss('wedge', artist) < miss('wedge', null));
});

test('a better putter has a more forgiving cup', () => {
  const holed = (mods) => { const hole = { height: () => 0, surfaceAt: () => 'green', pin: [0.175, 1], tee: [0, 0] }, b = S.newBall(hole, [0, 0]); if (mods) b.mods = mods; S.strike(b, hole, { club: 'putter', power: 0.2, aim: 0 }, () => 0.5); while (b.state === 'roll') S.stepBall(b, hole); return b.state === 'holed'; };
  assert.equal(holed(null), false); // 0.175 m wide of a 0.16 m cup
  assert.equal(holed(modsFor(golferById('moreau'))), true);
});

test('every forward tee is a shorter, sound and level hole, and the men\'s hole is untouched', () => {
  for (const c of COURSES) c.holes.forEach((d, i) => {
    const men = c.hole(i), fwd = c.hole(i, undefined, true), at = `${c.id} ${i + 1}`;
    assert.equal(men.teeS, 0, at);
    assert.ok(fwd.length < men.length * 0.86 && fwd.length > men.length * 0.8, `${at}: ${fwd.length} of ${men.length}`);
    assert.equal(fwd.par, men.par, at);
    assert.deepEqual(fwd.pin, men.pin, at);
    assert.equal(fwd.surfaceAt(...fwd.tee), 'tee', at);
    assert.ok(Math.hypot(...S.slopeAt(fwd, ...fwd.tee)) < 0.01, at);
    assert.deepEqual(validateHole(fwd), [], at);
  });
});

test('a round keeps its mods through a penalty drop and into the next hole', () => {
  const mods = modsFor(women), r = S.newRound(seededCourse(COURSES[0], 5, true), 5, 'standard', mods);
  assert.equal(r.ball.mods, mods);
  r.ball = Object.assign(r.ball, S.newBall(S.holeOf(r), r.lie));
  assert.equal(r.ball.mods, mods);
  S.startHole(r, 1);
  assert.equal(r.ball.mods, mods);
});

test('a log with a golfer replays with their ratings and tee; an old log replays as before', () => {
  const play = (golfer) => {
    const who = golfer ? golferById(golfer) : null, r = S.newRound(seededCourse(COURSES[1], 9, forwardTee(who)), 9, 'standard', modsFor(who));
    S.takeShot(r, { club: 'driver', power: 0.9, aim: 0.05 }); while (r.phase === 'flying') S.stepRound(r);
    return r;
  };
  for (const golfer of [null, 'marlowe', 'vance']) {
    const r = play(golfer), [hole, club, power, aim] = r.log[0];
    const rep = replayLog({ seed: 9, cfg: { course: COURSES[1].id, diff: 'standard', ...(golfer ? { golfer } : {}) }, balls: [{ n: 1, hole, club, power, aim, timing: null }] });
    assert.deepEqual(rep.shots[0].end, [Math.round(r.ball.x * 10) / 10, Math.round(r.ball.z * 10) / 10], String(golfer));
  }
});
