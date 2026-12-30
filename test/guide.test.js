import test from 'node:test';
import assert from 'node:assert/strict';
import { guiding, stepLine, scoreWords, snapPower, SNAP } from '../src/guide.js';

test('the guide is for Easy only, can be switched off, and stays out of challenges', () => {
  assert.ok(guiding('easy')); assert.ok(!guiding('standard')); assert.ok(!guiding('pro')); assert.ok(!guiding('easy', false)); assert.ok(!guiding('easy', true, true));
});
test('every step says to use the gold mark, and the first shot explains par', () => {
  assert.match(stepLine({ strokes: 0, par: 4 }).text, /Par 4/);
  for (const s of [{ strokes: 0, par: 3 }, { strokes: 2, par: 4 }, { putt: true, strokes: 3, par: 4 }]) assert.match(stepLine(s).sub, /gold mark/);
});
test('a release near the mark snaps to it, one further off does not', () => {
  assert.equal(snapPower(0.7 + SNAP / 2, 0.7), 0.7); assert.equal(snapPower(0.7 - SNAP * 2, 0.7), 0.7 - SNAP * 2); assert.equal(snapPower(0.4, null), 0.4);
});
test('scores are put in plain words', () => { assert.match(scoreWords(1, -2), /Straight in/); assert.match(scoreWords(4, 0), /Level/); assert.match(scoreWords(7, 3), /next/); });
