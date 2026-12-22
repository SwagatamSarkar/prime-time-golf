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
