// Seeds for a round: a random one, today's daily round, or one from a share link. The link format, the date key and the
// daily seed come from the engine; this file only decides what a golf link carries (the seed and the build).
import { randomSeed } from '@prime-time/engine/core/rng.js';
import { dateKey, dailySeed, makeShareHash, readShareParams, shareNote } from '@prime-time/engine/modes/share.js';

import { defaultGolfer, golferById } from './field.js';

export const SHARE_KEY = 'golf';
export const dailyRound = (date, build) => ({ kind: 'daily', date, seed: dailySeed(date, build) });
export const randomRound = () => ({ kind: 'random', seed: randomSeed() });
// `g` is the golfer, left out for the men's default so that today's links stay as they are.
export const linkFor = ({ seed, build, course, diff, golfer }) => makeShareHash(SHARE_KEY, { c: course || '', d: diff && diff !== 'standard' ? diff : '', ...(golfer && golfer !== defaultGolfer('men').id ? { g: golfer } : {}) }, seed, build);
export function roundFromLink(text) {
  const r = readShareParams(text, SHARE_KEY);
  if (!r) return null;
  const c = r.params && typeof r.params.get === 'function' ? r.params.get('c') : null;
  const d = r.params && typeof r.params.get === 'function' ? r.params.get('d') : null;
  const g = r.params && typeof r.params.get === 'function' ? r.params.get('g') : null;
  return { kind: 'shared', seed: r.seed, build: r.build, course: c || null, diff: d || 'standard', ...(g ? { golfer: golferById(g).id } : {}) };
}
export { dateKey, shareNote };
