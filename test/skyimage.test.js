import test from 'node:test';
import assert from 'node:assert/strict';
import { pixelDir, skyStats } from '../src/skyimage.js';

const W = 128, H = 64;
function sky(blob) {
  const d = new Float32Array(W * H * 4).fill(0.2);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 4, p = pixelDir(i, j, W, H), dot = p.x * blob.x + p.y * blob.y + p.z * blob.z;
    if (dot > 0.998) d[o] = d[o + 1] = d[o + 2] = 50;
  }
  return d;
}

test('pixel directions are unit vectors and the top row looks up', () => {
  const t = pixelDir(10, 0, W, H); assert.ok(t.y > 0.99);
  const m = pixelDir(5, 31, W, H); assert.ok(Math.abs(Math.hypot(m.x, m.y, m.z) - 1) < 1e-9);
});

test('the sun is found where the bright blob is', () => {
  const want = { x: 0.5, y: 0.6, z: -0.62 }, n = Math.hypot(want.x, want.y, want.z); for (const k in want) want[k] /= n;
  const s = skyStats(sky(want), W, H);
  assert.ok(want.x * s.sun.x + want.y * s.sun.y + want.z * s.sun.z > 0.99, JSON.stringify(s.sun));
  assert.ok(Math.abs(s.elevation - Math.asin(want.y)) < 0.06);
});

test('the horizon colour ignores the sun glare', () => {
  const s = skyStats(sky({ x: 1, y: 0.05, z: 0 }), W, H);
  assert.ok(s.horizon.every((v) => v < 0.5), s.horizon.join());
});
