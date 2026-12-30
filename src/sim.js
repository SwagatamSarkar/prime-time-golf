// Prime Time Golf: the pure game logic. No three.js, no DOM. A ball flies, bounces and rolls over real terrain (a height
// function with slopes), strikes trees, and drops in the cup; a round is a list of holes and a scorecard.
// Every random draw goes through a seeded source, so one seed and one list of shots always play out the same way.
import { forkRng } from '@prime-time/engine/core/rng.js';
import { TREE_KINDS } from './themes.js';

export const STEP = 1 / 60;        // fixed step; the ball is advanced in SUB smaller steps so fast shots do not tunnel
const SUB = 2;
export const G = 9.8;
export const DRAG = 0.0016;        // quadratic air drag, per metre
export const CUP_R = 0.16;         // generous, it is an arcade game
export const CUP_SPEED = 2.6;      // a ball faster than this lips out
export const REST_SPEED = 0.07;
export const MAX_ROLL_S = 40;      // a ball that is still creeping after this long is called at rest
const D2R = Math.PI / 180;

/** vmax is the launch speed at full power in m/s, loft in degrees, spread is the shot dispersion in degrees (1 sigma-ish),
 * curve is how fast a fully mistimed swing turns the ball's heading in flight (rad/s; see the timed tap). `short` is the button label. */
export const CLUBS = [
  { id: 'driver', label: 'Driver', short: 'Dr', vmax: 67, loft: 12, spread: 2.4, curve: 0.075 },
  { id: 'wood', label: 'Fairway wood', short: '3W', vmax: 58, loft: 15, spread: 2.1, curve: 0.07 },
  { id: 'iron5', label: '5 iron', short: '5i', vmax: 47, loft: 23, spread: 1.8, curve: 0.06 },
  { id: 'iron', label: '7 iron', short: '7i', vmax: 38, loft: 30, spread: 1.6, curve: 0.055 },
  { id: 'iron9', label: '9 iron', short: '9i', vmax: 31, loft: 40, spread: 1.3, curve: 0.05 },
  { id: 'wedge', label: 'Wedge', short: 'Wd', vmax: 27, loft: 52, spread: 1.0, curve: 0.035 },
  { id: 'sand', label: 'Sand wedge', short: 'SW', vmax: 22, loft: 58, spread: 1.0, curve: 0.03 },
  { id: 'putter', label: 'Putter', short: 'Pt', vmax: 11, loft: 0, spread: 0, curve: 0 },
];
export const clubById = (id) => CLUBS.find((c) => c.id === id) || CLUBS[0];

/** How each surface treats the ball: bounce (share of normal speed kept), grip (share of ground speed kept on a bounce),
 * roll (deceleration in m/s^2 while rolling), power (share of club power that gets through from this lie), spread (lie scatter). */
export const SURFACES = {
  tee:     { bounce: 0.38, grip: 0.68, roll: 3.4,  power: 1.00, spread: 1 },
  fairway: { bounce: 0.38, grip: 0.68, roll: 3.4,  power: 1.00, spread: 1 },
  fringe:  { bounce: 0.34, grip: 0.60, roll: 2.3,  power: 0.98, spread: 1 },
  rough:   { bounce: 0.22, grip: 0.50, roll: 6.0,  power: 0.82, spread: 1.6 },
  deep:    { bounce: 0.14, grip: 0.38, roll: 9.5,  power: 0.66, spread: 2.1 },
  sand:    { bounce: 0.05, grip: 0.20, roll: 14,   power: 0.55, spread: 2.2 },
  green:   { bounce: 0.38, grip: 0.62, roll: 1.15, power: 1.00, spread: 1 },
};

/** Difficulty settings. windK scales the wind, gust is how much it swells and swings in flight (0 = steady), greenK scales how
 * much the greens slow the ball (below 1 = faster greens), sweet is the share of the tap bar that counts as perfect. Standard is the original game. */
export const DIFFS = {
  easy:     { id: 'easy', label: 'Easy', windK: 0.6, gust: 0, greenK: 1, sweet: 0.2 },
  standard: { id: 'standard', label: 'Standard', windK: 1, gust: 0, greenK: 1, sweet: 0.14 },
  pro:      { id: 'pro', label: 'Pro', windK: 1.15, gust: 0.5, greenK: 0.72, sweet: 0.09 },
};
export const diffById = (id) => DIFFS[id] || DIFFS.standard;

/** The wind at flight time `t` seconds: the hole's wind, swollen and swung by gusts (none unless the rules have them). Pure, from the seed. */
export function gustAt(base, t, rules, seed = 0) {
  const g = rules && rules.gust;
  if (!g) return base;
  const p1 = (seed * 0.618) % 6.28, p2 = (seed * 1.37) % 6.28, p3 = (seed * 2.11) % 6.28;
  const k = 1 + g * (0.6 * Math.sin(t * 1.7 + p1) + 0.4 * Math.sin(t * 0.9 + p2)), a = g * 0.35 * Math.sin(t * 1.3 + p3), c = Math.cos(a), sn = Math.sin(a);
  return { x: (base.x * c + base.z * sn) * k, z: (base.z * c - base.x * sn) * k };
}

const d2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export const heightAt = (hole, x, z) => (hole.height ? hole.height(x, z) : 0);
export const surfaceAt = (hole, x, z) => (hole.surfaceAt ? hole.surfaceAt(x, z) : 'fairway');
/** Rise per metre along x and z. */
export function slopeAt(hole, x, z, e = 0.4) {
  if (!hole.height) return [0, 0];
  return [(hole.height(x + e, z) - hole.height(x - e, z)) / (2 * e), (hole.height(x, z + e) - hole.height(x, z - e)) / (2 * e)];
}

/** The wind for a hole: { x, z } in m/s, seeded from the round seed and the hole number. */
export function windFor(seed, holeIndex, maxSpeed = 5.5) {
  const r = forkRng(seed, 'wind' + holeIndex);
  const speed = r() * maxSpeed, dir = r() * Math.PI * 2;
  return { x: Math.round(Math.sin(dir) * speed * 10) / 10, z: Math.round(Math.cos(dir) * speed * 10) / 10 };
}

export const newBall = (hole, pos = hole.tee) => ({ x: pos[0], y: heightAt(hole, pos[0], pos[1]), z: pos[1], vx: 0, vy: 0, vz: 0, state: 'rest', surface: surfaceAt(hole, pos[0], pos[1]), t: 0, bounces: 0, treeHits: 0, curve: 0 });

// ---------------------------------------------------------------- the timed tap
export const TAP_S = 1.1;     // seconds for the marker to sweep from the early end to the late end
export const SWEET = 0.14;    // the middle of the bar, as a share of its half-width, that counts as perfect
/** Timing from the marker position: pos runs -1 (early end) to 1 (late end). Inside the sweet spot is 0; beyond it grows to +-1. */
export function tapTiming(pos, sweet = SWEET) {
  const a = Math.abs(Math.max(-1, Math.min(1, pos)));
  return a <= sweet ? 0 : Math.sign(pos) * (a - sweet) / (1 - sweet);
}

/** The direction (radians) from a point to the pin; 0 is straight up the course (+z), positive turns toward +x. */
export const aimToPin = (hole, x, z) => Math.atan2(hole.pin[0] - x, hole.pin[1] - z);

/**
 * Hit the ball. shot = { club, power 0..1, aim radians }; rnd is a seeded 0..1 source for the dispersion.
 * A putter rolls; the other clubs launch at their loft (from level ground; a slope under the ball changes where it comes down).
 */
export function strike(ball, hole, shot, rnd) {
  const club = clubById(shot.club);
  const lie = SURFACES[ball.surface] || SURFACES.rough;
  const power = Math.max(0.03, Math.min(1, shot.power));
  const putt = club.id === 'putter';
  // the sand wedge is made for bunkers: it gets most of its power through, and scatters less
  const bunker = club.id === 'sand' && ball.surface === 'sand', lp = bunker ? Math.max(lie.power, 0.9) : lie.power, ls = bunker ? Math.min(lie.spread, 1.1) : lie.spread;
  // the golfer's ratings and tour (ratings.js), carried on the ball so the preview and the caddie see them too
  const m = putt ? null : ball.mods, control = !m ? 1 : club.id === 'wedge' || club.id === 'sand' ? m.short : m.spread;
  const bell = (rnd() + rnd() + rnd() - 1.5) / 0.5; // about -3..3, centred on 0
  const aim = shot.aim + (bell * club.spread * control * (putt ? 1 : ls) * D2R) / 2.2;
  const v = club.vmax * power * (putt ? 1 : lp) * (m ? m.speed : 1);
  const loft = club.loft * D2R, h = Math.cos(loft) * v;
  ball.vx = Math.sin(aim) * h; ball.vz = Math.cos(aim) * h; ball.vy = Math.sin(loft) * v;
  ball.y = heightAt(hole, ball.x, ball.z);
  ball.state = putt ? 'roll' : 'flight';
  if (!putt) ball.y += 0.02; else ball.vy = 0;
  // the timed tap: shot.timing runs from -1 (very early: a hook, curving left) to +1 (very late: a slice, curving right); 0 or none is straight
  ball.curve = putt ? 0 : Math.max(-1, Math.min(1, shot.timing || 0)) * club.curve * control;
  ball.t = 0; ball.bounces = 0;
  return ball;
}

/** Advance the ball one fixed step on a hole in the given wind. ball.state ends up 'flight', 'roll', 'rest', 'holed', 'water' or 'oob'. */
export function stepBall(ball, hole, wind = { x: 0, z: 0 }, rules = null) {
  if (ball.state !== 'flight' && ball.state !== 'roll') return ball;
  const dt = STEP / SUB;
  for (let i = 0; i < SUB; i++) {
    if (ball.state === 'flight') flightStep(ball, hole, wind, dt);
    else if (ball.state === 'roll') rollStep(ball, hole, dt, rules);
    if (ball.state !== 'flight' && ball.state !== 'roll') break;
  }
  ball.t += STEP;
  return ball;
}

function hitTrees(b, hole) {
  if (!hole.treesNear) return;
  for (const t of hole.treesNear(b.x, b.z)) {
    const k = TREE_KINDS[t.kind];
    if (!k.solid) continue;
    const rel = b.y - t.y;
    if (rel > t.h || rel < -0.5) continue;
    const hh = rel / t.h;
    const rr = hh < k.base ? Math.max(0.25, k.trunk * t.s) : k.cone ? t.r * (1 - ((hh - k.base) / (1 - k.base)) * 0.85) : t.r * 0.9;
    const dx = b.x - t.x, dz = b.z - t.z, dd = Math.hypot(dx, dz);
    if (dd >= rr) continue;
    const nx = dd > 1e-6 ? dx / dd : 1, nz = dd > 1e-6 ? dz / dd : 0, vn = b.vx * nx + b.vz * nz;
    if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vz -= 1.6 * vn * nz; }
    b.vx *= 0.32; b.vz *= 0.32; b.vy = b.vy > 0 ? b.vy * 0.2 : b.vy * 0.4;
    b.x = t.x + nx * rr * 1.03; b.z = t.z + nz * rr * 1.03;
    b.treeHits++;
    return;
  }
}

function flightStep(b, hole, wind, dt) {
  const rx = b.vx - wind.x, rz = b.vz - wind.z, sp = Math.hypot(rx, b.vy, rz);
  b.vx -= DRAG * sp * rx * dt; b.vz -= DRAG * sp * rz * dt; b.vy -= (G + DRAG * sp * b.vy) * dt;
  if (b.curve) { const a = b.curve * dt, c = Math.cos(a), sn = Math.sin(a), vx = b.vx; b.vx = vx * c + b.vz * sn; b.vz = b.vz * c - vx * sn; } // turn the heading, keep the speed
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
  const gy = heightAt(hole, b.x, b.z);
  if (b.y - gy < 14) hitTrees(b, hole);
  if (b.y > gy) return;
  b.y = gy;
  const s = surfaceAt(hole, b.x, b.z);
  b.surface = s;
  if (s === 'water' || s === 'oob') { b.state = s; b.vx = b.vy = b.vz = 0; return; }
  const m = SURFACES[s];
  b.bounces++; b.curve = 0; // the sideways turn only acts in the air
  // reflect about the ground's normal: a ball hitting a slope kicks off it, a ball landing on the up-slope checks
  const [gx, gz] = slopeAt(hole, b.x, b.z), nl = Math.hypot(gx, 1, gz), nx = -gx / nl, ny = 1 / nl, nz = -gz / nl;
  const vn = b.vx * nx + b.vy * ny + b.vz * nz;
  if (vn >= 0) return;
  if (-vn < 1.6 || b.bounces > 9) { b.vx = (b.vx - vn * nx) * m.grip; b.vz = (b.vz - vn * nz) * m.grip; b.vy = 0; b.state = 'roll'; return; }
  const tx = b.vx - vn * nx, ty = b.vy - vn * ny, tz = b.vz - vn * nz;
  b.vx = tx * m.grip - m.bounce * vn * nx; b.vy = ty * m.grip - m.bounce * vn * ny; b.vz = tz * m.grip - m.bounce * vn * nz;
  if (b.vy < 0.3) b.vy = 0.3;
}

function rollStep(b, hole, dt, rules) {
  const s = surfaceAt(hole, b.x, b.z);
  b.surface = s;
  if (s === 'water' || s === 'oob') { b.state = s; b.vx = b.vz = 0; return; }
  const m0 = SURFACES[s], m = s === 'green' && rules ? { ...m0, roll: m0.roll * rules.greenK } : m0, [gx, gz] = slopeAt(hole, b.x, b.z);
  const ax = -G * gx, az = -G * gz;
  b.vx += ax * dt; b.vz += az * dt;
  const sp = Math.hypot(b.vx, b.vz);
  if (sp > 1e-9) { const k = Math.max(0, sp - m.roll * dt) / sp; b.vx *= k; b.vz *= k; }
  b.x += b.vx * dt; b.z += b.vz * dt;
  b.y = heightAt(hole, b.x, b.z);
  const v = Math.hypot(b.vx, b.vz), cup = b.mods ? b.mods.cup : 1;
  if (d2(b.x, b.z, hole.pin[0], hole.pin[1]) <= CUP_R * cup && v <= CUP_SPEED * cup) { b.state = 'holed'; b.x = hole.pin[0]; b.z = hole.pin[1]; b.y = heightAt(hole, b.x, b.z); b.vx = b.vz = 0; return; }
  if ((v < REST_SPEED && Math.hypot(ax, az) < m.roll * 0.85) || b.t > MAX_ROLL_S) { b.state = 'rest'; b.vx = b.vz = 0; }
}

// ---------------------------------------------------------------- looking ahead
/**
 * Fly a copy of the ball for one shot (no wind unless given, no dispersion) and report where it goes.
 * Returns { path: [[x, y, z], ...], carry: [x, z] | null, end: { x, z, y, surface, state }, dist, treeHits }.
 */
export function predictShot(hole, ball, shot, { wind = { x: 0, z: 0 }, maxSteps = 1500, every = 3, rules = null } = {}) {
  const b = { ...ball };
  strike(b, hole, shot, () => 0.5);
  const path = [[b.x, b.y, b.z]]; let carry = null, n = 0;
  while ((b.state === 'flight' || b.state === 'roll') && n++ < maxSteps) {
    stepBall(b, hole, wind, rules);
    if (carry === null && b.bounces > 0) carry = [b.x, b.z];
    if (n % every === 0) path.push([b.x, b.y, b.z]);
  }
  path.push([b.x, b.y, b.z]);
  return { path, carry, end: { x: b.x, z: b.z, y: b.y, surface: b.surface, state: b.state }, dist: d2(ball.x, ball.z, b.x, b.z), treeHits: b.treeHits };
}

/** How the ground slopes under the ball for a shot toward `aim`: along (positive = uphill) and across (positive = ball above feet toward +right), as rise per metre. */
export function lieInfo(hole, ball, aim) {
  const [gx, gz] = slopeAt(hole, ball.x, ball.z, 1.2), fx = Math.sin(aim), fz = Math.cos(aim);
  return { surface: ball.surface, along: gx * fx + gz * fz, across: gx * fz - gz * fx };
}

// ---------------------------------------------------------------- distance on flat ground
const FLAT = (surface) => ({ height: () => 0, surfaceAt: () => surface, pin: [9999, 9999], tee: [0, 0] });
const flatCache = new Map();
/** { carry, total } in metres for a club at a power (0..1) on flat, windless ground (from the green for the putter). Cached. */
export function flatShot(clubId, power, mods = null) {
  const speed = mods && clubId !== 'putter' ? mods.speed : 1;
  const key = `${clubId}|${Math.round(power * 200)}|${speed}`;
  if (flatCache.has(key)) return flatCache.get(key);
  const surface = clubId === 'putter' ? 'green' : 'fairway', hole = FLAT(surface);
  const b = newBall(hole, [0, 0]);
  if (mods) b.mods = mods;
  strike(b, hole, { club: clubId, power: Math.round(power * 200) / 200, aim: 0 }, () => 0.5);
  let carry = 0, n = 0;
  while ((b.state === 'flight' || b.state === 'roll') && n++ < 3000) { stepBall(b, hole); if (!b.bounces) carry = Math.hypot(b.x, b.z); }
  const out = { carry: clubId === 'putter' ? 0 : carry, total: Math.hypot(b.x, b.z) };
  flatCache.set(key, out);
  return out;
}
/** The power (0..1) whose total distance on flat ground is closest to `metres`; 1 if the club cannot reach it. */
export function powerForDistance(clubId, metres, mods = null) {
  let lo = 0.03, hi = 1;
  if (flatShot(clubId, hi, mods).total <= metres) return 1;
  for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (flatShot(clubId, mid, mods).total < metres) lo = mid; else hi = mid; }
  return Math.round(((lo + hi) / 2) * 200) / 200;
}

// ---------------------------------------------------------------- the round

export const MAX_OVER_PAR = 4; // pick up after par + 4 strokes (counted as par + 4)
export const SCORE_NAMES = { '-4': 'Condor', '-3': 'Albatross', '-2': 'Eagle', '-1': 'Birdie', '0': 'Par', '1': 'Bogey', '2': 'Double bogey', '3': 'Triple bogey' };
export function scoreName(strokes, par) {
  if (strokes === 1) return 'Hole in one!';
  const d = strokes - par;
  return SCORE_NAMES[String(d)] || (d > 0 ? `+${d}` : `${d}`);
}

/** A round on a course: { course, seed, hole, strokes[], ball, lie, wind, phase, rng, last }. phase is 'aim', 'flying', 'holed' or 'done'. */
export function newRound(course, seed = 1, diff = 'standard', mods = null) {
  const r = { mods, course, seed: seed >>> 0, diff: diffById(diff).id, rules: diffById(diff), hole: 0, strokes: course.holes.map(() => 0), phase: 'aim', rng: null, ball: null, lie: null, wind: null, last: null, penalties: course.holes.map(() => 0), log: [], treeSeen: 0 };
  startHole(r, 0);
  return r;
}

export function startHole(r, i) {
  const h = r.course.hole(i);
  r.hole = i; r.phase = 'aim';
  r.rng = forkRng(r.seed, 'shots' + i);
  const w = windFor(r.seed, i, r.course.theme.wind), k = (r.rules || DIFFS.standard).windK;
  r.wind = k === 1 ? w : { x: Math.round(w.x * k * 10) / 10, z: Math.round(w.z * k * 10) / 10 };
  r.ball = newBall(h);
  if (r.mods) r.ball.mods = r.mods;
  r.lie = [h.tee[0], h.tee[1]];
  r.last = null; r.treeSeen = 0;
  return r;
}

export const holeOf = (r) => r.course.hole(r.hole);
export const strokesOn = (r, i = r.hole) => r.strokes[i] + r.penalties[i];
export const distToPin = (r) => d2(r.ball.x, r.ball.z, holeOf(r).pin[0], holeOf(r).pin[1]);
/** Metres the pin is above (+) or below (-) the ball. */
export const pinRise = (r) => heightAt(holeOf(r), holeOf(r).pin[0], holeOf(r).pin[1]) - r.ball.y;
export const recommendClub = (r) => {
  const s = r.ball.surface;
  // a shorter or longer hitter reaches for the next club sooner or later: judge the distance in the standard golfer's metres
  const reach = r.mods ? flatShot('iron5', 1, r.mods).total / flatShot('iron5', 1).total : 1;
  const d = distToPin(r) / (s === 'green' || s === 'fringe' ? 1 : reach);
  if (s === 'green' || (s === 'fringe' && d < 28)) return 'putter';
  if (s === 'sand') return d > 110 ? 'iron' : 'sand';
  const off = s === 'tee' || s === 'fairway';
  return d > 190 ? (off ? 'driver' : 'wood') : d > 155 ? 'wood' : d > 125 ? 'iron5' : d > 95 ? 'iron' : d > 65 ? 'iron9' : 'wedge';
};

/** Take a shot. Only while aiming. Returns false if it was ignored. */
export function takeShot(r, shot) {
  if (r.phase !== 'aim') return false;
  const h = holeOf(r);
  r.lie = [r.ball.x, r.ball.z];
  r.strokes[r.hole]++;
  r.log.push([r.hole, shot.club, Math.round(shot.power * 1000), Math.round(shot.aim * 1000), ...(shot.timing ? [Math.round(shot.timing * 100)] : [])]);
  strike(r.ball, h, shot, r.rng);
  r.phase = 'flying';
  r.last = { club: shot.club, from: r.lie.slice() };
  return true;
}

/** One fixed step of the round. Returns an event name when something happened: 'rest', 'holed', 'water', 'oob', 'tree', or null. */
export function stepRound(r) {
  if (r.phase !== 'flying') return null;
  const b = r.ball, h = holeOf(r);
  stepBall(b, h, gustAt(r.wind, b.t, r.rules, r.seed + r.hole), r.rules);
  if (b.state === 'holed') { r.phase = 'holed'; return 'holed'; }
  if (b.state === 'water' || b.state === 'oob') {
    const ev = b.state;
    r.penalties[r.hole]++;
    // the ball goes back to where it was hit from, one stroke added
    Object.assign(b, newBall(h, r.lie));
    r.phase = pickedUp(r) ? 'holed' : 'aim';
    return ev;
  }
  if (b.state === 'rest') {
    r.phase = pickedUp(r) ? 'holed' : 'aim';
    return 'rest';
  }
  if (b.treeHits !== r.treeSeen) { r.treeSeen = b.treeHits; return 'tree'; }
  return null;
}

const pickedUp = (r) => strokesOn(r) >= holeOf(r).par + MAX_OVER_PAR;
/** The strokes a hole counts for on the card: what was taken, capped at the pick-up score. */
export const cardScore = (r, i) => Math.min(strokesOn(r, i), r.course.holes[i].par + MAX_OVER_PAR);

/** Move to the next hole, or finish the round. Only after a hole is holed. */
export function nextHole(r) {
  if (r.phase !== 'holed') return false;
  if (r.hole + 1 >= r.course.holes.length) { r.phase = 'done'; return true; }
  startHole(r, r.hole + 1);
  return true;
}

export function totals(r) {
  let strokes = 0, par = 0, played = 0;
  r.course.holes.forEach((h, i) => { if (r.strokes[i] > 0 && (i < r.hole || r.phase === 'holed' || r.phase === 'done')) { strokes += cardScore(r, i); par += h.par; played++; } });
  return { strokes, par, played, toPar: strokes - par };
}
export const toParText = (n) => (n === 0 ? 'E' : n > 0 ? `+${n}` : `${n}`);

// ---------------------------------------------------------------- the caddie
const PENALTY = { water: 400, oob: 400, sand: 24, deep: 16, rough: 7, tee: 0, fairway: 0, fringe: 0, green: 0 };
function powerToTravel(hole, ball, club, aim, travel, rules = null) {
  let lo = 0.04, hi = 1;
  const reach = (p) => predictShot(hole, ball, { club, power: p, aim }, { maxSteps: 1200, every: 99, rules }).dist;
  if (reach(hi) <= travel) return 1;
  for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (reach(mid) < travel) lo = mid; else hi = mid; }
  return Math.round(((lo + hi) / 2) * 200) / 200;
}
/** How far there is still to go for a ball at (x, z): along the hole's line to the green, or straight to the pin once close. */
function remaining(h, x, z) {
  const pts = h.path.pts; let bi = 0, bd = Infinity;
  for (let i = 0; i < pts.length; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - z) ** 2; if (d < bd) { bd = d; bi = i; } }
  return h.path.total - h.path.s[bi] + Math.sqrt(bd);
}
/**
 * Suggests a shot from the ball's lie: tries a few clubs and aims (straight at the pin, and toward points along the
 * fairway so a dogleg is played round), predicts each (no wind), and keeps the one that ends nearest the green without
 * water, out of bounds, sand or trees if it can. Reads greens too: a putt is aimed up the slope so it breaks back to the cup.
 * Returns { club, aim, power, end, score }.
 */
export function caddie(r) {
  const h = holeOf(r), b = r.ball, d = distToPin(r), base = aimToPin(h, b.x, b.z);
  const club0 = recommendClub(r), onGreen = club0 === 'putter';
  const order = ['driver', 'wood', 'iron5', 'iron', 'iron9', 'wedge', 'sand'], k = order.indexOf(club0);
  const ids = onGreen ? ['putter'] : order.filter((id, i) => Math.abs(i - k) <= 1);
  const cands = [];
  if (onGreen) for (const m of [-3, -2, -1, 0, 1, 2, 3]) cands.push({ aim: base + Math.atan2(m * Math.min(1, d / 6), Math.max(d, 3)), travel: d + 0.35 });
  else {
    for (const l of [-26, -13, 0, 13, 26]) cands.push({ aim: base + Math.atan2(l, Math.max(d, 3)), travel: d });
    // points along the fairway ahead of the ball
    const pts = h.path.pts; let bi = 0, bd = Infinity;
    for (let i = 0; i < pts.length; i++) { const dd = (pts[i][0] - b.x) ** 2 + (pts[i][1] - b.z) ** 2; if (dd < bd) { bd = dd; bi = i; } }
    for (const ahead of [70, 120, 170, 215]) {
      const sTarget = Math.min(h.path.total - 6, h.path.s[bi] + ahead), j = h.path.s.findIndex((v) => v >= sTarget), q = pts[Math.max(0, j)];
      const dist = d2(b.x, b.z, q[0], q[1]);
      if (dist > 25) cands.push({ aim: Math.atan2(q[0] - b.x, q[1] - b.z), travel: dist });
    }
  }
  let best = null;
  for (const club of ids) for (const c of cands) {
    if ((club === 'wedge' || club === 'sand' || club === 'iron9') && c.travel > 110) continue;
    const power = powerToTravel(h, b, club, c.aim, c.travel, r.rules);
    const p = predictShot(h, b, { club, power, aim: c.aim }, { maxSteps: 1500, every: 99, rules: r.rules });
    const near = p.end.surface === 'green' || p.end.surface === 'fringe' || onGreen;
    const dp = near ? d2(p.end.x, p.end.z, h.pin[0], h.pin[1]) : remaining(h, p.end.x, p.end.z);
    const score = (p.end.state === 'holed' ? -5 : dp) + (PENALTY[p.end.surface] || 0) + (p.end.state === 'water' || p.end.state === 'oob' ? 400 : 0) + p.treeHits * 18;
    if (!best || score < best.score) best = { club, aim: c.aim, power, end: p.end, score };
  }
  return best;
}
