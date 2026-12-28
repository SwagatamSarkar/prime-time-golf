// Laptop and desktop input rules, pure (no DOM, no three.js): how fast the arrow keys turn the aim, how a wheel or a trackpad steps the
// clubs, when a short press starts a three-press swing, and where on the ground the mouse points. main.js reads the devices and asks here.
import { pickNext } from '@prime-time/engine/core/padnav.js';
import { CHARGE_S } from './swing.js';

export const NUDGE = 0.0035; // radians for one press of an arrow key: about 0.7 m at 200 m
const HOLD_S = 0.2, SLOW = 0.12, RAMP = 0.55, FAST = 0.85; // a held key waits, starts slowly, then speeds up (radians a second)

/** How far a held arrow key turns the aim in a step of `dt`, after `held` seconds. `fine` (Shift) is a quarter of that. */
export const aimStep = (held, dt, fine = false) => (held < HOLD_S ? 0 : Math.min(FAST, SLOW + (held - HOLD_S) * RAMP) * dt * (fine ? 0.25 : 1));

/** Radians a mouse drag turns the aim for each pixel: the picture's own scale, so the line stays under the cursor whatever the window's width. */
export const dragScale = (vfovDeg, width, height) => 2 * Math.atan(Math.tan((vfovDeg * Math.PI) / 360) * (width / Math.max(1, height))) / Math.max(1, width);

const NOTCH = 60, REST_MS = 170;
/**
 * Club steps from wheel events. A mouse wheel sends one large event a notch and a trackpad sends dozens of small ones with a long tail, so small
 * ones are added up and one flick is one club. `feed(deltaY, now)` returns -1, 0 or 1.
 */
export function makeWheel() {
  let sum = 0, seen = -1e9, stepped = -1e9;
  return { feed(dy, now) {
    if (now - seen > 200) sum = 0;               // a new flick
    seen = now; sum += dy;
    if (Math.abs(sum) < NOTCH || now - stepped < REST_MS) { sum = Math.max(-NOTCH, Math.min(NOTCH, sum)); return 0; }
    const step = sum > 0 ? -1 : 1; sum = 0; stepped = now; return step;
  } };
}

/** Let go this early (in bar terms, 0.2 s) and the press was a tap: the bar keeps running and the next press sets the power. It used to be a stroke of a few metres. */
export const isTapPress = (charge, dir) => dir > 0 && charge < 0.2 / CHARGE_S;

/** The first point where a ray from `o` along `d` (unit, [x, y, z]) meets the ground `height(x, z)`, or null within `far` metres. */
export function groundHit(o, d, height, far = 700) {
  let a = 0;
  for (let t = 1; t <= far; t += Math.max(1, t * 0.02)) {
    if (o[1] + d[1] * t > height(o[0] + d[0] * t, o[2] + d[2] * t)) { a = t; continue; }
    let lo = a, hi = t;
    for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (o[1] + d[1] * m > height(o[0] + d[0] * m, o[2] + d[2] * m)) lo = m; else hi = m; }
    return [o[0] + d[0] * hi, o[2] + d[2] * hi];
  }
  return null;
}

/** The button an arrow key goes to: the nearest in the same row (or column) first, and only then the engine's nearest in that direction. `boxes` are {x, y, w, h}. */
export function nextButton(boxes, cur, dir) {
  const c = boxes[cur], side = dir === 'left' || dir === 'right', [p, l, q, m] = side ? ['x', 'w', 'y', 'h'] : ['y', 'h', 'x', 'w'], sign = dir === 'right' || dir === 'down' ? 1 : -1;
  let best = -1, gap = Infinity;
  boxes.forEach((b, i) => {
    const d = sign * (b[p] + b[l] / 2 - c[p] - c[l] / 2);
    if (i !== cur && d > 1 && d < gap && b[q] < c[q] + c[m] && b[q] + b[m] > c[q]) { gap = d; best = i; }
  });
  return best >= 0 ? best : pickNext(boxes, cur, dir);
}
