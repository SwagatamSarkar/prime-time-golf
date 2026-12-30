// The coach line (R2): a short on-screen comment after a shot (what happened, what to try) and a tip before one when the lie or the wind asks for it.
// Pure (no three.js, no DOM) and derived from the shot's result, so the sim and the fingerprints are untouched. Easy: after-shot comment and tips; Standard: the
// after-shot comment only; Pro: nothing (`coachMode`). Positions are metres on the hole's x/z plane; the camera looks along +z at aim 0, so "right" is (-fz, fx).
// Every function returns { text, sub } or null. `fmt(m)` turns metres into the player's units.

const d2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

/** Which comments a difficulty gets: 'full' (Easy), 'after' (Standard) or 'off' (Pro, or the player switched it off). */
export const coachMode = (rulesId, on = true) => (!on ? 'off' : rulesId === 'easy' ? 'full' : rulesId === 'standard' ? 'after' : 'off');

/** The wind split along an aim: ahead (+ is a tailwind) and to the right (+ blows the ball right). */
export function windParts(wind, aim) {
  const fx = Math.sin(aim), fz = Math.cos(aim), rx = -fz, rz = fx;
  return { ahead: wind.x * fx + wind.z * fz, right: wind.x * rx + wind.z * rz };
}

const REACH = 220; // metres: within this, a club can be expected to get there

/**
 * A comment on a shot that came to rest.
 * @param {{ club: string, putt: boolean, from: number[], to: number[], surface: string, pin: number[], aim: number, wind: {x:number,z:number}, fmt: (m:number)=>string }} s
 */
export function shotComment(s) {
  const { from, to, pin, fmt } = s, L = d2(from[0], from[1], pin[0], pin[1]), left = d2(to[0], to[1], pin[0], pin[1]);
  if (L < 0.3) return null;
  // along the line from the ball to the pin, and sideways off it (right is positive)
  const ux = (pin[0] - from[0]) / L, uz = (pin[1] - from[1]) / L, dx = to[0] - from[0], dz = to[1] - from[1];
  const along = dx * ux + dz * uz, side = dx * -uz + dz * ux, over = along - L; // over: past the pin (+) or short of it (-)
  if (s.putt) {
    if (left < 0.6) return { text: 'Tap-in range', sub: `${fmt(left)} left` };
    if (over > 0.6) return { text: `Ran ${fmt(over)} past`, sub: 'A touch softer next time' };
    if (over < -0.6) return { text: `Left it ${fmt(-over)} short`, sub: 'A touch firmer next time' };
    return { text: `${fmt(left)} from the cup`, sub: Math.abs(side) > 0.6 ? `Missed ${side > 0 ? 'right' : 'left'}: allow for the break` : 'Good pace' };
  }
  const w = windParts(s.wind, s.aim), cross = Math.abs(w.right) >= 3 && Math.sign(w.right) === Math.sign(side), lat = Math.max(7, L * 0.06);
  const miss = Math.abs(side) > lat ? `${side > 0 ? 'Pushed right' : 'Pulled left'}` : '';
  const why = cross ? `The wind pushed it ${side > 0 ? 'right' : 'left'}` : '';
  // a pin further than a full drive is not "short": the shot was never going to reach it
  const reachable = L <= REACH;
  const longShort = over > Math.max(8, L * 0.07) ? 'long' : reachable && over < -Math.max(8, L * 0.07) ? 'short' : '';
  const advice = longShort === 'short' ? 'Take one more club next time' : longShort === 'long' ? 'Take one less club, or swing easier' : miss ? (cross ? 'Aim a little into the wind' : 'Check your aim before you swing') : '';
  switch (s.surface) {
    case 'green': return { text: left < 1.5 ? `On the green, ${fmt(left)} from the pin` : `On the green, ${fmt(left)} to go`, sub: 'Choose the putter' };
    case 'sand': return { text: 'In the bunker', sub: [miss || (longShort && `Came up ${longShort}`), 'Sand wedge and a full swing gets you out'].filter(Boolean).join(' · ') };
    case 'deep': case 'rough': return { text: s.surface === 'deep' ? 'In the deep rough' : 'In the rough', sub: why || miss || (longShort ? `Came up ${longShort}` : '') };
    case 'fringe': return { text: `Just off the green, ${fmt(left)} to go`, sub: 'The putter works from here' };
    default: {
      if (miss) return { text: miss, sub: why || advice };
      if (longShort) return { text: longShort === 'short' ? `Came up ${fmt(-over)} short` : `Went ${fmt(over)} long`, sub: advice };
      return { text: left < 40 ? `${fmt(left)} to the pin` : `Good shot, ${fmt(left)} to go`, sub: '' };
    }
  }
}

/**
 * A tip before a shot, or null. Most useful first: a bunker, the wind, the slope.
 * @param {{ surface: string, club: string, putt: boolean, aim: number, wind: {x:number,z:number}, along: number }} s  `along`: slope along the aim (+ uphill)
 */
export function preShotTip(s) {
  const w = windParts(s.wind, s.aim), up = Math.round(s.along * 100);
  if (s.putt) return Math.abs(up) >= 4 ? { text: up > 0 ? 'Uphill putt' : 'Downhill putt', sub: up > 0 ? 'Hit it a little firmer' : 'Ease off; it will run' } : null;
  if (s.surface === 'sand' && s.club !== 'sand') return { text: 'You are in a bunker', sub: 'The sand wedge gets out best' };
  if (Math.abs(w.right) >= 3) return { text: `Crosswind from the ${w.right > 0 ? 'left' : 'right'}`, sub: `Aim a little ${w.right > 0 ? 'left' : 'right'} of the pin` };
  if (w.ahead <= -4) return { text: 'Headwind', sub: 'Take an extra club' };
  if (w.ahead >= 4) return { text: 'Tailwind', sub: 'Take a shorter club' };
  if (Math.abs(up) >= 6) return { text: up > 0 ? 'Uphill lie' : 'Downhill lie', sub: up > 0 ? 'The ball will fly shorter' : 'The ball will fly further' };
  return null;
}
