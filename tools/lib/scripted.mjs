// Shared by the determinism check and the sim fingerprints: a scripted player that plays a whole round through the sim (no browser).
import * as S from '../../src/sim.js';
import { seededCourse } from '../../src/courses.js';
import { modsFor, forwardTee } from '../../src/ratings.js';

export const mulberry = (a) => () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const r1 = (v) => Math.round(v * 10) / 10;

/** Play a whole round with a scripted player. Returns the round and a trace: one entry per shot. */
export function playRound(course, seed, diff, golfer = null) {
  const mods = modsFor(golfer), round = S.newRound(seededCourse(course, seed, forwardTee(golfer)), seed, diff, mods), rnd = mulberry(seed * 31 + 7), trace = [];
  for (;;) {
    const h = S.holeOf(round), club = S.recommendClub(round), d = S.distToPin(round);
    const base = club === 'putter' ? S.powerForDistance('putter', d) : S.powerForDistance(club, d, mods);
    const shot = { club, power: Math.max(0.1, Math.min(1, (Number.isFinite(base) ? base : 0.8) * (0.85 + rnd() * 0.3))), aim: S.aimToPin(h, round.ball.x, round.ball.z) + (rnd() - 0.5) * 0.08 };
    if (rnd() < 0.4) shot.timing = Math.round((rnd() - 0.5) * 100) / 100 || 0.01;
    shot.aim = Math.round(shot.aim * 1000) / 1000; shot.power = Math.round(shot.power * 1000) / 1000; // the log stores thousandths, as a real round does
    if (!S.takeShot(round, shot)) throw new Error('the sim refused a shot in phase ' + round.phase);
    let ev = null, n = 0; while (round.phase === 'flying' && n++ < 60000) ev = S.stepRound(round) || ev;
    trace.push([round.log.length, round.hole + 1, club, ev, r1(round.ball.x), r1(round.ball.z), S.strokesOn(round, round.hole)].join(','));
    if (round.phase === 'holed') { if (!S.nextHole(round) || round.phase === 'done') break; }
    if (round.log.length > 400) throw new Error('a round ran past 400 shots');
  }
  return { round, trace };
}
