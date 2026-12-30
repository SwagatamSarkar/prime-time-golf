import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES } from '../src/courses.js';
import * as C from '../src/challenges.js';
import * as R from '../src/records.js';

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test('plans are repeatable and every attempt starts on a sensible lie', () => {
  for (const c of COURSES) for (const id of C.ORDER) {
    const a = C.plan(id, c, 1234), b = C.plan(id, c, 1234);
    assert.deepEqual(a, b); assert.equal(a.length, C.CHALLENGES[id].attempts);
    for (const t of a) {
      const h = c.hole(t.hole), s = h.surfaceAt(t.lie[0], t.lie[1]);
      if (id === 'putt') { assert.equal(s, 'green', `${c.id} putt lie`); assert.ok(t.dist >= 1 && t.dist <= 12.5); }
      if (id === 'pin') { assert.ok(!['water', 'oob'].includes(s), `${c.id} pin lie on ${s}`); assert.ok(t.dist >= 25 && t.dist <= 160, `${c.id} pin ${t.dist}`); }
    }
  }
});

test('drives start on the longest holes, one per attempt', () => {
  for (const c of COURSES) { const p = C.plan('drive', c, 5); assert.equal(new Set(p.map((t) => t.hole)).size, 3); assert.ok(c.hole(p[0].hole).length >= c.hole(p[2].hole).length); }
});

test('attempt scores and totals', () => {
  assert.equal(C.scoreAttempt('pin', { holed: true }), 0);
  assert.equal(C.scoreAttempt('pin', { penalty: true }), C.PIN_MISS);
  assert.equal(C.scoreAttempt('pin', { toPin: 3.24 }), 3.2);
  assert.equal(C.scoreAttempt('pin', { toPin: 90 }), C.PIN_MISS);
  assert.equal(C.scoreAttempt('drive', { carried: 201.4 }), 201); assert.equal(C.scoreAttempt('drive', { carried: 250, penalty: true }), 0);
  assert.equal(C.scoreAttempt('putt', { holed: true }), 3); assert.equal(C.scoreAttempt('putt', { toPin: 0.8 }), 1); assert.equal(C.scoreAttempt('putt', { toPin: 1.4 }), 0);
  assert.equal(C.total('drive', [180, 0, 210]), 210); assert.equal(C.total('pin', [3.2, 4.1, 0]), 7.3); assert.equal(C.total('putt', [3, 1, 0, 0, 3]), 7);
  assert.ok(C.isBetter('pin', 5, 9) && C.isBetter('drive', 9, 5) && !C.isBetter('putt', 3, 3));
});

test('the daily streak grows on consecutive days, resets on a gap, ignores repeats', () => {
  const p = R.blank();
  R.noteDaily(p, '2026-12-30'); R.noteDaily(p, '2026-12-30'); assert.equal(p.streak.count, 1);
  R.noteDaily(p, '2026-12-31'); R.noteDaily(p, '2027-01-01'); assert.equal(p.streak.count, 3); assert.equal(p.streak.best, 3);
  assert.equal(R.dayBefore('2027-03-01'), '2027-02-28'); assert.equal(R.dayBefore('2028-03-01'), '2028-02-29');
  assert.equal(R.liveStreak(p, '2027-01-02'), 3); assert.equal(R.liveStreak(p, '2027-01-03'), 0);
  R.noteDaily(p, '2027-01-05'); assert.equal(p.streak.count, 1); assert.equal(p.streak.best, 3);
});

test('hole bests only improve; challenge bests respect direction', () => {
  const p = R.blank();
  assert.equal(R.noteHoles(p, 'links', [4, 5, 0]).length, 2);
  assert.deepEqual(R.noteHoles(p, 'links', [5, 4, 3]).map((x) => x.index), [1, 2]);
  assert.equal(R.holeBest(p, 'links', 1), 4);
  assert.equal(R.noteChallenge(p, 'pin', 'links', 20, false), true); assert.equal(R.noteChallenge(p, 'pin', 'links', 25, false), false);
  assert.equal(p.ch['pin:links'].best, 20); assert.equal(p.ch['pin:links'].plays, 2);
  assert.equal(R.noteChallenge(p, 'drive', 'links', 180, true), true); assert.equal(R.noteChallenge(p, 'drive', 'links', 170, true), false);
});

test('unlocks come from the profile and are announced once', () => {
  const p = R.blank();
  assert.equal(R.courseOpen(p, 'magnolia'), false); assert.equal(R.courseOpen(p, 'links'), true);
  p.rounds = 2; const a = R.claim(p).map((x) => x.id);
  assert.ok(a.includes('outfit:navy') && a.includes('course:magnolia')); assert.equal(R.claim(p).length, 0);
  p.aces = 1; p.drive = 205; assert.deepEqual(R.claim(p).map((x) => x.id).sort(), ['outfit:midnight', 'tracer:yellow']);
  p.outfit = 'green'; R.claim(p); assert.equal(p.outfit, 'club', 'an outfit that is not earned is dropped');
});

test('a profile survives a round trip and bad storage is ignored', () => {
  const s = mem(), p = R.blank(); p.rounds = 3; p.holes['links:0'] = 3; p.outfit = 'navy'; R.save(s, p);
  const q = R.load(s); assert.equal(q.rounds, 3); assert.equal(q.holes['links:0'], 3); assert.equal(q.outfit, 'navy');
  s.setItem(R.PROFILE_KEY, '{"rounds":"x","holes":{"bad key":4,"links:0":99},"outfit":"nope","streak":{"last":"yesterday"}}');
  const z = R.load(s); assert.equal(z.rounds, 0); assert.deepEqual(z.holes, {}); assert.equal(z.outfit, 'club'); assert.equal(z.streak.last, '');
  s.setItem(R.PROFILE_KEY, 'not json'); assert.equal(R.load(s).rounds, 0);
});

test('the shared result is a line per fact and a square per hole', () => {
  assert.equal(R.resultGrid([-1, 0, 1, 3, -2]), '🟩⬜🟧🟥🟩');
  const t = R.shareText({ title: 'Daily 2026-12-22', course: 'Meridian Links', toPar: -2, strokes: 21, diffs: [0, -1, -1, 0, 0, 0], streak: 3, url: 'https://x.test/' });
  assert.ok(t.includes('-2 (21 strokes)') && t.includes('3 day streak') && t.split('\n').pop() === 'https://x.test/'); // the link is the last line of the shared text
  assert.ok(!R.shareText({ title: 't', course: 'c', toPar: 0, strokes: 23, diffs: [0], streak: 1, url: 'u' }).includes('streak'));
});

test('each tour keeps its own records, and either one unlocks', () => {
  const p = R.blank(), w = R.tourBook(p, 'women');
  R.claim(p); // the always-available items
  assert.equal(R.tourBook(p, 'men'), p);
  R.noteHoles(w, 'links', [3]); w.drive = 210; w.aces = 1; R.noteChallenge(w, 'putt', 'links', 12, true);
  assert.equal(R.holeBest(p, 'links', 0), 0); assert.equal(p.drive, 0); assert.deepEqual(p.ch, {});
  const got = R.claim(p).map((x) => x.id).sort();
  assert.deepEqual(got, ['outfit:midnight', 'tracer:white', 'tracer:yellow']);
  const back = R.clean(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(back.women, p.women);
  assert.deepEqual(R.clean({ v: 1, drive: 150 }).women, R.blank().women, 'a profile from before the tours keeps its records as the men\'s');
});
