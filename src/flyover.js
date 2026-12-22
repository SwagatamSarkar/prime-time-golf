// A camera path along a hole, for the menu splash and the hole intro. Pure maths: positions only, no three.js.
import { atS } from './geom.js';

/** Camera and look-at point at fraction `u` (0 tee ... 1 green) of a flight along the hole's centre line. `back` flips it to fly green to tee. */
export function flyoverPose(hole, u, { height = 16, lead = 55, side = 9, back = false } = {}) {
  const total = hole.path.total, d = Math.max(0, Math.min(1, back ? 1 - u : u)) * total;
  const a = atS(hole.path, d), ahead = atS(hole.path, Math.min(total + 10, d + lead)), dir = back ? -1 : 1;
  const nx = -a.tz * dir, nz = a.tx * dir; // to the side of the line of flight
  const cx = a.x + nx * side, cz = a.z + nz * side, lx = back ? atS(hole.path, Math.max(-10, d - lead)).x : ahead.x, lz = back ? atS(hole.path, Math.max(-10, d - lead)).z : ahead.z;
  return {
    pos: [cx, Math.max(hole.height(cx, cz), hole.height(a.x, a.z)) + height, cz],
    look: [lx, hole.height(lx, lz) + 1.5, lz],
  };
}
