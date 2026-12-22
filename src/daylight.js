// Light through a round: early holes are morning, the middle is midday, the last are evening. View only; the sim never reads it.
// Returns what to change on the neutral midday light: a warm tint for the sun, how much of its strength is left, how low it sits
// (1 = as the sky picture has it, smaller = lower sun and longer shadows) and the ambient strength.
const smooth = (t) => t * t * (3 - 2 * t);

export function daylight(hole, holes) {
  const p = holes > 1 ? Math.max(0, Math.min(1, hole / (holes - 1))) : 0.5;
  const away = Math.abs(p - 0.5) * 2;            // 0 at midday, 1 at the first and last hole
  const k = smooth(away), evening = p > 0.5 ? 1 : 0.35; // evening goes further than morning
  const warm = k * evening;
  return {
    tint: [1, 1 - 0.18 * warm, 1 - 0.42 * warm],  // toward orange
    sun: 1 - 0.22 * k * evening,
    low: 1 - 0.38 * k * (p > 0.5 ? 1 : 0.7),
    ambient: 1 - 0.12 * k * evening,
  };
}
