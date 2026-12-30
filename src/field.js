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

// A look is drawn by golfer.js. `hat` is 'cap', 'visor' or null (bare-headed); `hatColor` null takes the shirt's colour, with
// a peak in the trim colour. `build` is [height, girth], 1 being the rig's own. `design` is the engine's shirt pattern
// (0 plain, 1 chest band, 2 yoke, 3 sash, 4 pinstripes, 5 fade). The rig's 'long' and
// 'parted' hair are left out: they draw a flat slab at the back of the head. `legwear` is 'long', 'shorts' or 'skirt'.
const LOOK = { hat: null, hatColor: null, design: 0, build: [1, 1], legwear: 'long', sleeves: 'short', shades: false };

function golfer(tour, id, name, hand, styleKey, look) {
  const { style, ...ratings } = STYLES[styleKey];
  const full = { ...LOOK, ...look };
  return Object.freeze({
    id, name, tour, hand, style,
    look: Object.freeze({ ...full, build: Object.freeze(full.build) }),
    ratings: Object.freeze(ratings),
  });
}

export const GOLFERS = Object.freeze([
  // Men. Ashby is the golfer the game has drawn so far: the "Club red" outfit and cap.
  golfer('men', 'ashby', 'C. Ashby', 'right', 'allRounder', { skin: 0xe0b48f, hair: 0x3a2618, hairStyle: 'crop', hat: 'cap', shirt: 0xc8102e, pants: 0x1f2a3a, trim: 0xffffff }),
  golfer('men', 'vance', 'A. Vance', 'right', 'longHitter', { skin: 0xf3cfb0, hair: 0xd9b36a, hairStyle: 'crop', hat: 'visor', hatColor: 0xffffff, shirt: 0x1d3a7a, pants: 0xe8e8e8, trim: 0xf6d84e, design: 1, build: [1.05, 1.02] }),
  golfer('men', 'okafor', 'M. Okafor', 'right', 'metronome', { skin: 0x5e3b28, hair: 0x14100e, hairStyle: 'shaved', shirt: 0xf2f2f2, pants: 0x22262e, trim: 0x1d3a7a, design: 3, build: [0.99, 1.1] }),
  golfer('men', 'brandt', 'L. Brandt', 'right', 'wedgeArtist', { skin: 0xf3cfb0, hair: 0x8a3b1c, hairStyle: 'curly', shirt: 0x4fa8d8, pants: 0xf0ead0, trim: 0x1f2a3a, design: 4, build: [0.97, 0.96] }),
  golfer('men', 'ito', 'S. Ito', 'right', 'scrambler', { skin: 0xe0b48a, hair: 0x17110d, hairStyle: 'crop', hat: 'cap', hatColor: 0x14141c, shirt: 0x14141c, pants: 0x8a8f98, trim: 0xff6a3d, design: 2, build: [0.95, 0.94] }),
  golfer('men', 'duarte', 'R. Duarte', 'left', 'bigSwinger', { skin: 0xc08a5e, hair: 0x22170f, hairStyle: 'bun', shirt: 0xe9822b, pants: 0x2a2a35, trim: 0xffffff, legwear: 'shorts', build: [1.03, 1.14] }),
  golfer('men', 'lindqvist', 'K. Lindqvist', 'right', 'ironPlayer', { skin: 0xf3cfb0, hair: 0xe8d5a0, hairStyle: 'crop', hat: 'cap', hatColor: 0x1d3a7a, shirt: 0xf6d84e, pants: 0x1d3a7a, trim: 0x1d3a7a, design: 5, build: [1.04, 0.92] }),
  golfer('men', 'moreau', 'J. Moreau', 'right', 'puttingAce', { skin: 0xe0b48a, hair: 0x8b8b90, hairStyle: 'crop', shirt: 0x6b2f8a, pants: 0xd8d2c0, trim: 0xffffff, design: 1, build: [0.98, 1.06], shades: true }),
  // Women, style for style with the men.
  golfer('women', 'marlowe', 'E. Marlowe', 'right', 'allRounder', { skin: 0xe0b48a, hair: 0x4a2d1a, hairStyle: 'ponytail', hat: 'visor', hatColor: 0xffffff, shirt: 0xc8102e, pants: 0x1f2a3a, trim: 0xffffff, legwear: 'skirt', build: [0.97, 0.94] }),
  golfer('women', 'strand', 'A. Strand', 'right', 'longHitter', { skin: 0xf3cfb0, hair: 0xe3c178, hairStyle: 'braids', shirt: 0x1d3a7a, pants: 0xf2f2f2, trim: 0xf6d84e, legwear: 'shorts', sleeves: 'none', design: 1, build: [1.02, 0.96] }),
  golfer('women', 'adeyemi', 'N. Adeyemi', 'right', 'metronome', { skin: 0x5e3b28, hair: 0x14100e, hairStyle: 'bun', shirt: 0xf2f2f2, pants: 0x1f6b3a, trim: 0x1f6b3a, legwear: 'skirt', sleeves: 'cap', design: 3, build: [0.96, 1.0] }),
  golfer('women', 'devereux', 'C. Devereux', 'right', 'wedgeArtist', { skin: 0xf3cfb0, hair: 0x9a421c, hairStyle: 'ponytail', hat: 'cap', hatColor: 0x1f2a3a, shirt: 0x4fa8d8, pants: 0xf2f2f2, trim: 0x1f2a3a, design: 4, build: [0.95, 0.92] }),
  golfer('women', 'raghavan', 'P. Raghavan', 'right', 'scrambler', { skin: 0xc08a5e, hair: 0x17110d, hairStyle: 'braids', hat: 'cap', hatColor: 0xf2f2f2, shirt: 0x14141c, pants: 0x14141c, trim: 0xff6a3d, design: 2, build: [0.93, 0.93] }),
  golfer('women', 'kowalczyk', 'B. Kowalczyk', 'left', 'bigSwinger', { skin: 0xf3cfb0, hair: 0x7a5432, hairStyle: 'ponytail', shirt: 0xe9822b, pants: 0xf2f2f2, trim: 0x2a2a35, legwear: 'skirt', sleeves: 'none', build: [1.01, 1.03], shades: true }),
  golfer('women', 'shirakawa', 'Y. Shirakawa', 'right', 'ironPlayer', { skin: 0xe0b48a, hair: 0x17110d, hairStyle: 'crop', hat: 'cap', hatColor: 0xc8102e, shirt: 0xf6d84e, pants: 0x2a2a35, trim: 0xc8102e, legwear: 'skirt', sleeves: 'cap', design: 5, build: [0.94, 0.91] }),
  golfer('women', 'penrose', 'S. Penrose', 'right', 'puttingAce', { skin: 0x8c5a3a, hair: 0x2a1b12, hairStyle: 'curly', hat: 'visor', hatColor: 0x6b2f8a, shirt: 0x6b2f8a, pants: 0xf0ead0, trim: 0xffffff, build: [0.99, 0.98] }),
]);

/** A tour's eight golfers, its default first. */
export const tourGolfers = (tour) => GOLFERS.filter((g) => g.tour === tour);
/** The golfer a tour starts with. An unknown tour is the men's. */
export const defaultGolfer = (tour = 'men') => tourGolfers(tour)[0] || GOLFERS[0];
/** The golfer with this id, or the men's default: a saved or shared id that is not known plays as today's golfer. */
export const golferById = (id) => GOLFERS.find((g) => g.id === id) || GOLFERS[0];
