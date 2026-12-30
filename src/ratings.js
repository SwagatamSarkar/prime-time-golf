// What a golfer's ratings and tour do to play. Pure (no three.js, no DOM): the sim reads these numbers off the ball.
// A rating step is small (Sego, Dec 30): 2% club speed for power; 8% for scatter (accuracy: driver to 9 iron; short game:
// the two wedges) and for how forgiving the cup is (putting). The default men's golfer is today's game exactly: no mods.

export const POWER_STEP = 0.02;
export const SKILL_STEP = 0.08;
/** The women's tour's club speed, and the share of each hole that is left from its forward tee. */
export const WOMEN_SPEED = 0.9;
export const WOMEN_LENGTH = 0.83;

/** The play numbers for a golfer, or null when they are all neutral (the men's all-rounder, or nobody). */
export function modsFor(golfer) {
  if (!golfer) return null;
  const { power, accuracy, short, putting } = golfer.ratings, women = golfer.tour === 'women';
  if (!women && !power && !accuracy && !short && !putting) return null;
  return Object.freeze({
    speed: (women ? WOMEN_SPEED : 1) * (1 + POWER_STEP * power), // full swings only, not the putter
    spread: 1 - SKILL_STEP * accuracy, // scatter and mistimed curve, driver to 9 iron
    short: 1 - SKILL_STEP * short, // the same for the wedge and sand wedge
    cup: 1 + SKILL_STEP * putting, // the cup's reach and the speed it still takes
  });
}
/** Courses are played from the forward tee on the women's tour. */
export const forwardTee = (golfer) => !!golfer && golfer.tour === 'women';
