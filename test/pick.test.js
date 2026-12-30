import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PICK_KEY, cleanPick, choose, picked, loadPick, savePick, strengths } from '../src/pick.js';
import { GOLFERS, defaultGolfer } from '../src/field.js';

const store = (value) => { const m = new Map(value === undefined ? [] : [[PICK_KEY, value]]); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('a new or damaged pick is the men\'s default, with both tours filled in', () => {
  for (const raw of [undefined, 'null', 'not json', '{"tour":"x","men":"strand","women":7}']) {
    const p = loadPick(store(raw));
    assert.deepEqual(p, { tour: 'men', men: 'ashby', women: 'marlowe' });
    assert.equal(picked(p), defaultGolfer('men'));
  }
});

test('each tour remembers its own golfer', () => {
  let p = choose(cleanPick(null), 'strand');
  assert.equal(picked(p).id, 'strand');
  p = choose(p, 'ito');
  assert.equal(picked(p).id, 'ito');
  assert.equal(picked({ ...p, tour: 'women' }).id, 'strand');
});

test('a saved pick is read back, and ?golfer= overrides it without changing what is saved', () => {
  const s = store();
  savePick(s, choose(cleanPick(null), 'penrose'));
  assert.equal(picked(loadPick(s)).id, 'penrose');
  assert.equal(picked(loadPick(s, 'duarte')).id, 'duarte');
  assert.equal(picked(loadPick(s, 'nobody')).id, 'penrose');
  assert.equal(picked(loadPick(s)).id, 'penrose');
});

test('every golfer reads as at least one strength and one weakness, and no two in a tour alike', () => {
  for (const g of GOLFERS) { const s = strengths(g); assert.ok(s.good.length && s.bad.length, g.id); }
  const lines = GOLFERS.filter((g) => g.tour === 'men').map((g) => JSON.stringify(strengths(g)));
  assert.equal(new Set(lines).size, 8);
  assert.deepEqual(strengths(defaultGolfer('men')), { good: ['No weak spot'], bad: ['No standout strength'] });
});
