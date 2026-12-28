// The golfer's swing as numbers: where the club is at address, at the top and through the ball.
import test from 'node:test';
import assert from 'node:assert/strict';

const g = await import('../src/golfer.js');

test('at address the club head sits by the ball', () => {
  const head = g.swingPose(g.newPose(), 0);
  assert.ok(Math.hypot(head.x, head.y - 0.08, head.z - g.STAND) < 0.01);
});

test('the backswing goes away from the target and the finish toward it', () => {
  const top = g.newPose(), end = g.newPose();
  g.swingPose(top, g.backswing(1)); g.swingPose(end, g.swingAngle(2, g.backswing(1)));
  assert.ok(top.handL.x < -0.2 && top.handL.y > 1.3);
  assert.ok(end.handL.x > 0.2 && end.handL.y > 1.3);
});

test('the swing is back at the ball at the moment of impact, and a putt is smaller', () => {
  assert.ok(Math.abs(g.swingAngle(g.DOWNSWING_S, g.backswing(1))) < 1e-6);
  assert.ok(g.backswing(1, true) < g.backswing(1) / 2);
});

test('reactions follow the score', () => {
  assert.equal(g.moodFor(-1), 'cheer'); assert.equal(g.moodFor(0), 'nod'); assert.equal(g.moodFor(2), 'sad');
});

test('every hole-out reaction moves: cheers hop with arms up, nods wave, sad stays low', () => {
  const at = (m, t) => { const p = g.newPose(); g.reactionPose(p, m, t); return p; };
  assert.ok(at('cheer', 0.5).handR.y > 1.7 && at('cheer', 0.5).handL.y > 1.7);
  assert.ok(Math.max(...[0.1, 0.25, 0.4, 0.55].map((t) => at('cheer', t).footR.y)) > 0.05);
  assert.ok(at('nod', 0.5).handR.y > 1.4 && at('nod', 0.5).handL.y < 1);
  assert.notEqual(at('nod', 0.6).handR.x, at('nod', 0.7).handR.x);
  assert.ok(at('sad', 1).pitch > 0.3);
});

test('the weight goes to the lead foot and the trail heel comes up after a full shot, and a putt keeps both feet flat', () => {
  const top = g.newPose(), end = g.newPose(), putt = g.newPose();
  g.swingPose(top, g.backswing(1)); g.swingPose(end, g.swingAngle(2, g.backswing(1))); g.swingPose(putt, g.swingAngle(2, g.backswing(1, true), true), true);
  assert.ok(top.hipsX < 0 && end.hipsX > 0.08);
  assert.ok(end.shoeR.pitch > 0.7 && end.shoeL.pitch === 0 && end.footL.y === 0);
  assert.ok(putt.shoeR.pitch === 0 && putt.hipsX === 0);
  g.reactionPose(end, 'nod', 1); assert.ok(end.shoeR.pitch === 0 && end.hipsX === 0, 'a reaction starts from flat feet');
});

test('a left-hander is a true mirror image: the hands and feet land in mirrored places and the body is not turned inside out', async () => {
  const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => ({ addColorStop() {} })), set: (t, k, v) => { t[k] = v; return true; } });
  globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
  const THREE = await import('three'), scene = new THREE.Scene(), golfer = g.createGolfer(scene), J = golfer.figure.joints;
  const at = (lefty) => { golfer.place(lefty ? -g.STAND : g.STAND, 0, 0, 0, lefty); golfer.swing(g.backswing(0.6), false, 0); scene.updateMatrixWorld(true); return [J.armL.c, J.armR.c, J.legL.c, J.legR.c, J.armL.b].map((v) => v.clone()); };
  const r = at(false), l = at(true);
  r.forEach((v, i) => assert.ok(Math.hypot(v.x + l[i].x, v.y - l[i].y, v.z - l[i].z) < 1e-6, `joint ${i}`));
  assert.ok(golfer.figure.bones.every((b) => b.matrixWorld.determinant() > 0));
  assert.ok(Math.abs(r[0].x) < g.STAND, 'the hands are between the feet and the ball');
});
