// Balance run: how hard is each course and difficulty, and how do the Majors rivals compare? Pure node, no browser, no dependencies.
// Two scripted players play every course on every difficulty over many seeds:
//   caddie  follows the in-game caddie exactly (its club, aim and power) with a perfect timed tap: the best a player can do with the help on.
//   human   the same advice, but a player's errors: the timed-tap marker is hit with a spread (sd 0.25 of the bar, so the difficulty's sweet
//           spot matters), power is off by about 4% (putts 8%). This is a stand-in for an average player, NOT a measured one.
// It reports, per course and difficulty: mean score to par, the spread, birdies or better, double bogeys or worse, penalties and pick-ups
// per round; per hole on the two city courses; and the seven Majors rivals' mean score to par on every course against the players.
// It does NOT tune anything: it prints what it finds, and `--update` saves the means as tools/balance.baseline.json so later runs show drift.
// Usage: node tools/balance.mjs [--update] [--seeds=N] [--holes]     (default 8 seeds, about 20 min; COURSE=id to limit)
// Exit code 1 only when a mean has drifted from the baseline by more than 0.1 strokes per round (the fingerprints catch any change at all).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COURSES, seededCourse } from '../src/courses.js';
import * as S from '../src/sim.js';
import { RIVALS, rivalRound, rivalsFor } from '../src/season.js';
import { defaultGolfer } from '../src/field.js';

const ALL_RIVALS = [...RIVALS, ...rivalsFor(defaultGolfer('women').id)]; // both tours: ids differ
import { mulberry } from './lib/scripted.mjs';

const arg = (n, d) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.split('=')[1] : d; };
const SEEDS = Number(arg('seeds', 8)), ONLY = process.env.COURSE, UPDATE = process.argv.includes('--update'), HOLES = process.argv.includes('--holes');
const FILE = fileURLToPath(new URL('./balance.baseline.json', import.meta.url));
const courses = COURSES.filter((c) => !ONLY || c.id === ONLY), diffs = Object.keys(S.DIFFS);
const normal = (rnd) => (rnd() + rnd() + rnd() - 1.5) / 0.5 / 3 * 1.7; // about sd 1 (bell of three, rescaled)
const mean = (a) => a.reduce((n, v) => n + v, 0) / Math.max(1, a.length);
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };

function play(course, seed, diff, kind) {
  const r = S.newRound(seededCourse(course, seed), seed, diff), rnd = mulberry(seed * 17 + 3), out = { cap: 0 };
  for (let n = 0; n < 300; n++) {
    const c = S.caddie(r); if (!c) throw new Error('no caddie advice');
    const shot = { club: c.club, aim: c.aim, power: c.power };
    if (kind === 'human') {
      const putt = c.club === 'putter';
      shot.power = Math.max(0.03, Math.min(1, c.power * (1 + normal(rnd) * (putt ? 0.08 : 0.04))));
      if (!putt) { const t = S.tapTiming(Math.max(-1, Math.min(1, normal(rnd) * 0.25)), r.rules.sweet); if (t) shot.timing = t; }
    }
    S.takeShot(r, shot); let k = 0; while (r.phase === 'flying' && k++ < 60000) S.stepRound(r);
    if (r.phase === 'holed') { if (!S.nextHole(r) || r.phase === 'done') break; }
  }
  const per = course.holes.map((h, i) => ({ par: h.par, strokes: S.cardScore(r, i), pen: r.penalties[i], pick: S.strokesOn(r, i) >= h.par + S.MAX_OVER_PAR }));
  return per;
}

const res = {}; const holeTable = {};
const t0 = Date.now();
for (const c of courses) for (const d of diffs) for (const kind of ['caddie', 'human']) {
  const rounds = []; for (let i = 0; i < SEEDS; i++) rounds.push(play(c, 5000 + i * 104729, d, kind));
  const toPar = rounds.map((r) => r.reduce((n, h) => n + h.strokes - h.par, 0)), flat = rounds.flat();
  res[`${c.id}/${d}/${kind}`] = {
    toPar: +mean(toPar).toFixed(2), sd: +sd(toPar).toFixed(2), birdies: +(flat.filter((h) => h.strokes - h.par <= -1).length / SEEDS).toFixed(2),
    doubles: +(flat.filter((h) => h.strokes - h.par >= 2).length / SEEDS).toFixed(2), penalties: +(flat.reduce((n, h) => n + h.pen, 0) / SEEDS).toFixed(2), pickups: +(flat.filter((h) => h.pick).length / SEEDS).toFixed(2),
  };
  if (d === 'standard') holeTable[`${c.id}/${kind}`] = c.holes.map((h, i) => +mean(rounds.map((r) => r[i].strokes - h.par)).toFixed(2));
}
const rivals = {};
for (const c of courses) for (const d of diffs) {
  const p = c.holes.reduce((n, h) => n + h.par, 0);
  rivals[`${c.id}/${d}`] = Object.fromEntries(ALL_RIVALS.map((rv) => [rv.id, +mean(Array.from({ length: 200 }, (_, i) => rivalRound(rv, c, 9000 + i, 0, d).reduce((n, v) => n + v, 0) - p)).toFixed(2)]));
}

// ---- report
const pad = (v, n) => String(v).padStart(n), sgn = (v) => (v > 0 ? '+' : '') + v.toFixed(2);
console.log(`Balance run: ${SEEDS} rounds per cell, ${((Date.now() - t0) / 1000).toFixed(0)} s. Score is strokes against par for the six holes.\n`);
console.log('course       diff      | caddie: to par  sd  birdies dbl+ pen pick | human: to par  sd  birdies dbl+ pen pick | rivals best..worst (to par)');
for (const c of courses) for (const d of diffs) {
  const a = res[`${c.id}/${d}/caddie`], b = res[`${c.id}/${d}/human`], rv = RIVALS.map((r) => rivals[`${c.id}/${d}`][r.id]);
  console.log(`${c.id.padEnd(12)} ${d.padEnd(9)} | ${pad(sgn(a.toPar), 14)} ${pad(a.sd, 4)} ${pad(a.birdies, 7)} ${pad(a.doubles, 4)} ${pad(a.penalties, 3)} ${pad(a.pickups, 4)} | ${pad(sgn(b.toPar), 13)} ${pad(b.sd, 4)} ${pad(b.birdies, 7)} ${pad(b.doubles, 4)} ${pad(b.penalties, 3)} ${pad(b.pickups, 4)} | ${sgn(Math.min(...rv))} .. ${sgn(Math.max(...rv))}`);
}
// where do the players land among the rivals (on average strokes, ties go against the player)
console.log('\nPlace among the seven rivals by mean score (1 = beats them all), standard difficulty:');
for (const c of courses) {
  const rv = RIVALS.map((r) => [r.id, rivals[`${c.id}/standard`][r.id]]), row = ['caddie', 'human'].map((k) => `${k} ${1 + rv.filter(([, v]) => v <= res[`${c.id}/standard/${k}`].toPar).length}`);
  console.log(`  ${c.id.padEnd(12)} ${row.join('   ')}   (rivals ${rv.map(([id, v]) => `${id} ${sgn(v)}`).join(', ')})`);
}
// holes that look off on their own (caddie, standard)
console.log('\nHoles to look at (mean over par for the caddie on Standard: under -0.6 is too easy, over +1.6 too hard):');
let flagged = 0;
for (const c of courses) holeTable[`${c.id}/caddie`].forEach((v, i) => { if (v < -0.6 || v > 1.6) { flagged++; console.log(`  ${c.id} hole ${i + 1} (par ${c.holes[i].par}, ${Math.round(c.holes[i].length || 0) || ''}) ${sgn(v)}`); } });
if (!flagged) console.log('  none');
if (HOLES || ONLY) for (const c of courses) console.log(`\n${c.id} per hole (to par) caddie ${holeTable[`${c.id}/caddie`].map(sgn).join(' ')} | human ${holeTable[`${c.id}/human`].map(sgn).join(' ')}`);
else for (const id of ['metro', 'oldtown']) if (holeTable[`${id}/caddie`]) console.log(`\n${id} per hole (to par) caddie ${holeTable[`${id}/caddie`].map(sgn).join(' ')} | human ${holeTable[`${id}/human`].map(sgn).join(' ')}`);

// ---- baseline
const snap = { seeds: SEEDS, players: res, rivals };
if (UPDATE) { writeFileSync(FILE, JSON.stringify(snap, null, 1) + '\n'); console.log(`\nWrote the baseline to tools/balance.baseline.json`); process.exit(0); }
if (!existsSync(FILE)) { console.log('\nNo baseline yet (node tools/balance.mjs --update).'); process.exit(0); }
const base = JSON.parse(readFileSync(FILE, 'utf8')); let drift = 0;
if (base.seeds !== SEEDS) console.log(`\nBaseline was made with ${base.seeds} seeds; this run used ${SEEDS}, so drift is not compared.`);
else {
  for (const [k, v] of Object.entries(res)) if (base.players[k] && Math.abs(base.players[k].toPar - v.toPar) > 0.1) { drift++; console.log(`  DRIFT ${k}: ${sgn(base.players[k].toPar)} -> ${sgn(v.toPar)}`); }
  for (const [k, o] of Object.entries(rivals)) for (const [id, v] of Object.entries(o)) if (base.rivals[k] && Math.abs(base.rivals[k][id] - v) > 0.1) { drift++; console.log(`  DRIFT rival ${k}/${id}: ${sgn(base.rivals[k][id])} -> ${sgn(v)}`); }
  console.log(drift ? `\n${drift} drift(s) from the baseline.` : '\nNo drift from the baseline.');
}
process.exit(drift ? 1 : 0);
