// Sim fingerprints: short hashes of fixed rounds and fixed shots, kept in tools/fingerprints.baseline.json, so a change to the physics,
// the wind, the courses or the rules cannot slip in unseen. Pure node, no browser, no dependencies.
//   node tools/fingerprints.mjs            compare with the baseline; exit 1 and name every difference if anything moved
//   node tools/fingerprints.mjs --update   rewrite the baseline (only when a change to play is meant, and say so in the commit)
// What is fingerprinted:
//   shot/<club>/<power>      carry and total on flat ground for every club at several powers (pure physics)
//   terrain/<course>         (see layout)
//   wind/<course>            the wind on every hole of every course for a few seeds
//   round/<course>/<diff>    a scripted round (tools/lib/scripted.mjs) over 4 seeds: every shot's event, end point and strokes
//   pins/<course>            the cup's spot on every hole for a few seeds (drawn from the round seed) and where that puts it
//   women-*                  the forward tees, and scripted rounds with the women's default golfer
//   season/draw              which four courses the Majors season plays, for a few season seeds
//   layout/<course>          the hole layouts: par, tee and pin of every hole, and the height and surface on a grid over each hole
// It does not tune or change the sim.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COURSES, seededCourse, pinSpotFor } from '../src/courses.js';
import { tournaments } from '../src/season.js';
import * as S from '../src/sim.js';
import { defaultGolfer } from '../src/field.js';
import { playRound } from './lib/scripted.mjs';

const FILE = fileURLToPath(new URL('./fingerprints.baseline.json', import.meta.url));
const hash = (s) => createHash('sha1').update(s).digest('hex').slice(0, 12);
const f = (v) => (Number.isFinite(v) ? v.toFixed(4) : String(v));
const prints = {};
const heightAtTee = (h) => S.heightAt(h, h.tee[0], h.tee[1]);

for (const c of S.CLUBS) {
  const rows = [0.25, 0.5, 0.75, 1].map((p) => { const s = S.flatShot(c.id, p); return `${p}:${f(s.carry)}:${f(s.total)}`; });
  prints[`shot/${c.id}`] = hash(rows.join('|'));
}
for (const c of COURSES) {
  prints[`layout/${c.id}`] = hash(c.holes.map((d, i) => c.hole(i)).map((h) => [h.par, f(h.tee[0]), f(h.tee[1]), f(h.pin[0]), f(h.pin[1])].join(',')).join('|'));
  const g = []; c.holes.forEach((_, i) => { const h = c.hole(i), b = h.bounds; for (let u = 0; u <= 8; u++) for (let v = 0; v <= 8; v++) { const x = b.minX + ((b.maxX - b.minX) * u) / 8, z = b.minZ + ((b.maxZ - b.minZ) * v) / 8; g.push(`${f(S.heightAt(h, x, z))}${S.surfaceAt(h, x, z)}`); } });
  prints[`terrain/${c.id}`] = hash(g.join('|'));
  prints[`pins/${c.id}`] = hash([1, 2, 3, 4].map((seed) => { const sc = seededCourse(c, seed); return c.holes.map((_, i) => { const h = sc.hole(i); return `${pinSpotFor(seed, i)}:${f(h.pin[0])},${f(h.pin[1])}`; }).join(';'); }).join('|'));
  const w = []; for (const seed of [1, 2, 3]) c.holes.forEach((_, i) => { const v = S.windFor(seed, i, c.theme.wind); w.push(`${f(v.x)},${f(v.z)}`); });
  prints[`wind/${c.id}`] = hash(w.join('|'));
  for (const d of Object.keys(S.DIFFS)) prints[`round/${c.id}/${d}`] = hash([11, 222, 3333, 44444].map((seed) => playRound(c, seed, d).trace.join('|')).join('||'));
}
// the women's tour: its forward tees, and the same scripted rounds from them with its default golfer
const women = defaultGolfer('women');
for (const c of COURSES) {
  prints[`women-layout/${c.id}`] = hash(c.holes.map((_, i) => { const h = c.hole(i, undefined, true); return [h.par, h.length, f(h.tee[0]), f(h.tee[1]), f(heightAtTee(h))].join(','); }).join('|'));
  for (const d of Object.keys(S.DIFFS)) prints[`women-round/${c.id}/${d}`] = hash([11, 222, 3333, 44444].map((seed) => playRound(c, seed, d, women).trace.join('|')).join('||'));
}
prints['season/draw'] = hash([1, 2, 3, 99, 4000000000].map((seed) => tournaments({ seed }).map((t) => t.course).join(',')).join('|'));

if (process.argv.includes('--update')) {
  writeFileSync(FILE, JSON.stringify(prints, null, 1) + '\n');
  console.log(`Wrote ${Object.keys(prints).length} fingerprints to tools/fingerprints.baseline.json`); process.exit(0);
}
if (!existsSync(FILE)) { console.error('No baseline yet: run  node tools/fingerprints.mjs --update'); process.exit(2); }
const base = JSON.parse(readFileSync(FILE, 'utf8')), changed = [], added = [], gone = [];
for (const k of Object.keys(prints)) { if (!(k in base)) added.push(k); else if (base[k] !== prints[k]) changed.push(k); }
for (const k of Object.keys(base)) if (!(k in prints)) gone.push(k);
for (const k of changed) console.log('  CHANGED', k);
for (const k of added) console.log('  NEW (not in the baseline)', k);
for (const k of gone) console.log('  MISSING (in the baseline, no longer made)', k);
const bad = changed.length + added.length + gone.length;
console.log(bad ? `FINGERPRINTS MOVED: ${changed.length} changed, ${added.length} new, ${gone.length} missing, of ${Object.keys(prints).length}. If play was meant to change, run with --update and say so in the commit.` : `Fingerprints match: ${Object.keys(prints).length} of ${Object.keys(prints).length}.`);
process.exit(bad ? 1 : 0);
