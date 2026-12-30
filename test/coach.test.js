import test from 'node:test';
import assert from 'node:assert/strict';
import { coachMode, shotComment, preShotTip, windParts } from '../src/coach.js';

const fmt = (m) => `${m.toFixed(m < 10 ? 1 : 0)} m`;
const base = { club: 'iron', putt: false, from: [0, 0], pin: [0, 150], aim: 0, wind: { x: 0, z: 0 }, fmt, surface: 'fairway' };

test('who gets the coach line: Easy full, Standard after the shot, Pro and the off switch none', () => {
  assert.equal(coachMode('easy'), 'full'); assert.equal(coachMode('standard'), 'after'); assert.equal(coachMode('pro'), 'off');
  assert.equal(coachMode('easy', false), 'off');
});
test('the camera looks along +z at aim 0, so a wind blowing toward -x is a wind to the right', () => {
  assert.ok(windParts({ x: -5, z: 0 }, 0).right > 4.9); assert.ok(windParts({ x: 0, z: -6 }, 0).ahead < -5.9); // blowing toward the player is a headwind
});
test('a shot that stops short, long, left or right is named, with the wind as the reason when it agrees', () => {
  assert.match(shotComment({ ...base, to: [0, 120] }).text, /short/);
  assert.match(shotComment({ ...base, to: [0, 190] }).text, /long/);
  assert.equal(shotComment({ ...base, to: [30, 150] }).text, 'Pulled left'); // +x is to the left when facing +z
  const r = shotComment({ ...base, to: [30, 150], wind: { x: 5, z: 0 } }); // wind toward +x is to the left at aim 0: it pushed it left
  assert.equal(r.text, 'Pulled left'); assert.match(r.sub, /wind pushed it left/);
  assert.equal(shotComment({ ...base, to: [-30, 150] }).text, 'Pushed right');
});
test('lies: green, bunker, rough, fringe', () => {
  assert.match(shotComment({ ...base, to: [0, 149], surface: 'green' }).text, /On the green, 1\.0 m from the pin/);
  assert.equal(shotComment({ ...base, to: [3, 140], surface: 'sand' }).text, 'In the bunker');
  assert.equal(shotComment({ ...base, to: [3, 140], surface: 'deep' }).text, 'In the deep rough');
  assert.match(shotComment({ ...base, to: [0, 149], surface: 'fringe' }).text, /Just off the green/);
});
test('putts: short, past, tap-in', () => {
  const p = { ...base, club: 'putter', putt: true, from: [0, 0], pin: [0, 8], surface: 'green' };
  assert.match(shotComment({ ...p, to: [0, 5] }).text, /short/); assert.match(shotComment({ ...p, to: [0, 10.5] }).text, /past/); assert.equal(shotComment({ ...p, to: [0, 7.7] }).text, 'Tap-in range');
});
test('a shot from the pin itself says nothing', () => { assert.equal(shotComment({ ...base, from: [0, 150], to: [0, 151] }), null); });
test('tips: bunker, crosswind, head and tail wind, slope, putts; nothing when calm', () => {
  const t = { surface: 'fairway', club: 'iron', putt: false, aim: 0, wind: { x: 0, z: 0 }, along: 0 };
  assert.equal(preShotTip(t), null);
  assert.match(preShotTip({ ...t, surface: 'sand' }).text, /bunker/); assert.equal(preShotTip({ ...t, surface: 'sand', club: 'sand' }), null);
  assert.match(preShotTip({ ...t, wind: { x: -4, z: 0 } }).text, /from the left/); // toward -x is to the right at aim 0: from the left
  assert.equal(preShotTip({ ...t, wind: { x: 0, z: -5 } }).text, 'Headwind'); assert.equal(preShotTip({ ...t, wind: { x: 0, z: 5 } }).text, 'Tailwind');
  assert.equal(preShotTip({ ...t, along: 0.08 }).text, 'Uphill lie'); assert.equal(preShotTip({ ...t, along: -0.08 }).text, 'Downhill lie');
  assert.equal(preShotTip({ ...t, putt: true, along: 0.05 }).text, 'Uphill putt'); assert.equal(preShotTip({ ...t, putt: true, along: 0.01 }), null);
});

test('a tee shot to a pin out of reach is not called short', () => {
  const c = shotComment({ club: 'driver', putt: false, from: [0, 0], to: [0, 165], surface: 'fairway', pin: [0, 310], aim: 0, wind: { x: 0, z: 0 }, fmt: (m) => `${Math.round(m)} m` });
  assert.match(c.text, /145 m to go/);
});
