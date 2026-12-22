import test from 'node:test';
import assert from 'node:assert/strict';
import { towerCam, landingCam, zoomFov } from '../src/broadcast.js';

const flat = () => 0;

test('the tower sits behind the tee on the line of the shot, above the ground', () => {
  const p = towerCam([10, 20], 0, flat); // shooting up +z
  assert.ok(Math.abs(p[0] - 10) < 1e-9 && p[2] < 20 && p[1] > 5);
  const q = towerCam([0, 0], Math.PI / 2, flat); // shooting along +x
  assert.ok(q[0] < 0 && Math.abs(q[2]) < 1e-9);
  assert.ok(towerCam([0, 0], 0, (x, z) => 30)[1] > 30);
});

test('the landing camera is ahead of the ball, off to the side, and swaps sides', () => {
  const a = landingCam({ x: 0, z: 100 }, 0, flat), b = landingCam({ x: 0, z: 100 }, 0, flat, { side: -1 });
  assert.ok(a[2] > 100 && b[2] > 100 && a[0] > 0 && b[0] < 0 && a[1] > 2);
});

test('the lens narrows with distance and stays within its limits', () => {
  assert.equal(zoomFov(5, 60), 60);
  assert.ok(zoomFov(100, 60) > zoomFov(200, 60) && zoomFov(200, 60) > zoomFov(400, 60));
  assert.equal(zoomFov(5000, 60), 13);
});
