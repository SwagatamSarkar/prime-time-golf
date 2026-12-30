// How do the sixteen golfers compare? The scripted "human" player (the caddie's advice with a player's errors, as in balance.mjs)
// plays every course (on Standard, or DIFF=easy|pro) with each golfer, over the same seeds. Prints one line per golfer; it tunes nothing.
// Usage: node tools/golferbalance.mjs [golfer ids...]     (SEEDS=8, DIFF=standard; about 2.5 min a golfer at 8 seeds, so run several at once)
import { COURSES, seededCourse, parOf } from '../src/courses.js';
import { GOLFERS, golferById } from '../src/field.js';
import { modsFor, forwardTee } from '../src/ratings.js';
import * as S from '../src/sim.js';
import { mulberry } from './lib/scripted.mjs';

const SEEDS = Number(process.env.SEEDS || 8), ids = process.argv.slice(2).length ? process.argv.slice(2) : GOLFERS.map((g) => g.id);
const DIFF = process.env.DIFF || 'standard';
const normal = (rnd) => (rnd() + rnd() + rnd() - 1.5) / 0.5 / 3 * 1.7;

for (const id of ids) {
  const g = golferById(id); let over = 0, rounds = 0, pen = 0;
  for (const c of COURSES) for (let i = 0; i < SEEDS; i++) {
    const seed = 5000 + i * 104729, r = S.newRound(seededCourse(c, seed, forwardTee(g)), seed, DIFF, modsFor(g)), rnd = mulberry(seed * 17 + 3);
    for (let n = 0; n < 300; n++) {
      const a = S.caddie(r), putt = a.club === 'putter';
      const shot = { club: a.club, aim: a.aim, power: Math.max(0.03, Math.min(1, a.power * (1 + normal(rnd) * (putt ? 0.08 : 0.04)))) };
      if (!putt) { const t = S.tapTiming(Math.max(-1, Math.min(1, normal(rnd) * 0.25)), r.rules.sweet); if (t) shot.timing = t; }
      S.takeShot(r, shot); let k = 0; while (r.phase === 'flying' && k++ < 60000) S.stepRound(r);
      if (r.phase === 'holed' && (!S.nextHole(r) || r.phase === 'done')) break;
    }
    over += c.holes.reduce((t, _, h) => t + S.cardScore(r, h), 0) - parOf(c); pen += r.penalties.reduce((a2, b) => a2 + b, 0); rounds++;
  }
  console.log(`${g.tour.padEnd(6)} ${g.id.padEnd(11)} ${g.style.padEnd(18)} to par ${(over / rounds).toFixed(2)}  penalties ${(pen / rounds).toFixed(2)}  (${rounds} rounds)`);
}
