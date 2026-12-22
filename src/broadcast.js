// The broadcast camera: a tower behind the tee on a long lens while the ball is in the air, then a cut to a camera ahead of where it lands.
// Pure maths (positions and a field of view); main.js moves the real camera toward these.

/** The tower: behind and above where the shot was hit from (lie = [x, z]), on the line of the shot. */
export function towerCam(lie, aim, groundY, { back = 20, up = 11 } = {}) {
  const x = lie[0] - Math.sin(aim) * back, z = lie[1] - Math.cos(aim) * back;
  return [x, Math.max(groundY(x, z), groundY(lie[0], lie[1])) + up, z];
}

/** The landing camera: ahead of the ball along the shot and a little to one side, low, looking back at it. `side` is 1 or -1. */
export function landingCam(ball, aim, groundY, { ahead = 42, off = 13, up = 4.5, side = 1 } = {}) {
  const fx = Math.sin(aim), fz = Math.cos(aim), x = ball.x + fx * ahead + fz * off * side, z = ball.z + fz * ahead - fx * off * side;
  return [x, groundY(x, z) + up, z];
}

/** Field of view (degrees) that keeps a subject `size` metres across at a steady size on screen: narrower the farther away it is, never wider than `wide`. */
export function zoomFov(dist, wide, { size = 26, min = 13 } = {}) {
  const f = (2 * Math.atan(size / Math.max(1, dist)) * 180) / Math.PI;
  return Math.max(min, Math.min(wide, f));
}
