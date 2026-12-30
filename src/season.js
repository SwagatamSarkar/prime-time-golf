// The Majors season: four tournaments on each tour (men's and women's), against that tour's other seven golfers. You play your
// own six holes; the rivals' rounds are settled here from their skill and ratings (seeded, so a season always plays out the same
// way). A leaderboard ranks the eight of you, finishing places pay points, and the points add up across the season. Pure data and
// functions, no DOM: main.js keeps the saved state (one season per tour) and asks this file what comes next. Saved as plain JSON,
// or as a code (engine savecode).
import { forkRng } from '@prime-time/engine/core/rng.js';
import { encodeSaveCode, decodeSaveCode } from '@prime-time/engine/modes/savecode.js';
import { COURSES, courseById } from './courses.js';
import { windFor, diffById } from './sim.js';
import { GOLFERS, tourGolfers, defaultGolfer } from './field.js';

export const SEASON_VERSION = 3; // 3: golfer ratings shape the rivals' rounds and a season belongs to one golfer (an older save is dropped)
export const SAVE_PREFIX = 'golfseason';
/** Which rules the rivals play by. A season keeps the ones it started with, so a saved leaderboard never changes under you. 1 is every season saved before 0.29.1. */
export const FIELD_REV = 2;
/**
 * Strokes a round (six holes) the women's rivals are better by, from rev 2: the scripted player scores 0.7 better on the women's
 * tour than on the men's with the same golfer styles (tools/golferbalance.mjs, 240 rounds a golfer), from the forward tees.
 */
export const WOMEN_FIELD_EDGE = 0.7;
/** Each tour's four tournament titles, in order. Each is played on a course drawn from all of them (see `tournaments`). */
export const MAJORS = {
  men: ['The Open', 'The Classic', 'The Invitational', 'The Championship'],
  women: ["The Women's Open", 'The Rose Classic', 'The Founders Invitational', 'The Crown Championship'],
};
export const TOURNAMENT_COUNT = MAJORS.men.length;
const knownGolfer = (id) => GOLFERS.find((g) => g.id === id);
/** The golfer a season belongs to (the men's default if it names none). */
export const seasonGolfer = (season) => knownGolfer(season && season.golfer) || defaultGolfer('men');
/** The season's four tournaments: { id, name, course }. The courses are four different ones out of all ten, drawn from the season's seed, so a season always plays the same. */
export function tournaments(season) {
  const ids = COURSES.map((c) => c.id), rnd = forkRng((season && season.seed) >>> 0, 'season-courses');
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return MAJORS[seasonGolfer(season).tour].map((name, i) => ({ id: `major${i + 1}`, name, course: ids[i] }));
}
/** Points for each finishing place, first to eighth. Players tied on a place share the points of the places they cover. */
export const POINTS = [100, 70, 55, 45, 35, 25, 15, 10];
/** skill runs 0 to 1: the share of the way from a weekend player to a pro. One per rival, in the order field.js lists a tour after its default. */
const SKILLS = [0.92, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3];
/**
 * The seven rivals of a golfer: the rest of their tour, each { id, name, skill, ratings }. Every golfer keeps their place's skill;
 * when you play one of the seven, the tour's default golfer takes that skill, so the field is as strong whoever you pick.
 */
export function rivalsFor(id) {
  const me = knownGolfer(id) || defaultGolfer('men'), [first, ...rest] = tourGolfers(me.tour);
  return rest.map((g, i) => { const who = g === me ? first : g; return { id: who.id, name: who.name, tour: who.tour, skill: SKILLS[i], ratings: who.ratings }; });
}
/** The men's default golfer's rivals. */
export const RIVALS = rivalsFor('ashby');
export const YOU = 'you';

/** A new season: `seed` fixes the wind and the rivals' rounds, `diff` is 'easy' | 'standard' | 'pro', `golfer` is who you play. */
export function newSeason({ seed, diff = 'standard', golfer = 'ashby', field = FIELD_REV }) {
  return { v: SEASON_VERSION, seed: seed >>> 0, diff: diffById(diff).id, golfer: seasonGolfer({ golfer }).id, field: field === 1 ? 1 : FIELD_REV, results: [] };
}

/** The seed of the player's round in tournament `i` (the same wind and conditions the rivals faced). */
export const tournamentSeed = (season, i) => (Math.imul(season.seed, 31) + Math.imul(i + 1, 7919) + 17) >>> 0;
export const nextIndex = (season) => season.results.length;
export const isDone = (season) => season.results.length >= TOURNAMENT_COUNT;

/** Strokes a rating step saves a rival on a hole. Small: skill still decides most of it. */
const EDGE = 0.03;
/**
 * What a rival's ratings save on a hole of this par, in strokes (negative costs). Power tells on long holes, accuracy on short ones;
 * every golfer's ratings add up to 0, so over a round nobody gains much: they are better on different holes.
 */
export function ratingEdge(ratings, par) {
  if (!ratings) return 0;
  const { power = 0, accuracy = 0, short = 0, putting = 0 } = ratings, long = par - 3; // 0, 1 or 2
  return EDGE * (power * long + accuracy * (1.5 - 0.5 * long) + short + putting);
}
/** A rival's strokes on each hole of a course: skill sets the average, the wind, the par and their ratings add to it, a seeded draw adds the luck. */
export function rivalRound(rival, course, seed, tIndex, diff = 'standard', field = FIELD_REV) {
  const women = field > 1 && rival.tour === 'women' ? WOMEN_FIELD_EDGE / 6 : 0;
  const k = { easy: 0.12, standard: 0, pro: -0.1 }[diffById(diff).id];
  return course.holes.map((h, i) => {
    const rnd = forkRng(seed, `rival:${rival.id}:${tIndex}:${i}`), w = windFor(seed, i, course.theme.wind), wind = Math.hypot(w.x, w.z);
    const steady = 1 - 0.1 * ((rival.ratings && rival.ratings.accuracy) || 0); // a straighter hitter loses less to the wind
    const mean = 0.74 - 0.85 * rival.skill + k + 0.035 * wind * steady + (h.par === 3 ? 0.05 : h.par === 5 ? -0.18 : 0) - ratingEdge(rival.ratings, h.par) - women;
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
  for (const r of rivalsFor(season.golfer)) totals[r.id] = sum(rivalRound(r, course, seed, i, season.diff, season.field));
  const rows = rank(totals);
  return { ...season, results: [...season.results, { strokes: [...strokes], totals, place: rows.find((r) => r.id === YOU).place, points: rows.find((r) => r.id === YOU).points }] };
}

const fieldIndex = (id) => GOLFERS.findIndex((g) => g.id === id);
/** Rank a { id: total strokes } table: lowest first, equal totals share a place and the average of the points they cover. */
function rank(totals) {
  const ids = Object.keys(totals).sort((a, b) => totals[a] - totals[b] || (a === YOU ? 1 : b === YOU ? -1 : fieldIndex(a) - fieldIndex(b)));
  const rows = [];
  for (let i = 0; i < ids.length;) {
    let j = i; while (j + 1 < ids.length && totals[ids[j + 1]] === totals[ids[i]]) j++;
    const pts = Math.round(sum(POINTS.slice(i, j + 1)) / (j - i + 1));
    for (let k = i; k <= j; k++) rows.push({ id: ids[k], total: totals[ids[k]], place: i + 1, tied: j > i, points: pts });
    i = j + 1;
  }
  return rows;
}

const nameOf = (id) => (id === YOU ? 'You' : (knownGolfer(id) || { name: id }).name);
/** The leaderboard of finished tournament `i`: [{ id, name, total, toPar, place, tied, points, you }], best first. */
export function leaderboard(season, i) {
  const r = season.results[i]; if (!r) return [];
  const p = par(courseById(tournaments(season)[i].course));
  return rank(r.totals).map((row) => ({ ...row, name: nameOf(row.id), toPar: row.total - p, you: row.id === YOU }));
}

/** Season standings: points added up over the finished tournaments, best first (ties by wins, then by name). */
export function standings(season) {
  const pts = Object.fromEntries([YOU, ...rivalsFor(season.golfer).map((r) => r.id)].map((id) => [id, { id, name: nameOf(id), points: 0, wins: 0, played: 0, you: id === YOU }]));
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
  if (!raw || typeof raw !== 'object' || raw.v !== SEASON_VERSION || !Number.isFinite(raw.seed) || !knownGolfer(raw.golfer) || !Array.isArray(raw.results) || raw.results.length > TOURNAMENT_COUNT) return null;
  let s = newSeason({ seed: raw.seed, diff: raw.diff, golfer: raw.golfer, field: raw.field === undefined ? 1 : raw.field });
  for (const res of raw.results) { const next = finishTournament(s, res && res.strokes); if (next === s) return null; s = next; } // replay it: the rivals' rounds come from the seed, so only your strokes are trusted
  return s;
}
export const seasonCode = (season) => encodeSaveCode(SAVE_PREFIX, { v: season.v, seed: season.seed, diff: season.diff, golfer: season.golfer, field: season.field, results: season.results.map((r) => ({ strokes: r.strokes })) });
/** { ok: true, season } or { ok: false, error }. Never throws. */
export function seasonFromCode(text) {
  const d = decodeSaveCode(SAVE_PREFIX, text);
  if (!d.ok) return d;
  const s = cleanSeason(d.raw);
  return s ? { ok: true, season: s } : { ok: false, error: 'This season code is not valid.' };
}
export const COURSE_COUNT = COURSES.length;
