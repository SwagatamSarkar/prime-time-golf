import test from 'node:test';
import assert from 'node:assert/strict';
import { blocksView } from '../src/sightline.js';

const from = { x: 0, z: 0 }, to = { x: 0, z: 40 };

test('only trees between the camera and the target block the view', () => {
  assert.ok(blocksView({ x: 1, z: 10, r: 2 }, from, to));
  assert.ok(!blocksView({ x: 12, z: 10, r: 2 }, from, to));
  assert.ok(!blocksView({ x: 0, z: 70, r: 2 }, from, to));
});
