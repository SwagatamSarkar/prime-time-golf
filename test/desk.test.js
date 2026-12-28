import test from 'node:test';
import assert from 'node:assert/strict';
import { aimStep, dragScale, makeWheel, isTapPress, groundHit, nextButton, NUDGE } from '../src/desk.js';
import { chargeStep } from '../src/swing.js';

const held = (s, fine) => { let a = 0; for (let i = 0; i < s * 60; i++) a += aimStep(i / 60, 1 / 60, fine); return a; };

test('one press of an arrow key moves the aim under a metre at 200 m; holding it turns right round in good time', () => {
  assert.ok((NUDGE + held(0.15)) * 200 < 1);
  assert.ok(held(1) < 0.4 && held(5) > Math.PI);
  assert.ok(held(2, true) < held(2) / 3.9);
});

test('a drag turns the aim by the picture angle it covers, so a wide window is not twitchier', () => {
  const wide = dragScale(50, 1280, 720) * 1280; assert.ok(wide > 1.2 && wide < 1.6);
  assert.ok(dragScale(50, 1920, 1080) < dragScale(50, 1280, 720));
});

test('a mouse notch is one club, and a trackpad flick of many small events is one or two, not forty', () => {
  const w = makeWheel(); assert.equal(w.feed(100, 0), -1); assert.equal(w.feed(-100, 400), 1);
  const t = makeWheel(); let n = 0; for (let i = 0; i < 45; i++) n += Math.abs(t.feed(12 * Math.exp(-i / 14), 1000 + i * 8));
  assert.ok(n >= 1 && n <= 2, `${n} clubs`);
});

test('a short press is a tap, a held one is not, and neither is a bar on its way back down', () => {
  let s = { v: 0, dir: 1 }; for (let i = 0; i < 6; i++) s = chargeStep(s, 1 / 60);
  assert.ok(isTapPress(s.v, s.dir)); for (let i = 0; i < 12; i++) s = chargeStep(s, 1 / 60);
  assert.ok(!isTapPress(s.v, s.dir)); assert.ok(!isTapPress(0.05, -1));
});

test('the mouse finds the ground on a slope, and nothing in the sky', () => {
  const hill = (x, z) => z * 0.05, k = Math.hypot(1, 0.1);
  const p = groundHit([0, 7, -15], [0, -0.1 / k, 1 / k], hill);
  assert.ok(Math.abs(7 - 0.1 * (p[1] + 15) - hill(0, p[1])) < 0.02);
  assert.equal(groundHit([0, 7, 0], [0, 0.1, 0.99], hill), null);
});

test('an arrow key stays in its row even when a button below is closer', () => {
  const boxes = [{ x: 0, y: 0, w: 180, h: 60 }, { x: 200, y: 0, w: 180, h: 60 }, { x: 100, y: 80, w: 50, h: 30 }];
  assert.equal(nextButton(boxes, 0, 'right'), 1); assert.equal(nextButton(boxes, 0, 'down'), 2); assert.equal(nextButton(boxes, 1, 'down'), 2);
});
