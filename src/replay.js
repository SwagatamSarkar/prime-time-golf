// Replays a bug report's shots through the sim (pure; no browser). The log holds the seed, the course, the difficulty and every shot as
// [hole, club, power x1000, aim x1000, timing x100?]; the sim is deterministic, so the same shots must give the same card. Used by tools/replay.mjs.
import { courseById, seededCourse } from './courses.js';
import * as S from './sim.js';
import { golferById } from './field.js';
import { modsFor, forwardTee } from './ratings.js';

const STEP_CAP = 60000; // a ball is never in flight this long; stops a bad log from looping

/** Replay a parsed log ({ seed, cfg: { course, diff }, balls, result }). Returns { ok, shots[], strokes[], penalties[], expected, matches, notes[] }. */
export function replayLog(log) {
  const notes = [], cfg = log.cfg || {};
  if (cfg.challenge) return { ok: false, error: 'this report is from a challenge; only rounds can be replayed' };
  const who = cfg.golfer ? golferById(cfg.golfer) : null; // no golfer in the log: the standard game
  const round = S.newRound(seededCourse(courseById(cfg.course), log.seed, forwardTee(who)), log.seed, cfg.diff || 'standard', modsFor(who)); // the cup comes from the seed
  const shots = [];
  for (const b of log.balls) {
    const hole = b.hole, [club, power, aim, timing] = [b.club, b.power, b.aim, b.timing];
    while (round.hole < hole) { if (!S.nextHole(round)) { notes.push(`shot ${b.n}: hole ${hole + 1} was reached before hole ${round.hole + 1} was finished`); break; } }
    if (round.hole !== hole) continue;
    const shot = { club, power: power / 1000, aim: aim / 1000 }; if (timing !== null && timing !== undefined) shot.timing = timing / 100;
    if (!S.takeShot(round, shot)) { notes.push(`shot ${b.n}: the sim would not take it (phase ${round.phase})`); continue; }
    let ev = null, n = 0; while (round.phase === 'flying' && n++ < STEP_CAP) ev = S.stepRound(round) || ev;
    shots.push({ n: b.n, hole: hole + 1, club, power, event: ev, end: [Math.round(round.ball.x * 10) / 10, Math.round(round.ball.z * 10) / 10], strokes: S.strokesOn(round, hole) });
  }
  const exp = log.result, matches = !!exp && JSON.stringify(exp.strokes) === JSON.stringify(round.strokes) && JSON.stringify(exp.penalties) === JSON.stringify(round.penalties);
  return { ok: true, shots, strokes: round.strokes.slice(), penalties: round.penalties.slice(), expected: exp || null, matches, notes };
}
