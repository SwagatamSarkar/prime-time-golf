// The swing's input rules, pure (no DOM, no three.js): how the power bar fills and empties, how far a putting bar reaches,
// and when a thumb that has slid off the swing button is cancelling. main.js reads the keys and the pointer and asks here.
// None of this touches the sim: the sim still gets a power from 0 to 1.
import { predictShot, newBall } from './sim.js';

export const CHARGE_S = 1.25; // seconds for the bar to run from empty to full (and back)
export const PUTT_TARGET = 2 / 3; // where on the putting bar the hole's distance sits
const PUTT_MIN_CAP = 0.12; // the shortest bar: a tap putt still has a usable range
const PUTT_OVER = 0.35; // a putt is aimed this far past the cup, as the caddie does

/** One step of the power bar. `s` is { v: 0..1, dir: 1 | -1 }; the bar runs up, turns at the top and runs back down, turns at the bottom. Returns a new state. */
export function chargeStep(s, dt) {
  let v = s.v + s.dir * dt / CHARGE_S, dir = s.dir;
  if (v >= 1) { v = 1; dir = -1; } else if (v <= 0) { v = 0; dir = 1; }
  return { v, dir };
}

/** A putt hit at full bar power: which power (0..1) the sim gets for a bar fraction `f` when the bar reaches `cap`. */
export const puttPower = (f, cap) => Math.max(0.04, Math.min(1, f * cap));

const flatHole = { height: () => 0, surfaceAt: () => 'green', pin: [9999, 9999], tee: [0, 0] };
const capCache = new Map();
/**
 * How much of the full putting power the bar reaches (0.12 to 1), so the cup's distance sits near two thirds of the bar.
 * Worked out on flat green with the round's rules (a Pro green is faster), so slopes are left for the player to read.
 * A long putt gets the whole range (1). Cached by rules and half metres.
 */
export function puttBarCap(distance, rules = null) {
  const target = Math.max(0.5, distance + PUTT_OVER), key = `${rules ? rules.id : '-'}|${Math.round(target * 2)}`;
  if (capCache.has(key)) return capCache.get(key);
  const reach = (p) => predictShot(flatHole, newBall(flatHole, [0, 0]), { club: 'putter', power: p, aim: 0 }, { every: 99, maxSteps: 3000, rules }).dist;
  let cap;
  if (reach(1) <= target) cap = 1;
  else {
    let lo = 0.02, hi = 1;
    for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (reach(mid) < target) lo = mid; else hi = mid; }
    cap = Math.min(1, Math.max(PUTT_MIN_CAP, ((lo + hi) / 2) / PUTT_TARGET));
  }
  cap = Math.round(cap * 1000) / 1000; capCache.set(key, cap); return cap;
}

// Pro: the bar does not follow the putt, it has one of three fixed lengths, so the bar no longer gives the distance away.
export const PUTT_RANGES = [3, 10]; // short putts up to 3 m, medium up to 10 m, long beyond
/** The Pro putting bar's reach (0.12 to 1): the same for every putt in a band. Each band's bar is the scaled bar for the band's far end, so its longest putt sits at two thirds of the bar. */
export function puttBarRange(distance, rules = null) {
  for (const top of PUTT_RANGES) if (distance <= top) return puttBarCap(top, rules);
  return 1;
}

/** Is a pointer at (x, y) far enough off the swing button's box `r` ({left, right, top, bottom}) to count as sliding off to cancel? `slack` is in px. */
export const slidOff = (x, y, r, slack = 36) => x < r.left - slack || x > r.right + slack || y < r.top - slack || y > r.bottom + slack;
