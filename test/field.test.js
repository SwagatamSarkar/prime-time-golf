import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GOLFERS, TOURS, RATINGS, RATING_MAX, tourGolfers, defaultGolfer, golferById } from '../src/field.js';
import { RIVALS, YOU } from '../src/season.js';
import { OUTFITS } from '../src/records.js';

test('sixteen golfers, eight a tour, with distinct ids and names', () => {
  assert.equal(GOLFERS.length, 16);
  for (const t of TOURS) assert.equal(tourGolfers(t).length, 8);
  assert.equal(new Set(GOLFERS.map((g) => g.id)).size, 16);
  assert.equal(new Set(GOLFERS.map((g) => g.name)).size, 16);
  assert.ok(!GOLFERS.some((g) => g.id === YOU));
  for (const g of GOLFERS) assert.ok(g.hand === 'left' || g.hand === 'right');
});

test('every golfer has the same rating total, and all but the default a clear strength and weakness', () => {
  for (const g of GOLFERS) {
    assert.deepEqual(Object.keys(g.ratings), RATINGS);
    const v = Object.values(g.ratings);
    assert.ok(v.every((n) => Number.isInteger(n) && Math.abs(n) <= RATING_MAX), g.id);
    assert.equal(v.reduce((a, b) => a + b, 0), 0, g.id);
    if (g === defaultGolfer(g.tour)) assert.ok(v.every((n) => n === 0), g.id);
    else { assert.ok(v.includes(RATING_MAX), g.id); assert.ok(v.includes(-RATING_MAX), g.id); }
  }
});

test('no two golfers in a tour play alike, and the tours mirror each other', () => {
  const sheet = (g) => [g.style, g.hand, ...Object.values(g.ratings)].join();
  for (const t of TOURS) assert.equal(new Set(tourGolfers(t).map((g) => Object.values(g.ratings).join())).size, 8);
  assert.deepEqual(tourGolfers('women').map(sheet), tourGolfers('men').map(sheet));
});

test('within a tour each golfer has their own shirt colour and their own head (hair style, hair colour and headwear)', () => {
  for (const t of TOURS) {
    const g = tourGolfers(t);
    assert.equal(new Set(g.map((x) => x.look.shirt)).size, 8, t);
    assert.equal(new Set(g.map((x) => [x.look.hairStyle, x.look.hat, x.look.hair].join())).size, 8, t);
  }
});

test("the men are today's golfer and the season's seven rivals", () => {
  const [me, ...rest] = tourGolfers('men'), club = OUTFITS.find((o) => o.id === 'club');
  assert.deepEqual(rest.map((g) => [g.id, g.name]), RIVALS.map((r) => [r.id, r.name]));
  assert.equal(me.hand, 'right');
  assert.deepEqual([me.look.shirt, me.look.pants, me.look.trim], [club.shirt, club.pants, club.trim]);
});

test('lookups fall back to the default', () => {
  assert.equal(golferById('adeyemi').name, 'N. Adeyemi');
  assert.equal(golferById('nobody'), defaultGolfer('men'));
  assert.equal(defaultGolfer('women').id, 'marlowe');
  assert.equal(defaultGolfer('nope'), defaultGolfer('men'));
});
