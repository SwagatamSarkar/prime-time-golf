// A camera path along a hole, for the menu splash and the hole intro. Pure maths: positions only, no three.js.
import { atS } from './geom.js';

/** Camera and look-at point at fraction `u` (0 tee ... 1 green) of a flight along the hole's centre line. `back` flips it to fly green to tee. */
export function flyoverPose(hole, u, { height = 16, lead = 55, side = 9, back = false } = {}) {
  const total = hole.path.total, from = hole.teeS || 0, d = from + Math.max(0, Math.min(1, back ? 1 - u : u)) * (total - from), dir = back ? -1 : 1;
  const a = atS(hole.path, d), ahead = atS(hole.path, Math.min(total + 10, d + lead)), behind = atS(hole.path, Math.max(-10, d - lead));
  const nx = -a.tz * dir, nz = a.tx * dir; // to the side of the line of flight
  const cx = a.x + nx * side, cz = a.z + nz * side, lx = back ? behind.x : ahead.x, lz = back ? behind.z : ahead.z;
  // The camera rides a smoothed ground level, not the bumps under it: half the average and half the highest of the ground along the path (centre line and side) over +-36 m.
  const level = (at, win) => {
    let sum = 0, hi = -Infinity, n = 0;
    for (let k = -3; k <= 3; k++) {
      const p = atS(hole.path, Math.max(-10, Math.min(total + 10, at + k * win / 3))), nxx = -p.tz * dir, nzz = p.tx * dir;
      for (const w of [0, side]) { const g = hole.height(p.x + nxx * w, p.z + nzz * w); sum += g; n++; if (g > hi) hi = g; }
    }
    return 0.5 * sum / n + 0.5 * hi;
  };
  const lookD = back ? Math.max(-10, d - lead) : Math.min(total + 10, d + lead);
  return { pos: [cx, level(d, 36) + height, cz], look: [lx, level(lookD, 24) + 1, lz] };
}
