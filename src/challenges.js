// Three short challenges played on a course's holes: closest to the pin, longest drive, putting contest. Pure: this file picks
// where each attempt starts and scores the result; main.js runs the shots. Same seed and course give the same attempts.
import { atS } from './geom.js';
import { dist } from './units.js';

export const CHALLENGES = {
  pin: { id: 'pin', name: 'Closest to the pin', blurb: 'Five approach shots from 60 m to 150 m, one swing each. The lowest total distance wins.', attempts: 5, higher: false, unit: 'm' },
  drive: { id: 'drive', name: 'Longest drive', blurb: 'Three drives, one swing each. Your longest counts; water and out of bounds count for nothing.', attempts: 3, higher: true, unit: 'm' },
  putt: { id: 'putt', name: 'Putting contest', blurb: 'Five putts from 2 m to 12 m. A holed putt is 3 points, a tap-in leave (within 1 m) is 1.', attempts: 5, higher: true, unit: 'pts' },
};
export const ORDER = ['pin', 'drive', 'putt'];
export const PIN_DISTANCES = [60, 90, 120, 150, 100], PUTT_DISTANCES = [2, 4, 6, 9, 12];
export const PIN_MISS = 40;   // a ball in the water or out of bounds counts as this far from the pin
export const TAP_IN = 1;      // metres

const unit = (seed, k) => (Math.imul(seed ^ (k * 2654435761), 2246822519) >>> 0) / 4294967296;
const OK_LIE = new Set(['fairway', 'rough', 'tee', 'fringe', 'deep']);

/** The attempts: [{ hole, lie: [x, z], dist }]. `dist` is the shot's length (pin and putt) or 0 (drive). */
export function plan(id, course, seed) {
  const n = CHALLENGES[id].attempts, holes = course.holes.length, out = [];
  if (id === 'drive') {
    const order = course.holes.map((h, i) => [h.length, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    for (let k = 0; k < n; k++) { const i = order[k % holes], h = course.hole(i); out.push({ hole: i, lie: [h.tee[0], h.tee[1]], dist: 0 }); }
    return out;
  }
  for (let k = 0; k < n; k++) {
    const i = k % holes, h = course.hole(i);
    if (id === 'pin') {
      const want = Math.min(PIN_DISTANCES[k], h.length * 0.8);
      let lie = null;
      for (let back = 0; back < 40 && !lie; back += 4) {
        const p = atS(h.path, Math.max(0, h.path.total - want - back)), side = (unit(seed, k) - 0.5) * 12;
        const x = p.x - p.tz * side, z = p.z + p.tx * side;
        if (OK_LIE.has(h.surfaceAt(x, z))) lie = [x, z];
      }
      lie = lie || [h.tee[0], h.tee[1]];
      out.push({ hole: i, lie, dist: Math.round(Math.hypot(lie[0] - h.pin[0], lie[1] - h.pin[1])) });
    } else {
      let d = PUTT_DISTANCES[k], lie = null;
      for (; d >= 1.5 && !lie; d -= 1) for (let j = 0; j < 16 && !lie; j++) {
        const a = (unit(seed, k + 7) + j / 16) * Math.PI * 2, x = h.pin[0] + Math.sin(a) * d, z = h.pin[1] + Math.cos(a) * d;
        if (h.surfaceAt(x, z) === 'green') lie = [x, z];
      }
      lie = lie || [h.pin[0] + 1.5, h.pin[1]];
      out.push({ hole: i, lie, dist: Math.round(Math.hypot(lie[0] - h.pin[0], lie[1] - h.pin[1])) });
    }
  }
  return out;
}

/** The score for one attempt. `r`: { holed, penalty (water or out of bounds), toPin (m, at rest), carried (m from the lie, at rest) }. */
export function scoreAttempt(id, r) {
  if (id === 'pin') return r.holed ? 0 : r.penalty ? PIN_MISS : Math.min(PIN_MISS, Math.round(r.toPin * 10) / 10);
  if (id === 'drive') return r.penalty || r.holed ? 0 : Math.round(r.carried);
  return r.holed ? 3 : !r.penalty && r.toPin <= TAP_IN ? 1 : 0;
}
/** The challenge's score from its attempts: pin is the sum, drive the longest, putt the sum. */
export function total(id, scores) {
  if (id === 'drive') return scores.reduce((m, v) => Math.max(m, v), 0);
  const s = scores.reduce((a, v) => a + v, 0); return id === 'pin' ? Math.round(s * 10) / 10 : s;
}
export const isBetter = (id, a, b) => (CHALLENGES[id].higher ? a > b : a < b);
export const format = (id, v) => (id === 'putt' ? `${v} pts` : dist(v));
export const maxScore = (id) => (id === 'putt' ? CHALLENGES.putt.attempts * 3 : null);
