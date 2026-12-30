// Help for a first-time golfer: what to do now, golf words in plain English, and a small forgiveness on the power bar.
// Pure (no three.js, no DOM). It only ever runs on Easy, and can be switched off in Settings.

export const guiding = (rulesId, on = true, challenge = false) => !!on && rulesId === 'easy' && !challenge;

/** What to do now, in one or two short lines. */
export function stepLine({ putt, strokes, par, swingWord = 'Hold the swing button' }) {
  if (putt) return { text: 'Roll it in', sub: `${swingWord}. Let go at the gold mark` };
  if (strokes === 0) return { text: `Par ${par}: try to finish in ${par} shots`, sub: `${swingWord}. Let go at the gold mark` };
  return { text: 'Aim and club are set', sub: `${swingWord}. Let go at the gold mark` };
}

/** A finished hole in plain words. `d` is strokes minus par. */
export function scoreWords(strokes, d) {
  if (strokes === 1) return 'Straight in from the tee. Amazing!';
  if (d <= -2) return 'Two or more under par. Superb!';
  if (d === -1) return 'One under par. Great hole!';
  if (d === 0) return 'Level with par. That is the target!';
  if (d === 1) return 'One over par. A solid hole.';
  return 'Holed it. On to the next one.';
}

export const SNAP = 0.06; // of the bar
/** A release close to the gold mark counts as on it. `bar` and `mark` are 0 to 1. */
export const snapPower = (bar, mark) => (mark !== null && Math.abs(bar - mark) <= SNAP ? mark : bar);

export const GOLF_WORDS = [
  ['Par', 'The number of shots a good player needs for the hole'], ['Birdie / Bogey', 'One shot under par / one over'], ['Eagle', 'Two shots under par'],
  ['Tee', 'Where each hole starts'], ['Fairway', 'The short grass: the easiest place to hit from'], ['Rough', 'Longer grass: the ball does not go as far'],
  ['Bunker', 'A sand pit: use the sand wedge'], ['Green', 'The smooth grass round the cup: use the putter'],
];
