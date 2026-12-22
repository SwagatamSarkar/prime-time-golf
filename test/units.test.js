import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dist, distNum, speed, setYards, isYards } from '../src/units.js';

test('metres by default, yards when asked, and back', () => {
  setYards(false); assert.equal(dist(120), '120 m'); assert.equal(speed(3.24), '3.2 m/s'); assert.equal(isYards(), false);
  setYards(true); assert.equal(dist(100), '109 yd'); assert.equal(dist(1.5, 1), '1.6 yd'); assert.equal(distNum(200), 219); assert.equal(speed(10), '22.4 mph');
  setYards(false); assert.equal(dist(100), '100 m');
});
