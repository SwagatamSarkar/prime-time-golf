import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../src/fx.js';

test('a burst makes particles that fall, fade and are removed; the same seed gives the same burst', () => {
  const a = F.createFx(3), b = F.createFx(3);
  a.burst('sand', 1, 2, 3, 1); b.burst('sand', 1, 2, 3, 1);
  assert.deepEqual(a.parts, b.parts); assert.ok(a.parts.length >= 10);
  assert.ok(a.parts.every((p) => p.vy > 0 && p.life > 0.4));
  for (let i = 0; i < 200; i++) a.step(1 / 60);
  assert.equal(a.parts.length, 0, 'everything has landed or faded within about three seconds');
});

test('a hard landing throws more than a roll; water and the cup add a ripple; the pools are capped', () => {
  const f = F.createFx(1); f.burst('grass', 0, 0, 0, 0.3); const soft = f.parts.length; f.clear(); f.burst('grass', 0, 0, 0, 1.3);
  assert.ok(f.parts.length > soft); f.clear();
  f.burst('water', 0, 0, 0); assert.equal(f.rings.length, 1); f.burst('cup', 0, 0, 0); assert.equal(f.rings.length, 2);
  f.burst('sand', 0, 0, 0); assert.equal(f.rings.length, 2, 'sand has no ripple');
  for (let i = 0; i < 30; i++) f.burst('water', 0, 0, 0, 3);
  assert.ok(f.parts.length <= F.MAX_PARTICLES && f.rings.length <= F.MAX_RINGS);
  f.step(2); assert.equal(f.rings.length, 0);
});

test('a switched-off effects layer makes nothing, and an unknown kind is ignored', () => {
  const f = F.createFx(1); f.enabled = false; f.burst('sand', 0, 0, 0); assert.equal(f.parts.length, 0);
  f.enabled = true; f.burst('nope', 0, 0, 0); assert.equal(f.parts.length, 0);
});

test('the cup: the ball sinks in about a third of a second and the flag wobble dies away', () => {
  assert.equal(F.sinkAmount(-1), 0); assert.equal(F.sinkAmount(0.35), 1); assert.equal(F.sinkAmount(5), 1);
  assert.equal(F.flagShake(-1), 0); assert.ok(Math.abs(F.flagShake(0.04)) > Math.abs(F.flagShake(2)));
  assert.ok(Math.abs(F.flagShake(3)) < 0.001);
});

test('what a landing kicks up depends on the surface', () => {
  assert.equal(F.landingKind('sand', true).kind, 'sand'); assert.ok(F.landingKind('sand', true).k > F.landingKind('sand', false).k);
  assert.equal(F.landingKind('rough', true).kind, 'dust'); assert.equal(F.landingKind('fairway', true).kind, 'grass');
  assert.equal(F.landingKind('water', true), null);
});
