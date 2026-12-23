import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/sim.js';
import { chargeStep, puttBarCap, puttBarRange, puttPower, slidOff, CHARGE_S, PUTT_TARGET } from '../src/swing.js';

test('the power bar runs up, turns at 100% and comes back down, then turns at 0', () => {
  let s = { v: 0, dir: 1 }, peak = 0, sawDown = false, sawUpAgain = false;
  for (let i = 0; i < Math.round(3 * CHARGE_S / S.STEP); i++) {
    const before = s; s = chargeStep(s, S.STEP);
    assert.ok(s.v >= 0 && s.v <= 1);
    peak = Math.max(peak, s.v);
    if (peak === 1 && s.v < before.v) sawDown = true;
    if (sawDown && s.v === 0) { assert.equal(s.dir, 1); }
    if (sawDown && s.v > before.v) sawUpAgain = true;
  }
  assert.equal(peak, 1); assert.ok(sawDown, 'it comes back down'); assert.ok(sawUpAgain, 'and up again');
});

test('a full sweep takes the same time as before (1.25 s)', () => {
  let s = { v: 0, dir: 1 }, n = 0;
  while (s.v < 1 && n < 1000) { s = chargeStep(s, S.STEP); n++; }
  assert.ok(Math.abs(n * S.STEP - CHARGE_S) < 2 * S.STEP);
});

test('the putting bar reaches further for longer putts, never past 1, never below the minimum', () => {
  for (const id of ['easy', 'standard', 'pro']) {
    const rules = S.diffById(id); let prev = 0;
    for (const d of [0.5, 1, 2, 3, 5, 8, 12, 20, 30, 50]) {
      const cap = puttBarCap(d, rules);
      assert.ok(cap >= prev - 1e-9 && cap >= 0.12 && cap <= 1, `${id} ${d} m: ${cap}`); prev = cap;
    }
    assert.equal(puttBarCap(80, rules), 1);
  }
});

test('on every difficulty the cup sits near two thirds of the bar (flat green)', () => {
  const reach = (p, rules) => { const hole = { height: () => 0, surfaceAt: () => 'green', pin: [9999, 9999], tee: [0, 0] }; return S.predictShot(hole, S.newBall(hole, [0, 0]), { club: 'putter', power: p, aim: 0 }, { every: 99, maxSteps: 3000, rules }).dist; };
  for (const id of ['standard', 'pro']) for (const d of [2, 5, 10]) {
    const rules = S.diffById(id), cap = puttBarCap(d, rules), at = reach(puttPower(PUTT_TARGET, cap), rules);
    assert.ok(Math.abs(at - (d + 0.35)) < 0.25 + 0.03 * d, `${id} ${d} m: the two-thirds putt rolls ${at.toFixed(2)} m`);
  }
});

test('Pro greens are faster, so a Pro bar reaches less far for the same putt', () => {
  assert.ok(puttBarCap(5, S.diffById('pro')) < puttBarCap(5, S.diffById('standard')));
});

test('a putt keeps the sim power inside 0.04 to 1', () => {
  assert.equal(puttPower(0, 0.3), 0.04); assert.equal(puttPower(1, 1), 1); assert.ok(Math.abs(puttPower(0.5, 0.4) - 0.2) < 1e-9);
});

test('sliding off the swing button: inside the slack counts as on it, beyond it cancels', () => {
  const r = { left: 100, right: 250, top: 300, bottom: 350 };
  assert.equal(slidOff(150, 320, r), false); assert.equal(slidOff(90, 320, r), false); assert.equal(slidOff(150, 400, r), true);
  assert.equal(slidOff(50, 320, r), true); assert.equal(slidOff(300, 320, r), true); assert.equal(slidOff(150, 250, r), true);
});

test('Pro putts use three fixed bar lengths, the same for every putt in a band', async () => {
  const { puttBarRange, PUTT_RANGES } = await import('../src/swing.js');
  const pro = S.diffById('pro');
  const lens = new Set();
  for (const d of [0.3, 1, 2, 3]) lens.add(puttBarRange(d, pro));
  assert.equal(lens.size, 1, 'short band is one length');
  const med = new Set(); for (const d of [3.5, 6, 10]) med.add(puttBarRange(d, pro));
  assert.equal(med.size, 1, 'medium band is one length');
  assert.equal(puttBarRange(10.5, pro), 1); assert.equal(puttBarRange(40, pro), 1);
  const [s, m] = [puttBarRange(1, pro), puttBarRange(6, pro)];
  assert.ok(s < m && m < 1, `${s} < ${m} < 1`);
  assert.equal(PUTT_RANGES.length, 2);
});

test('a Pro band bar reaches at least the far end of its band, and its two thirds mark is not the cup', () => {
  const pro = S.diffById('pro');
  for (const d of [1, 2, 3]) assert.equal(puttBarRange(d, pro), puttBarCap(3, pro));
  // the cup at 1 m is well short of two thirds of the short bar: the bar no longer gives the distance away
  assert.ok(puttBarCap(1, pro) < puttBarRange(1, pro));
});
