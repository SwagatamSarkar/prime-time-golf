// The putting aid: a grid of flat arrows on the green pointing the way a ball would roll (downhill), longer and warmer where the slope is steeper.
// `arrows` is pure so it can be tested; `buildSlopeGrid` (in view.js) turns it into one instanced mesh.

/** Arrows for a green: [{ x, z, dx, dz, len, steep }], dx/dz the unit downhill direction, len in metres, steep 0..1. Flat spots get no arrow. */
export function arrows(hole, { spacing = 2.4, e = 0.5, minSlope = 0.006, fullSlope = 0.07 } = {}) {
  const g = hole.shapes.green, out = [];
  const x0 = Math.floor(g.minX / spacing) * spacing, z0 = Math.floor(g.minZ / spacing) * spacing;
  for (let z = z0; z <= g.maxZ; z += spacing) for (let x = x0; x <= g.maxX; x += spacing) {
    if (!g.contains(x, z)) continue;
    const gx = (hole.height(x + e, z) - hole.height(x - e, z)) / (2 * e), gz = (hole.height(x, z + e) - hole.height(x, z - e)) / (2 * e), s = Math.hypot(gx, gz);
    if (s < minSlope) continue;
    const steep = Math.min(1, s / fullSlope);
    out.push({ x, z, dx: -gx / s, dz: -gz / s, len: 0.5 + steep * 1.3, steep });
  }
  return out;
}
