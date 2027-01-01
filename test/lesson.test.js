// Learn to play: every step can be passed with the controls it teaches, a wrong try is told why, and nothing of it is a real round.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Lesson, STEPS, PRACTICE, spotsOf, stepRoundFor } from '../src/lesson.js';
import * as S from '../src/sim.js';

const hole = PRACTICE.hole(0), spots = spotsOf(hole);

test('the practice hole has a place for every step', () => {
  for (const s of STEPS) assert.ok(spots[s.at], s.id);
  assert.equal(hole.surfaceAt(...spots.fairway), 'fairway'); assert.equal(hole.surfaceAt(...spots.rough), 'rough');
  assert.equal(hole.surfaceAt(...spots.sand), 'sand'); assert.equal(hole.surfaceAt(...spots.slope), 'green'); assert.equal(hole.surfaceAt(...spots.flat), 'green');
});

/** Play one shot of a step the way the screen does, and judge it. */
function play(id, { club, power, aim, timing } = {}) {
  const l = new Lesson({ start: id }), r = stepRoundFor(l.step), c = S.caddie(r), pin = r.course.hole(0).pin;
  const shot = { club: club ?? c.club, power: power ?? c.power, aim: aim ?? c.aim, ...(timing === undefined ? {} : { timing }) };
  const pinAim = S.aimToPin(hole, r.ball.x, r.ball.z), fromPin = S.distToPin(r);
  l.strike({ club: shot.club, bar: shot.power, aim: shot.aim, timing: shot.timing });
  assert.ok(S.takeShot(r, shot));
  let ev = null; for (let i = 0; i < 4000 && (!ev || ev === 'tree'); i++) ev = S.stepRound(r);
  const b = r.ball;
  return l.result({ event: ev, surface: b.surface, toPin: Math.hypot(b.x - pin[0], b.z - pin[1]), fromPin, mark: c.power }, { pinAim });
}

test('aim: at the flag passes, off it says which side', () => {
  const r = stepRoundFor(STEPS[0]), at = S.aimToPin(hole, r.ball.x, r.ball.z);
  assert.ok(play('aim', { club: 'driver', power: 0.7, aim: at }).ok);
  assert.match(play('aim', { club: 'driver', power: 0.7, aim: at + 0.4 }).msg, /left/);
  assert.match(play('aim', { club: 'driver', power: 0.7, aim: at - 0.4 }).msg, /right/);
});

test('power and the accuracy tap', () => {
  assert.ok(play('power', { club: 'iron5', power: 0.76 }).ok);
  assert.match(play('power', { club: 'iron5', power: 0.4 }).msg, /soft/);
  assert.match(play('power', { club: 'iron5', power: 0.98 }).msg, /hard/);
  assert.ok(play('timing', { club: 'driver', power: 0.8, timing: 0 }).ok);
  assert.match(play('timing', { club: 'driver', power: 0.8, timing: -0.5 }).msg, /Early/);
  assert.match(play('timing', { club: 'driver', power: 0.8, timing: 0.5 }).msg, /Late/);
});

test('clubs, rough and sand can be passed with the caddie\'s shot, and the wrong club is told so', () => {
  for (const id of ['club', 'rough']) { const v = play(id); assert.ok(v.ok, `${id}: ${v.msg}`); }
  // the sand wedge passes over a good range of power, so it is not a lucky number
  const out = [0.6, 0.7, 0.8, 0.9].filter((power) => play('sand', { club: 'sand', power }).ok);
  assert.ok(out.length >= 2, `sand wedge passes at ${out}`);
  assert.match(play('club', { club: 'driver' }).msg, /iron/);
  assert.match(play('sand', { club: 'wedge' }).msg, /sand wedge/);
  assert.ok(!play('rough', { club: 'wedge', power: 0.2 }).ok);
});

test('the green: the caddie reads the slope and holes the short putt; a weak putt is told so', () => {
  for (const id of ['read', 'putt']) { const v = play(id); assert.ok(v.ok, `${id}: ${v.msg}`); }
  assert.match(play('putt', { power: 0.05 }).msg, /firmer/);
});

test('the caddie and calling a swing off pass without a shot; a shot instead does not', () => {
  for (const id of ['caddie', 'cancel']) {
    const l = new Lesson({ start: id }); assert.ok(l.event(id).ok); assert.ok(l.passed);
    assert.ok(!play(id).ok);
  }
  assert.equal(new Lesson({ start: 'aim' }).event('caddie'), null);
});

test('steps run in order, can be skipped, and a single step ends after itself', () => {
  const l = new Lesson();
  for (const s of STEPS) { assert.equal(l.step.id, s.id); assert.ok(!l.done); l.advance(); }
  assert.ok(l.done);
  const one = new Lesson({ start: 'sand', single: true }); assert.equal(one.step.id, 'sand'); one.advance(); assert.ok(one.done);
});

test('a lesson round has no wind and no scatter, and leaves a real round\'s shots as they were', () => {
  const real = () => { const r = S.newRound(PRACTICE, 99, 'standard'); S.takeShot(r, { club: 'driver', power: 0.9, aim: 0 }); while (r.phase === 'flying') S.stepRound(r); return [r.ball.x, r.ball.z]; };
  const before = real();
  const a = stepRoundFor(STEPS[0]); assert.deepEqual(a.wind, { x: 0, z: 0 }); assert.equal(a.rng(), 0.5);
  assert.deepEqual(real(), before);
});
