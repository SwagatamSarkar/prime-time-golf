import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../src/courses.js';
import { standSite, gallerySpots, cheerPose, STAND } from '../src/stand.js';

test('every course finds room for a gallery at the last green, and most for a stand', () => {
  let stands = 0;
  for (const c of COURSES) {
    const h = c.hole(c.holes.length - 1), site = standSite(h), g = gallerySpots(h, site);
    if (site) stands++;
    assert.ok(g.length >= 6, `${c.name}: gallery of ${g.length}`);
    for (const f of g) { assert.ok(['rough', 'deep'].includes(h.surfaceAt(f.x, f.z))); assert.ok(h.trees.every((t) => Math.hypot(t.x - f.x, t.z - f.z) > t.r + 0.5)); }
  }
  assert.ok(stands >= 7, `stands on ${stands} of ${COURSES.length} courses`);
});
test('a stand is behind or beside the green, dry, clear of trees, and faces the pin', () => {
  for (const c of COURSES) {
    const h = c.hole(c.holes.length - 1), s = standSite(h); if (!s) continue;
    const d = Math.hypot(s.x - h.pin[0], s.z - h.pin[1]); assert.ok(d >= 29.99 && d <= 54.01, `${c.name}: ${d} m from the pin`);
    assert.ok(Math.abs(Math.sin(s.yaw) * (h.pin[1] - s.z) - Math.cos(s.yaw) * (h.pin[0] - s.x)) < 0.01); // local +z points at the pin
    for (const t of h.trees) assert.ok(Math.hypot(t.x - s.x, t.z - s.z) > STAND.w / 2 + t.r - 6);
  }
});
test('the same hole always gives the same site and gallery', () => {
  const c = COURSES[0], a = c.hole(5), b = c.hole(5);
  assert.deepEqual(standSite(a), standSite(b)); assert.deepEqual(gallerySpots(a, standSite(a)), gallerySpots(b, standSite(b)));
});

test('a cheer starts quickly, peaks, fades and ends, and never goes below the ground', () => {
  assert.deepEqual(cheerPose(0), { lift: 0, stretch: 0 });
  assert.deepEqual(cheerPose(4.5), { lift: 0, stretch: 0 });
  assert.deepEqual(cheerPose(-1), { lift: 0, stretch: 0 });
  assert.ok(cheerPose(1, 1, 0.1).stretch > cheerPose(4, 1, 0.1).stretch && cheerPose(4, 1, 0.1).stretch > 0);
  assert.ok(cheerPose(1, 1.5, 0.2).stretch > cheerPose(1, 1, 0.2).stretch);
  for (let t = 0; t < 5; t += 0.05) { const c = cheerPose(t, 1.5, 0.37); assert.ok(c.lift >= 0 && c.lift <= 0.25 && c.stretch >= 0 && c.stretch <= 0.34, `t=${t}`); }
});
