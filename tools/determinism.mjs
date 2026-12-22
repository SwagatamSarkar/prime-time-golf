// Determinism check: the sim must give the same result from the same seed and shots, every time, in any order, and a logged round must
// replay (src/replay.js, the bug-report path) to the same card and the same ball positions. Pure node, no browser, no dependencies.
// For every course x difficulty x seed it plays a scripted round (a seeded player: caddie club, noisy power and aim, sometimes a timed tap) and
//   1. plays it again from scratch and compares every shot (event, end point, strokes),
//   2. replays its log, after a JSON round trip like a pasted bug report, and compares the card and every shot,
//   3. plays all the rounds a second time in reverse order, to catch state that leaks from one round to the next.
// Usage: node tools/determinism.mjs   (env SEEDS=12 how many seeds per course and difficulty, COURSE=id to limit)
// Exit code 1 on any difference. It does not change or tune the sim.
import { createHash } from 'node:crypto';
import { COURSES } from '../src/courses.js';
import * as S from '../src/sim.js';
import { replayLog } from '../src/replay.js';

const SEEDS = Number(process.env.SEEDS || 12), ONLY = process.env.COURSE;
const mulberry = (a) => () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const r1 = (v) => Math.round(v * 10) / 10;

/** Play a whole round with a scripted player. Returns the round and a trace: one entry per shot. */
function playRound(course, seed, diff) {
  const round = S.newRound(course, seed, diff), rnd = mulberry(seed * 31 + 7), trace = [];
  for (;;) {
    const h = S.holeOf(round), club = S.recommendClub(round), d = S.distToPin(round);
    const base = club === 'putter' ? S.powerForDistance('putter', d) : S.powerForDistance(club, d);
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
const hash = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12);
const keyOf = (c, d, s) => `${c.id}/${d}/${s}`;

const jobs = []; for (const c of COURSES) if (!ONLY || c.id === ONLY) for (const d of Object.keys(S.DIFFS)) for (let i = 0; i < SEEDS; i++) jobs.push({ c, d, seed: 1000 + i * 7919 });
const problems = [], first = new Map(); let shots = 0;
const bad = (m) => { problems.push(m); if (problems.length <= 25) console.log('  DIFFERENT', m); };
const t0 = Date.now();

for (const j of jobs) {
  const k = keyOf(j.c, j.d, j.seed), a = playRound(j.c, j.seed, j.d), b = playRound(j.c, j.seed, j.d);
  const ha = hash(a.trace.join('|')); shots += a.trace.length; first.set(k, ha);
  if (ha !== hash(b.trace.join('|'))) bad(`${k}: playing the same round twice gave different shots`);
  // the log the game would put in a bug report, through JSON
  const log = { seed: j.seed, cfg: { course: j.c.id, diff: j.d }, balls: a.round.log.map(([hole, club, power, aim, timing], n) => ({ n: n + 1, hole, club, power, aim, timing: timing ?? null })), result: { strokes: a.round.strokes, penalties: a.round.penalties } };
  const rep = replayLog(JSON.parse(JSON.stringify(log)));
  if (!rep.ok) { bad(`${k}: replay refused: ${rep.error}`); continue; }
  if (!rep.matches) bad(`${k}: replay card ${JSON.stringify(rep.strokes)}+${JSON.stringify(rep.penalties)} is not the played card ${JSON.stringify(a.round.strokes)}+${JSON.stringify(a.round.penalties)}`);
  if (rep.notes.length) bad(`${k}: replay notes ${rep.notes.join('; ')}`);
  const rt = rep.shots.map((s) => [s.n, s.hole, s.club, s.event, s.end[0], s.end[1], s.strokes].join(',')).join('|');
  if (rt !== a.trace.join('|')) bad(`${k}: replay shots differ from the played shots (first difference at shot ${1 + a.trace.findIndex((t, i) => t !== rt.split('|')[i])})`);
}
// the same rounds again, last first: nothing may leak from one round into the next
for (const j of [...jobs].reverse()) { const k = keyOf(j.c, j.d, j.seed), h = hash(playRound(j.c, j.seed, j.d).trace.join('|')); if (h !== first.get(k)) bad(`${k}: gave a different round when played in reverse order`); }

const per = Object.fromEntries(COURSES.filter((c) => !ONLY || c.id === ONLY).map((c) => [c.id, 0])); for (const j of jobs) per[j.c.id]++;
console.log(`${jobs.length} rounds (${Object.keys(per).length} courses x ${Object.keys(S.DIFFS).length} difficulties x ${SEEDS} seeds), ${shots} shots, each played 3 times and replayed once, in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
console.log(problems.length ? `DETERMINISM FAILED: ${problems.length} difference(s)` : 'Determinism check clean: every round repeated exactly, replayed to the same card and shots, and did not depend on order.');
process.exit(problems.length ? 1 : 0);
