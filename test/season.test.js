import test from 'node:test';
import assert from 'node:assert/strict';
import { courseById, COURSES } from '../src/courses.js';
import * as M from '../src/season.js';
import { GOLFERS, tourGolfers, golferById } from '../src/field.js';

const card = (seed, i, over = 1) => courseById(M.tournaments({ seed })[i].course).holes.map((h) => h.par + over); // strokes: par + over on every hole, on the course this season's seed gives tournament i

test('the four tournaments each have a course that exists, all different', () => {
  for (const seed of [1, 5, 99, 123456]) {
    const t = M.tournaments({ seed }); assert.equal(t.length, 4);
    for (const x of t) assert.equal(courseById(x.course).id, x.course);
    assert.equal(new Set(t.map((x) => x.course)).size, 4);
    assert.deepEqual(M.tournaments({ seed }), t, 'the same seed draws the same season');
  }
  assert.equal(M.RIVALS.length, 7); assert.equal(M.POINTS.length, 8);
});

test('rival rounds are repeatable, sensible, and better players score lower', () => {
  const c = courseById('links'), a = M.rivalRound(M.RIVALS[0], c, 99, 0), b = M.rivalRound(M.RIVALS[0], c, 99, 0);
  assert.deepEqual(a, b); assert.equal(a.length, 6);
  assert.ok(a.every((n, i) => n >= 1 && n >= c.holes[i].par - 2 && n <= c.holes[i].par + 3));
  const avg = (r) => { let t = 0; for (let s = 1; s <= 120; s++) t += M.rivalRound(r, c, s, 0).reduce((x, y) => x + y, 0); return t / 120; };
  assert.ok(avg(M.RIVALS[0]) < avg(M.RIVALS[6]) - 2.5, 'the best rival beats the weakest by a few strokes a round');
});

test('a season is finished tournament by tournament, and the old season is left alone', () => {
  const s0 = M.newSeason({ seed: 5 }), s1 = M.finishTournament(s0, card(5, 0));
  assert.equal(s0.results.length, 0); assert.equal(s1.results.length, 1); assert.equal(M.nextIndex(s1), 1);
  assert.equal(M.finishTournament(s1, [1, 2]), s1, 'a card of the wrong length is refused');
  let s = s0; for (let i = 0; i < 4; i++) s = M.finishTournament(s, card(5, i));
  assert.ok(M.isDone(s)); assert.equal(M.finishTournament(s, card(5, 0)), s);
  assert.notEqual(M.tournamentSeed(s0, 0), M.tournamentSeed(s0, 1));
});

test('the leaderboard ranks everyone, ties share a place, and the points add up', () => {
  const s = M.finishTournament(M.newSeason({ seed: 5 }), card(5, 0, 0)), lb = M.leaderboard(s, 0);
  assert.equal(lb.length, 8); assert.ok(lb.every((r, i) => i === 0 || lb[i - 1].total <= r.total));
  assert.equal(lb.filter((r) => r.you).length, 1);
  assert.ok(lb.every((r) => r.place >= 1 && r.place <= 8));
  const sumPts = lb.reduce((n, r) => n + r.points, 0);
  assert.ok(Math.abs(sumPts - M.POINTS.reduce((a, b) => a + b, 0)) <= 4, 'tied places average the points, so the total stays near the same');
  const tied = M.leaderboard({ results: [{ totals: { you: 20, vance: 20, okafor: 25, brandt: 26, ito: 27, duarte: 28, lindqvist: 29, moreau: 30 } }] }, 0);
  assert.deepEqual([tied[0].place, tied[1].place], [1, 1]); assert.equal(tied[0].points, 85);
});

test('a perfect season wins the title; a poor one does not', () => {
  const play = (over) => { let s = M.newSeason({ seed: 8 }); for (let i = 0; i < 4; i++) s = M.finishTournament(s, card(8, i, over)); return s; };
  assert.equal(M.seasonResult(M.newSeason({ seed: 8 })), null);
  assert.equal(M.seasonResult(play(-1)), 'champion');
  assert.equal(M.seasonResult(play(4)), 'finished');
  const st = M.standings(play(-1)); assert.equal(st[0].you, true); assert.equal(st[0].points, 400); assert.equal(st.length, 8);
});

test('a season survives a save code, and a damaged or forged code is refused', () => {
  let s = M.newSeason({ seed: 21, diff: 'pro' }); s = M.finishTournament(s, card(21, 0)); s = M.finishTournament(s, card(21, 1, 0));
  const code = M.seasonCode(s), back = M.seasonFromCode(code);
  assert.ok(back.ok); assert.deepEqual(back.season, s);
  assert.equal(M.seasonFromCode(code.slice(0, -3)).ok, false);
  assert.equal(M.seasonFromCode('hello').ok, false);
  const forged = M.seasonFromCode(code.replace(/\.[^.]+$/, '') + '.zzz'); assert.equal(forged.ok, false);
  assert.equal(M.cleanSeason({ v: 1, seed: 3, results: [{ strokes: [1, 1] }] }), null);
  assert.equal(M.cleanSeason(null), null);
});

test('the draw reaches all ten courses across seasons, and older saves are dropped', () => {
  const seen = new Set(); for (let seed = 1; seed <= 60; seed++) for (const t of M.tournaments({ seed })) seen.add(t.course);
  assert.equal(seen.size, COURSES.length); assert.equal(COURSES.length, 10);
  assert.equal(M.SEASON_VERSION, 3);
  for (const v of [1, 2]) assert.equal(M.cleanSeason({ v, seed: 3, diff: 'standard', golfer: 'ashby', results: [] }), null, `a version-${v} season is restarted, not replayed with new rivals`);
  assert.ok(M.cleanSeason({ v: 3, seed: 3, diff: 'standard', golfer: 'ashby', results: [] }));
  assert.equal(M.cleanSeason({ v: 3, seed: 3, diff: 'standard', golfer: 'nobody', results: [] }), null);
});

test('each tour has its own four majors and the other seven golfers as rivals', () => {
  for (const tour of ['men', 'women']) {
    const field = tourGolfers(tour);
    for (const g of field) {
      const rv = M.rivalsFor(g.id);
      assert.equal(rv.length, 7);
      assert.deepEqual([...rv.map((r) => r.id), g.id].sort(), field.map((x) => x.id).sort(), 'the rest of the same tour');
      assert.deepEqual(rv.map((r) => r.skill), M.RIVALS.map((r) => r.skill), 'the field is as strong whoever you pick');
    }
    const names = M.tournaments(M.newSeason({ seed: 4, golfer: field[0].id })).map((t) => t.name);
    assert.deepEqual(names, M.MAJORS[tour]);
  }
  assert.equal(new Set([...M.MAJORS.men, ...M.MAJORS.women]).size, 8);
  assert.deepEqual(M.rivalsFor('ashby').map((r) => r.id), ['vance', 'okafor', 'brandt', 'ito', 'duarte', 'lindqvist', 'moreau']);
});

test('ratings move a rival between holes, not over a whole round', () => {
  const long = golferById('vance').ratings;
  assert.ok(M.ratingEdge(long, 5) > 0 && M.ratingEdge(long, 3) < 0, 'a long hitter gains on par 5s and gives it back on par 3s');
  assert.equal(M.ratingEdge(golferById('ashby').ratings, 4), 0);
  for (const g of GOLFERS) for (const c of COURSES) assert.ok(Math.abs(c.holes.reduce((n, h) => n + M.ratingEdge(g.ratings, h.par), 0)) <= 0.25, `${g.id} on ${c.id}`);
});

test('a women\'s season plays through and survives its save code', () => {
  let s = M.newSeason({ seed: 8, golfer: 'strand' });
  for (let i = 0; i < 4; i++) s = M.finishTournament(s, card(8, i, -1));
  assert.ok(M.isDone(s)); assert.equal(M.seasonResult(s), 'champion');
  const names = M.standings(s).map((e) => e.name);
  assert.ok(names.includes('E. Marlowe') && !names.includes('A. Strand') && !names.includes('A. Vance'));
  const back = M.seasonFromCode(M.seasonCode(s));
  assert.ok(back.ok); assert.deepEqual(back.season, s); assert.equal(back.season.golfer, 'strand');
});

test('the women\'s rivals are stronger from field rev 2, the men\'s are the same, and an older season keeps its rivals', () => {
  const c = courseById('links'), mean = (r, field) => { let t = 0; for (let s = 1; s <= 600; s++) t += M.rivalRound(r, c, s, 0, 'standard', field).reduce((x, y) => x + y, 0); return t / 600; };
  for (const r of M.rivalsFor('marlowe')) { const gain = mean(r, 1) - mean(r, 2); assert.ok(gain > 0.45 && gain < 0.95, `${r.id} gains ${gain}`); }
  for (const r of M.RIVALS) assert.equal(mean(r, 1), mean(r, 2));
  const old = { v: M.SEASON_VERSION, seed: 8, diff: 'standard', golfer: 'marlowe', results: [{ strokes: card(8, 0) }] }, kept = M.cleanSeason(old);
  assert.equal(kept.field, 1); assert.equal(M.newSeason({ seed: 8, golfer: 'marlowe' }).field, M.FIELD_REV);
  assert.deepEqual(kept.results, M.finishTournament(M.newSeason({ seed: 8, golfer: 'marlowe', field: 1 }), card(8, 0)).results);
  const back = M.seasonFromCode(M.seasonCode(kept)); assert.ok(back.ok); assert.equal(back.season.field, 1, 'and still does after another save');
});
