import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../src/courses.js';
import { THEME_IDS } from '../src/themes.js';
import { MEADOW, meadowSpots } from '../src/meadow.js';
import { SCENES } from '../src/ambience.js';

test('every theme has planting and a sound scene', () => {
  for (const id of THEME_IDS) assert.ok(MEADOW[id] && SCENES[id], id);
});
test('planting stays off the fairway, green, tee, sand and water, and is the same every time', () => {
  for (const c of COURSES) {
    const h = c.hole(0), s = meadowSpots(h, 0.3);
    for (const p of [...s.tufts, ...s.flowers]) assert.ok(['rough', 'deep'].includes(h.surfaceAt(p.x, p.z)), c.name);
    for (const p of s.bushes) assert.equal(h.surfaceAt(p.x, p.z), 'deep');
    assert.ok(s.tufts.length > 100 && s.flowers.length > 20, `${c.name}: ${s.tufts.length} tufts, ${s.flowers.length} flowers`);
    assert.deepEqual(meadowSpots(h, 0.3), s);
  }
});
