// Learn to play: hands-on steps on a practice hole of their own, one idea each, judged from what the player did and where the
// ball stopped. Pure (no three.js, no DOM, no storage). The screen plays each shot with no wind and no scatter on a round of its
// own, so nothing here reaches a real round, its seeded stream, the records, the season or a replay.
import { createCourse } from './courses.js';
import * as S from './sim.js';

export const PRACTICE = createCourse({
  id: 'practice', name: 'Practice ground', theme: 'parkland',
  holes: [{ name: 'Practice hole', par: 4, length: 300, seed: 7, relief: 'rolling', fwBunkers: 2, greenBunkers: 3, green: { size: 'large' }, pin: 'mid' }],
});

// ------------------------------------------------------------ where each step starts
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const spots = new WeakMap();
/** The grid point on `surface` that `score` likes best (lowest), at least `edge` metres inside that surface. */
function find(h, surface, score, edge = 1) {
  const b = h.bounds; let best = null, bs = Infinity;
  for (let x = b.minX; x <= b.maxX; x += 1) for (let z = b.minZ; z <= b.maxZ; z += 1) {
    if (h.surfaceAt(x, z) !== surface) continue;
    if (edge && [[edge, 0], [-edge, 0], [0, edge], [0, -edge]].some(([dx, dz]) => h.surfaceAt(x + dx, z + dz) !== surface)) continue;
    const s = score([x, z]); if (s < bs) { bs = s; best = [x, z]; }
  }
  return best;
}
const slope = (h, p) => Math.hypot(...S.slopeAt(h, p[0], p[1]));
/** The starting places on a hole, found once: the tee, a fairway approach, the rough, a bunker, a sloping and a flat spot on the green. */
export function spotsOf(h) {
  if (spots.has(h)) return spots.get(h);
  const pin = h.pin, to = (d) => (p) => Math.abs(far(p, pin) - d);
  const out = {
    tee: [h.tee[0], h.tee[1]],
    fairway: find(h, 'fairway', to(135), 3),
    rough: find(h, 'rough', to(105), 1),
    sand: find(h, 'sand', to(18), 0),
    // across the slope, so the putt bends
    slope: find(h, 'green', (p) => { const [gx, gz] = S.slopeAt(h, p[0], p[1]), d = far(p, pin) || 1, across = Math.abs((gx * (pin[1] - p[1]) - gz * (pin[0] - p[0])) / d); return Math.abs(d - 6) * 0.02 - across; }),
    flat: find(h, 'green', (p) => Math.abs(far(p, pin) - 2) * 0.1 + slope(h, p)),
  };
  spots.set(h, out); return out;
}

// ------------------------------------------------------------ the steps
const yes = (msg) => ({ ok: true, msg }), no = (msg) => ({ ok: false, msg });
const wet = (r) => (r.event === 'water' ? 'In the water. Try again.' : r.event === 'oob' ? 'Out of bounds. Try again.' : '');
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * `at` is a key of spotsOf, `club` the club in hand at the start, `off` how far the aim starts from the flag (radians), `mark` the
 * gold mark on the bar, `tap` times the swing, `point` the control to light up ('swing', 'caddie' or a club id), `need` successes.
 * `judge(shot, result)` sees the player's shot { club, bar, aim, timing } and where it ended { event, surface, toPin, fromPin }.
 * A step with `on` is passed by doing something else than hitting ('caddie' or 'cancel').
 */
export const STEPS = [
  { id: 'aim', name: 'Aim', at: 'tee', club: 'driver', off: 0.45, need: 1,
    touch: 'The white line shows where the ball will go. Drag across the screen until it points at the flag, then hold SWING and let go.',
    keys: 'The white line shows where the ball will go. Point it at the flag (click the flag, or use ← →), then press Space to start the bar and Space again.',
    tip: 'Small drags turn it a little. The flag is the red one up the fairway.',
    judge: (s, r, ctx) => { const d = turn(s.aim - ctx.pinAim); return Math.abs(d) <= 0.06 ? yes('Straight at the flag.') : no(`You aimed ${d > 0 ? 'left' : 'right'} of the flag.`); } },
  { id: 'power', name: 'Power', at: 'fairway', club: 'iron5', mark: 0.75, point: 'swing', need: 2,
    touch: 'Hold SWING: the bar fills. Let go as it reaches the gold mark.', keys: 'Press Space to start the bar, and Space again as it reaches the gold mark.',
    tip: 'Miss the mark on the way up? The bar comes back down: catch it then.',
    judge: (s, r) => (Math.abs(s.bar - 0.75) <= 0.06 ? yes('Right on the mark.') : no(s.bar < 0.75 ? 'Too soft: let the bar climb higher.' : 'Too hard: let go sooner.')) },
  { id: 'timing', name: 'The accuracy tap', at: 'tee', club: 'driver', tap: true, point: 'swing', need: 2,
    touch: 'Set the power, then a marker sweeps across. Tap again as it crosses the green middle.', keys: 'Set the power, then a marker sweeps across. Press Space again as it crosses the green middle.',
    tip: 'Watch the marker, not the golfer. Early bends left, late bends right.',
    judge: (s) => (s.timing === 0 ? yes('Pure strike: dead straight.') : no(s.timing < 0 ? 'Early: a hook, to the left. Wait a moment longer.' : 'Late: a slice, to the right. Tap a moment sooner.')) },
  { id: 'club', name: 'Pick a club', at: 'fairway', club: 'driver', point: 'iron5', need: 1,
    touch: 'A driver is far too much from here. Tap the 5i (5 iron) at the bottom, then hit it near the green.',
    keys: 'A driver is far too much from here. Press 3 for the 5 iron, then hit it near the green.',
    tip: 'Each club has its own distance. The white line ends where the ball will stop.',
    judge: (s, r) => (!['iron5', 'iron'].includes(s.club) ? no('Use an iron: the 5 iron suits this distance.') : wet(r) ? no(wet(r)) : r.toPin <= 35 ? yes('The right club, close to the green.') : no(`That stopped ${Math.round(r.toPin)} m from the flag. ${s.bar < 0.8 ? 'More power.' : 'Check your aim and power.'}`)) },
  { id: 'caddie', name: 'Ask the caddie', at: 'fairway', club: 'driver', point: 'caddie', on: 'caddie', need: 1,
    touch: 'Not sure what to do? Tap Caddie: they pick the club, mark the aim and show the power in gold.', keys: 'Not sure what to do? Press C: the caddie picks the club, marks the aim and shows the power in gold.',
    tip: 'The caddie button is at the bottom left.',
    judge: () => no('Ask the caddie before hitting.'), done: 'The club and the aim are set, and the gold mark is your power.' },
  { id: 'cancel', name: 'Call a swing off', at: 'tee', club: 'driver', point: 'swing', on: 'cancel', need: 1,
    touch: 'Hold SWING, then slide your thumb well off the button and let go. Nothing is struck.', keys: 'Press Space to start the bar, then press Esc. Nothing is struck.',
    tip: 'Use it when the bar runs away from you.', judge: () => no('That swing went through. Call the next one off.'), done: 'Called off: no stroke is counted.' },
  { id: 'rough', name: 'Out of the rough', at: 'rough', club: 'wedge', point: 'iron', need: 1,
    touch: 'Long grass takes distance off. Take a longer club than usual (tap 7i), then hit back toward the green.', keys: 'Long grass takes distance off. Take a longer club than usual (press 4, the 7 iron), then hit back toward the green.',
    tip: 'Ask the caddie if you are unsure. From rough, one club more is a good rule.',
    judge: (s, r) => (wet(r) ? no(wet(r)) : ['rough', 'deep', 'sand'].includes(r.surface) ? no(r.surface === 'sand' ? 'Out of the grass, into the sand. Try again.' : 'Still in the rough: more club or more power.') : r.toPin < r.fromPin * 0.5 ? yes('Out of the rough and much closer.') : no('Out, but not far enough: more club or more power.')) },
  { id: 'sand', name: 'Out of a bunker', at: 'sand', club: 'wedge', point: 'sand', need: 1,
    touch: 'Your ball is in sand. Tap SW (sand wedge) and give it a full, firm swing.', keys: 'Your ball is in sand. Press 7 for the sand wedge and give it a firm swing.',
    tip: 'Sand takes a lot of distance: hit harder than it looks.',
    judge: (s, r) => (s.club !== 'sand' ? no('Take the sand wedge: other clubs dig in.') : wet(r) ? no(wet(r)) : r.surface === 'sand' ? no('Still in the sand: more power.') : yes('Out of the bunker.')) },
  { id: 'read', name: 'Read a green', at: 'slope', club: 'putter', need: 1,
    touch: 'The arrows point downhill, so the ball bends that way. Aim a little uphill of the cup, and roll it close.', keys: 'The arrows point downhill, so the ball bends that way. Aim a little uphill of the cup, and roll it close.',
    tip: 'The white line shows the bend: turn it until it ends at the cup.',
    judge: (s, r) => (r.event === 'holed' || r.toPin <= 1 ? yes(r.event === 'holed' ? 'Read it perfectly: in!' : 'Close enough to tap in.') : no(`${r.toPin.toFixed(1)} m away. Turn the line until it ends by the cup.`)) },
  { id: 'putt', name: 'Hole a putt', at: 'flat', club: 'putter', point: 'swing', need: 2,
    touch: 'A short, flat putt. Point the line at the cup and let go at the gold mark.', keys: 'A short, flat putt. Point the line at the cup and stop the bar at the gold mark.', mark: 'caddie',
    tip: 'A putt has to reach the cup: a touch firm beats a touch short.',
    judge: (s, r) => (r.event === 'holed' ? yes('In the cup!') : no(`${r.toPin.toFixed(1)} m left. ${s.bar < r.mark ? 'A little firmer.' : 'A little softer, and check the line.'}`)) },
];

/** Where the run through the steps stands. `start` is a step id; `single` plays that one step only (from the list). */
export class Lesson {
  constructor({ start = STEPS[0].id, single = false } = {}) { this.single = single; this.goTo(start); }
  goTo(id) { this.at = Math.max(0, STEPS.findIndex((s) => s.id === id)); this.count = 0; this.misses = 0; this.said = ''; this.shot = null; }
  get step() { return STEPS[this.at] || null; }
  get done() { return this.at >= STEPS.length; }
  get passed() { return !!this.step && this.count >= this.step.need; }
  advance() { if (this.single || this.at + 1 >= STEPS.length) this.at = STEPS.length; else this.goTo(STEPS[this.at + 1].id); }
  verdict(v) {
    if (v.ok) { this.count++; this.misses = 0; } else this.misses++;
    this.said = v.msg; return v;
  }
  /** The player's strike { club, bar, aim, timing }. */
  strike(shot) { this.shot = shot; }
  /** Where that shot ended: { event, surface, toPin, fromPin, mark }, with ctx { pinAim } as it was at the strike. Null with no strike to judge. */
  result(r, ctx) {
    const s = this.step, shot = this.shot; this.shot = null;
    return s && shot && !this.passed ? this.verdict(s.judge(shot, r, ctx)) : null;
  }
  /** Something other than a hit: 'caddie' or 'cancel'. */
  event(type) { const s = this.step; return s && s.on === type && !this.passed ? this.verdict(yes(s.done)) : null; }
}

/** The round a step is played on: its own seed, no wind and no scatter. */
export function stepRoundFor(step, round = null) {
  const r = round || S.newRound(PRACTICE, 1, 'standard'), h = S.holeOf(r), lie = spotsOf(h)[step.at];
  S.startHole(r, 0);
  r.wind = { x: 0, z: 0 }; r.rng = () => 0.5;
  r.ball = S.newBall(h, lie); r.lie = lie.slice();
  return r;
}
