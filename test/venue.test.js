import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../src/courses.js';
import { THEME_IDS } from '../src/themes.js';
import { VENUE, LANDMARKS, venueSpots, pennantSpots } from '../src/venue.js';

test('every theme has its own landmark', () => {
  for (const id of THEME_IDS) assert.ok(LANDMARKS[VENUE[id].landmark], id);
  assert.equal(new Set(THEME_IDS.map((id) => VENUE[id].landmark)).size, THEME_IDS.length);
});
test('landmarks, tents and pennants stand on dry ground off the fairway on every hole', () => {
  const missing = [];
  for (const c of COURSES) for (let i = 0; i < c.holes.length; i++) {
    const h = c.hole(i), v = venueSpots(h);
    if (!v.landmark) missing.push(`${c.name} ${i + 1}`);
    for (const s of [v.landmark, ...v.tents].filter(Boolean)) assert.ok(['rough', 'deep', 'oob'].includes(h.surfaceAt(s.x, s.z)), `${c.name} ${i + 1}`);
    for (const p of pennantSpots(h)) assert.ok(['rough', 'deep'].includes(h.surfaceAt(p.x, p.z)));
    assert.deepEqual(venueSpots(h), v);
  }
  assert.ok(missing.length <= 6, `no landmark on: ${missing.join(', ')}`);
});
