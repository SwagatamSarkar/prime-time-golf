// The player's profile: records, personal bests, daily streak, and what they have unlocked. Pure (no DOM): `load` and `save`
// take a storage-like object so tests can pass a fake. Everything unlocked is derived from the profile, so it cannot drift.
export const PROFILE_KEY = 'golf-profile-v1';

const blankBook = () => ({ drive: 0, aces: 0, wins: 0, seasons: 0, holes: {}, ch: {} });
export const blank = () => ({
  v: 1, drive: 0, aces: 0, rounds: 0, under: 0, wins: 0, seasons: 0,
  holes: {},            // "course:index" -> fewest strokes on that hole
  ch: {},               // "challenge:course" -> { best, plays }
  streak: { last: '', count: 0, best: 0 },
  unlocked: [],         // ids already announced
  outfit: 'club', tracer: 'red',
  // The women's tour's own records. The men's are the fields above, as they have always been; rounds, the daily streak and unlocks are shared.
  women: blankBook(),
});

const num = (v, max = 1e6) => Math.max(0, Math.min(max, Math.floor(+v || 0)));
/** A tour's records: { drive, aces, wins, seasons, holes, ch }, part of the profile (changing it changes the profile). */
export const tourBook = (p, tour) => (tour === 'women' ? p.women : p);

function cleanBook(raw) {
  const o = blankBook(); if (!raw || typeof raw !== 'object') return o;
  Object.assign(o, { drive: num(raw.drive, 1000), aces: num(raw.aces), wins: num(raw.wins), seasons: num(raw.seasons) });
  for (const [k, v] of Object.entries(raw.holes || {})) if (/^[a-z]+:\d{1,2}$/.test(k) && v >= 1 && v <= 30) o.holes[k] = Math.floor(v);
  for (const [k, v] of Object.entries(raw.ch || {})) if (/^[a-z]+:[a-z]+$/.test(k) && v && Number.isFinite(+v.best)) o.ch[k] = { best: +v.best, plays: num(v.plays) };
  return o;
}
/** Accepts anything read from storage and returns a clean profile. */
export function clean(raw) {
  const b = blank(); if (!raw || typeof raw !== 'object') return b;
  const o = { ...b, ...cleanBook(raw), rounds: num(raw.rounds), under: num(raw.under), women: cleanBook(raw.women) };
  const s = raw.streak || {};
  o.streak = { last: /^\d{4}-\d{2}-\d{2}$/.test(s.last) ? s.last : '', count: num(s.count, 9999), best: num(s.best, 9999) };
  o.unlocked = Array.isArray(raw.unlocked) ? raw.unlocked.filter((x) => typeof x === 'string').slice(0, 100) : [];
  o.outfit = OUTFITS.some((x) => x.id === raw.outfit) ? raw.outfit : 'club';
  o.tracer = TRACERS.some((x) => x.id === raw.tracer) ? raw.tracer : 'red';
  return o;
}
export function load(storage) { try { return clean(JSON.parse(storage.getItem(PROFILE_KEY) || 'null')); } catch { return blank(); } }
export function save(storage, p) { try { storage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch { /* storage may be off */ } }

// ---------------------------------------------------------------- unlockables
const has = (p, id) => p.unlocked.includes(id);
// Unlocks are shared: what either tour has done counts.
const books = (p) => [p, p.women || {}];
const total = (p, k) => books(p).reduce((n, b) => n + (b[k] || 0), 0);
const longest = (p) => Math.max(...books(p).map((b) => b.drive || 0));
export const OUTFITS = [
  { id: 'club', label: 'Club red', shirt: 0xc8102e, pants: 0x1f2a3a, trim: 0xffffff, need: 'Always available', test: () => true },
  { id: 'navy', label: 'Navy', shirt: 0x1d3a7a, pants: 0xe8e8e8, trim: 0xf6d84e, need: 'Finish 2 rounds', test: (p) => p.rounds >= 2 },
  { id: 'white', label: 'Tour white', shirt: 0xf2f2f2, pants: 0x2c3a2c, trim: 0xc8102e, need: 'Finish a round under par', test: (p) => p.under >= 1 },
  { id: 'sunset', label: 'Sunset', shirt: 0xe9822b, pants: 0x2a2a35, trim: 0xffffff, need: 'Play the daily round 3 days in a row', test: (p) => p.streak.best >= 3 },
  { id: 'green', label: 'Champion green', shirt: 0x1f6b3a, pants: 0xf0ead0, trim: 0xf6d84e, need: 'Win a Majors tournament', test: (p) => total(p, 'wins') >= 1 },
  { id: 'midnight', label: 'Midnight', shirt: 0x14141c, pants: 0x14141c, trim: 0xf6d84e, need: 'Make a hole in one', test: (p) => total(p, 'aces') >= 1 },
];
export const TRACERS = [
  { id: 'red', label: 'Red', color: 0xff5a3c, need: 'Always available', test: () => true },
  { id: 'yellow', label: 'Yellow', color: 0xffe14a, need: 'Drive 200 m', test: (p) => longest(p) >= 200 },
  { id: 'cyan', label: 'Cyan', color: 0x4ad8ff, need: 'Finish 5 rounds', test: (p) => p.rounds >= 5 },
  { id: 'white', label: 'White', color: 0xffffff, need: 'Score 12 or more in a putting contest', test: (p) => books(p).some((b) => Object.entries(b.ch || {}).some(([k, v]) => k.startsWith('putt:') && v.best >= 12)) },
  { id: 'gold', label: 'Gold', color: 0xf6c437, need: 'Finish a Majors season', test: (p) => total(p, 'seasons') >= 1 },
];
export const COURSE_UNLOCKS = { magnolia: { need: 'Finish 2 rounds or tournaments', test: (p) => p.rounds >= 2 } };

export const all = () => [
  ...OUTFITS.map((x) => ({ id: 'outfit:' + x.id, kind: 'Outfit', label: x.label, need: x.need, test: x.test })),
  ...TRACERS.map((x) => ({ id: 'tracer:' + x.id, kind: 'Tracer', label: x.label, need: x.need, test: x.test })),
  ...Object.entries(COURSE_UNLOCKS).map(([id, x]) => ({ id: 'course:' + id, kind: 'Course', label: id, need: x.need, test: x.test })),
];
export const isEarned = (p, id) => { const u = all().find((x) => x.id === id); return !!u && (u.test(p) || has(p, id)); };
export const courseOpen = (p, courseId) => !COURSE_UNLOCKS[courseId] || isEarned(p, 'course:' + courseId);
/** Marks everything now earned as announced; returns the ones that are new, as labelled entries. Also drops a selection that is not earned. */
export function claim(p) {
  const fresh = [];
  for (const u of all()) if (u.test(p) && !has(p, u.id)) { p.unlocked.push(u.id); fresh.push(u); }
  if (!isEarned(p, 'outfit:' + p.outfit)) p.outfit = 'club';
  if (!isEarned(p, 'tracer:' + p.tracer)) p.tracer = 'red';
  return fresh;
}

// ---------------------------------------------------------------- recording results
/** Fewest strokes per hole. Returns the holes that improved: [{ index, strokes, was }] (was is 0 the first time). */
export function noteHoles(p, courseId, strokes) {
  const out = [];
  strokes.forEach((n, i) => { if (!(n >= 1)) return; const k = `${courseId}:${i}`, was = p.holes[k] || 0; if (!was || n < was) { p.holes[k] = n; out.push({ index: i, strokes: n, was }); } });
  return out;
}
export const holeBest = (p, courseId, i) => p.holes[`${courseId}:${i}`] || 0;
/** A finished round: counts it, and counts it as under par if it was. Seasons count each tournament as a round. */
export function noteRound(p, toPar) { p.rounds++; if (toPar < 0) p.under++; }

const pad = (n) => String(n).padStart(2, '0');
/** The calendar day before a YYYY-MM-DD date. */
export function dayBefore(date) { const [y, m, d] = date.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d - 1)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; }
/** Finishing the daily round on `date`: extends the streak if yesterday was the last day played, starts over otherwise, ignores a repeat. */
export function noteDaily(p, date) {
  const s = p.streak;
  if (s.last === date) return s;
  s.count = s.last === dayBefore(date) ? s.count + 1 : 1; s.last = date; s.best = Math.max(s.best, s.count);
  return s;
}
/** The streak as it stands on `today`: a streak that skipped a whole day shows as 0 (it ends when the next daily is played). */
export const liveStreak = (p, today) => (p.streak.last === today || p.streak.last === dayBefore(today) ? p.streak.count : 0);

/** A challenge result: keeps the best for this course. Returns true for a new best. `higher` says whether bigger is better. */
export function noteChallenge(p, id, courseId, score, higher) {
  const k = `${id}:${courseId}`, cur = p.ch[k];
  const isBest = !cur || (higher ? score > cur.best : score < cur.best);
  p.ch[k] = { best: isBest ? score : cur.best, plays: (cur ? cur.plays : 0) + 1 };
  return isBest;
}

// ---------------------------------------------------------------- the result to share
/** One square per hole: green birdie or better, white par, orange bogey, red worse. */
export const resultGrid = (diffs) => diffs.map((d) => (d <= -1 ? '🟩' : d === 0 ? '⬜' : d === 1 ? '🟧' : '🟥')).join('');
export function shareText({ title, course, toPar, strokes, diffs, streak = 0, url }) {
  const t = toPar === 0 ? 'E' : toPar > 0 ? `+${toPar}` : `${toPar}`;
  return [`Prime Time Golf · ${title}`, `${course}: ${t} (${strokes} strokes)`, resultGrid(diffs), streak > 1 ? `🔥 ${streak} day streak` : '', url].filter(Boolean).join('\n');
}
