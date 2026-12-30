import test from 'node:test';
import assert from 'node:assert/strict';
import { linkFor, roundFromLink } from '../src/shareplay.js';

const round = { seed: 77, build: '0.5.0', course: 'links', diff: 'standard' };

test('a link carries the golfer, and the default golfer leaves links as they were', () => {
  assert.equal(linkFor({ ...round, golfer: 'ashby' }), linkFor(round));
  assert.equal(roundFromLink(linkFor(round)).golfer, undefined);
  assert.equal(roundFromLink(linkFor({ ...round, golfer: 'marlowe' })).golfer, 'marlowe');
  assert.equal(roundFromLink(`${linkFor(round)}&g=nobody`).golfer, 'ashby', 'an unknown golfer plays as the default');
});
