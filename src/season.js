// The Majors season: four tournaments, one on each course, against seven computer rivals. You play your own six holes; the
// rivals' rounds are settled here from their skill (seeded, so a season always plays out the same way). A leaderboard ranks
// the eight of you, finishing places pay points, and the points add up across the season. Pure data and functions, no DOM:
// main.js keeps the saved state and asks this file what comes next. Saved as plain JSON, or as a code (engine savecode).
import { forkRng } from '@prime-time/engine/core/rng.js';
import { encodeSaveCode, decodeSaveCode } from '@prime-time/engine/modes/savecode.js';
import { COURSES, courseById } from './courses.js';
import { windFor, diffById } from './sim.js';

export const SEASON_VERSION = 2; // 2: the four tournaments are drawn from all ten courses by the season's seed (a version-1 save is dropped)
export const SAVE_PREFIX = 'golfseason';
/** The four tournaments' titles, in order. Each is played on a course drawn from all of them (see `tournaments`). */
export const MAJORS = ['The Open', 'The Classic', 'The Invitational', 'The Championship'];
export const TOURNAMENT_COUNT = MAJORS.length;
/** The season's four tournaments: { id, name, course }. The courses are four different ones out of all ten, drawn from the season's seed, so a season always plays the same. */
export function tournaments(season) {
  const ids = COURSES.map((c) => c.id), rnd = forkRng((season && season.seed) >>> 0, 'season-courses');
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return MAJORS.map((name, i) => ({ id: `major${i + 1}`, name, course: ids[i] }));
}
/** Points for each finishing place, first to eighth. Players tied on a place share the points of the places they cover. */
export const POINTS = [100, 70, 55, 45, 35, 25, 15, 10];
/** skill runs 0 to 1: the share of the way from a weekend player to a pro. Names are made up. */
export const RIVALS = [
  { id: 'vance', name: 'A. Vance', skill: 0.92 },
  { id: 'okafor', name: 'M. Okafor', skill: 0.8 },
  { id: 'brandt', name: 'L. Brandt', skill: 0.7 },
  { id: 'ito', name: 'S. Ito', skill: 0.6 },
  { id: 'duarte', name: 'R. Duarte', skill: 0.5 },
  { id: 'lindqvist', name: 'K. Lindqvist', skill: 0.4 },
  { id: 'moreau', name: 'J. Moreau', skill: 0.3 },
];
export const YOU = 'you';

/** A new season: `seed` fixes the wind and the rivals' rounds, `diff` is 'easy' | 'standard' | 'pro'. */
export function newSeason({ seed, diff = 'standard' }) {
  return { v: SEASON_VERSION, seed: seed >>> 0, diff: diffById(diff).id, results: [] };
}

/** The seed of the player's round in tournament `i` (the same wind and conditions the rivals faced). */
export const tournamentSeed = (season, i) => (Math.imul(season.seed, 31) + Math.imul(i + 1, 7919) + 17) >>> 0;
export const nextIndex = (season) => season.results.length;
export const isDone = (season) => season.results.length >= TOURNAMENT_COUNT;

/** A rival's strokes on each hole of a course: skill sets the average, the wind and the par add to it, a seeded draw adds the luck. */
export function rivalRound(rival, course, seed, tIndex, diff = 'standard') {
  const k = { easy: 0.12, standard: 0, pro: -0.1 }[diffById(diff).id];
  return course.holes.map((h, i) => {
    const rnd = forkRng(seed, `rival:${rival.id}:${tIndex}:${i}`), w = windFor(seed, i, course.theme.wind), wind = Math.hypot(w.x, w.z);
    const mean = 0.74 - 0.85 * rival.skill + k + 0.035 * wind + (h.par === 3 ? 0.05 : h.par === 5 ? -0.18 : 0);
    const bell = (rnd() + rnd() + rnd() - 1.5) / 0.5; // about -3..3
    return Math.max(1, Math.min(h.par + 3, Math.max(h.par - 2, Math.round(h.par + mean + bell * 0.42))));
  });
}

const sum = (a) => a.reduce((n, v) => n + v, 0);
const par = (course) => sum(course.holes.map((h) => h.par));

/**
 * Add the player's finished tournament. `strokes` is one number per hole (a pick-up counts as par + 4, like the card).
 * Returns a new season; the old one is not changed. Does nothing (returns the same season) if it is already over or the card is wrong.
 */
export function finishTournament(season, strokes) {
  const i = nextIndex(season), t = tournaments(season)[i], course = courseById(t && t.course);
  if (!t || !Array.isArray(strokes) || strokes.length !== course.holes.length || !strokes.every((n) => Number.isInteger(n) && n >= 1 && n <= 40)) return season;
  const seed = tournamentSeed(season, i), totals = { [YOU]: sum(strokes) };
  for (const r of RIVALS) totals[r.id] = sum(rivalRound(r, course, seed, i, season.diff));
  const rows = rank(totals);
  return { ...season, results: [...season.results, { strokes: [...strokes], totals, place: rows.find((r) => r.id === YOU).place, points: rows.find((r) => r.id === YOU).points }] };
}

/** Rank a { id: total strokes } table: lowest first, equal totals share a place and the average of the points they cover. */
function rank(totals) {
  const ids = Object.keys(totals).sort((a, b) => totals[a] - totals[b] || (a === YOU ? 1 : b === YOU ? -1 : RIVALS.findIndex((r) => r.id === a) - RIVALS.findIndex((r) => r.id === b)));
  const rows = [];
  for (let i = 0; i < ids.length;) {
    let j = i; while (j + 1 < ids.length && totals[ids[j + 1]] === totals[ids[i]]) j++;
    const pts = Math.round(sum(POINTS.slice(i, j + 1)) / (j - i + 1));
    for (let k = i; k <= j; k++) rows.push({ id: ids[k], total: totals[ids[k]], place: i + 1, tied: j > i, points: pts });
    i = j + 1;
  }
  return rows;
}

const nameOf = (id) => (id === YOU ? 'You' : (RIVALS.find((r) => r.id === id) || { name: id }).name);
/** The leaderboard of finished tournament `i`: [{ id, name, total, toPar, place, tied, points, you }], best first. */
export function leaderboard(season, i) {
  const r = season.results[i]; if (!r) return [];
  const p = par(courseById(tournaments(season)[i].course));
  return rank(r.totals).map((row) => ({ ...row, name: nameOf(row.id), toPar: row.total - p, you: row.id === YOU }));
}

/** Season standings: points added up over the finished tournaments, best first (ties by wins, then by name). */
export function standings(season) {
  const pts = Object.fromEntries([YOU, ...RIVALS.map((r) => r.id)].map((id) => [id, { id, name: nameOf(id), points: 0, wins: 0, played: 0, you: id === YOU }]));
  season.results.forEach((res, i) => { for (const row of rank(res.totals)) { const e = pts[row.id]; e.points += row.points; e.played++; if (row.place === 1) e.wins++; } void i; });
  const list = Object.values(pts).sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name));
  let place = 0; list.forEach((e, i) => { if (i === 0 || e.points !== list[i - 1].points) place = i + 1; e.place = place; });
  return list;
}

/** Once the season is over: 'champion' (first on points), 'podium' (top three), or 'finished'. null while it is still running. */
export function seasonResult(season) {
  if (!isDone(season)) return null;
  const me = standings(season).find((e) => e.you);
  return me.place === 1 ? 'champion' : me.place <= 3 ? 'podium' : 'finished';
}

/** A season read back from saved data: cleaned and checked, or null if it cannot be trusted. */
export function cleanSeason(raw) {
  if (!raw || typeof raw !== 'object' || raw.v !== SEASON_VERSION || !Number.isFinite(raw.seed) || !Array.isArray(raw.results) || raw.results.length > TOURNAMENT_COUNT) return null;
  let s = newSeason({ seed: raw.seed, diff: raw.diff });
  for (const res of raw.results) { const next = finishTournament(s, res && res.strokes); if (next === s) return null; s = next; } // replay it: the rivals' rounds come from the seed, so only your strokes are trusted
  return s;
}
export const seasonCode = (season) => encodeSaveCode(SAVE_PREFIX, { v: season.v, seed: season.seed, diff: season.diff, results: season.results.map((r) => ({ strokes: r.strokes })) });
/** { ok: true, season } or { ok: false, error }. Never throws. */
export function seasonFromCode(text) {
  const d = decodeSaveCode(SAVE_PREFIX, text);
  if (!d.ok) return d;
  const s = cleanSeason(d.raw);
  return s ? { ok: true, season: s } : { ok: false, error: 'This season code is not valid.' };
}
export const COURSE_COUNT = COURSES.length;
