// The field: sixteen fictional golfers, eight on the men's tour and eight on the women's. Pure data, no three.js or DOM.
// The first golfer of each tour is its default (a balanced all-rounder, every rating neutral); the other seven are the
// rivals when the player picks the default. The men after the first are the rivals of `season.js`, with the same ids and
// names. Nothing draws or plays these yet: figures are W2, what the ratings do in the sim is W3, seasons are W4.

export const TOURS = ['men', 'women'];
/** Each rating is a whole step from -RATING_MAX to +RATING_MAX; 0 is today's game. Every golfer's four add up to 0. */
export const RATINGS = ['power', 'accuracy', 'short', 'putting'];
export const RATING_MAX = 2;

// The eight playing styles, the same on both tours, in the order the golfers are listed.
const STYLES = {
  allRounder: { style: 'All-rounder', power: 0, accuracy: 0, short: 0, putting: 0 },
  longHitter: { style: 'Long hitter', power: 2, accuracy: 0, short: -2, putting: 0 },
  metronome: { style: 'Fairway metronome', power: -2, accuracy: 2, short: 0, putting: 0 },
  wedgeArtist: { style: 'Wedge artist', power: 0, accuracy: -2, short: 2, putting: 0 },
  scrambler: { style: 'Scrambler', power: -2, accuracy: 0, short: 2, putting: 0 },
  bigSwinger: { style: 'Big swinger', power: 2, accuracy: 0, short: 0, putting: -2 },
  ironPlayer: { style: 'Iron player', power: 0, accuracy: 2, short: 0, putting: -2 },
  puttingAce: { style: 'Putting ace', power: 0, accuracy: -2, short: 0, putting: 2 },
};

// Looks use only what the engine's figure rig can draw: its hair styles, a cap or a bare head, trouser and sleeve lengths.
// `cap` is the cap's colour, or null for a bare head.
function golfer(tour, id, name, hand, styleKey, [skin, hair, hairStyle, cap], [shirt, pants, trim, legwear, sleeves]) {
  const { style, ...ratings } = STYLES[styleKey];
  return Object.freeze({
    id, name, tour, hand, style,
    look: Object.freeze({ skin, hair, hairStyle, cap, shirt, pants, trim, legwear, sleeves }),
    ratings: Object.freeze(ratings),
  });
}

export const GOLFERS = Object.freeze([
  // Men. Ashby is the golfer the game has drawn so far: the "Club red" outfit, bare-headed.
  golfer('men', 'ashby', 'C. Ashby', 'right', 'allRounder', [0xe0b48f, 0x3a2618, 'crop', null], [0xc8102e, 0x1f2a3a, 0xffffff, 'long', 'short']),
  golfer('men', 'vance', 'A. Vance', 'right', 'longHitter', [0xf3cfb0, 0xd9b36a, 'parted', 0xffffff], [0x1d3a7a, 0xe8e8e8, 0xf6d84e, 'long', 'short']),
  golfer('men', 'okafor', 'M. Okafor', 'right', 'metronome', [0x5e3b28, 0x14100e, 'shaved', null], [0xf2f2f2, 0x22262e, 0x1d3a7a, 'long', 'short']),
  golfer('men', 'brandt', 'L. Brandt', 'right', 'wedgeArtist', [0xf3cfb0, 0x8a3b1c, 'curly', null], [0x4fa8d8, 0xf0ead0, 0x1f2a3a, 'long', 'short']),
  golfer('men', 'ito', 'S. Ito', 'right', 'scrambler', [0xe0b48a, 0x17110d, 'crop', 0x14141c], [0x14141c, 0x8a8f98, 0xff6a3d, 'long', 'short']),
  golfer('men', 'duarte', 'R. Duarte', 'left', 'bigSwinger', [0xc08a5e, 0x22170f, 'long', null], [0xe9822b, 0x2a2a35, 0xffffff, 'long', 'short']),
  golfer('men', 'lindqvist', 'K. Lindqvist', 'right', 'ironPlayer', [0xf3cfb0, 0xe8d5a0, 'crop', 0x1d3a7a], [0xf6d84e, 0x1d3a7a, 0x1d3a7a, 'long', 'short']),
  golfer('men', 'moreau', 'J. Moreau', 'right', 'puttingAce', [0xe0b48a, 0x8b8b90, 'parted', null], [0x6b2f8a, 0xd8d2c0, 0xffffff, 'long', 'short']),
  // Women, style for style with the men.
  golfer('women', 'marlowe', 'E. Marlowe', 'right', 'allRounder', [0xe0b48a, 0x4a2d1a, 'ponytail', 0xffffff], [0xc8102e, 0x1f2a3a, 0xffffff, 'shorts', 'cap']),
  golfer('women', 'strand', 'A. Strand', 'right', 'longHitter', [0xf3cfb0, 0xe3c178, 'braids', null], [0x1d3a7a, 0xf2f2f2, 0xf6d84e, 'shorts', 'none']),
  golfer('women', 'adeyemi', 'N. Adeyemi', 'right', 'metronome', [0x5e3b28, 0x14100e, 'bun', null], [0xf2f2f2, 0x1f6b3a, 0x1f6b3a, 'shorts', 'cap']),
  golfer('women', 'devereux', 'C. Devereux', 'right', 'wedgeArtist', [0xf3cfb0, 0x9a421c, 'long', 0x1f2a3a], [0x4fa8d8, 0xf2f2f2, 0x1f2a3a, 'long', 'short']),
  golfer('women', 'raghavan', 'P. Raghavan', 'right', 'scrambler', [0xc08a5e, 0x17110d, 'braids', 0xf2f2f2], [0x14141c, 0x14141c, 0xff6a3d, 'long', 'short']),
  golfer('women', 'kowalczyk', 'B. Kowalczyk', 'left', 'bigSwinger', [0xf3cfb0, 0x7a5432, 'ponytail', null], [0xe9822b, 0xf2f2f2, 0x2a2a35, 'shorts', 'none']),
  golfer('women', 'shirakawa', 'Y. Shirakawa', 'right', 'ironPlayer', [0xe0b48a, 0x17110d, 'crop', 0xc8102e], [0xf6d84e, 0x2a2a35, 0xc8102e, 'shorts', 'cap']),
  golfer('women', 'penrose', 'S. Penrose', 'right', 'puttingAce', [0x8c5a3a, 0x2a1b12, 'curly', null], [0x6b2f8a, 0xf0ead0, 0xffffff, 'long', 'short']),
]);

/** A tour's eight golfers, its default first. */
export const tourGolfers = (tour) => GOLFERS.filter((g) => g.tour === tour);
/** The golfer a tour starts with. An unknown tour is the men's. */
export const defaultGolfer = (tour = 'men') => tourGolfers(tour)[0] || GOLFERS[0];
/** The golfer with this id, or the men's default: a saved or shared id that is not known plays as today's golfer. */
export const golferById = (id) => GOLFERS.find((g) => g.id === id) || GOLFERS[0];
