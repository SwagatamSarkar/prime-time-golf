// The courses, as short descriptions of each hole. designHole() turns a description into a full hole (shapes, hills,
// trees) and always gives the same one for the same description. Holes are designed when first needed, then kept.
// legs: the line from tee to green as straight legs ({ f: share of the length, h: heading in degrees, + turns right }).
// Nothing here is a real course: it is all code, not scanned or licensed.
import { forkRng } from '@prime-time/engine/core/rng.js';
import { designHole, PIN_SPOTS } from './design.js';
import { THEMES } from './themes.js';
import { WOMEN_LENGTH } from './ratings.js';

const leg = (...a) => a.map(([f, h]) => ({ f, h }));

export const COURSE_DEFS = [
  {
    id: 'links', name: 'Meridian Links', theme: 'links',
    holes: [
      { name: 'First Light', par: 4, length: 305, seed: 11, relief: 'dunes', fwBunkers: 2, waste: 1, pin: 'back' },
      { name: 'The Dune', par: 3, length: 135, seed: 12, relief: 'dunes', elev: -6, green: { size: 'small' }, greenBunkers: 4, pin: 'back' },
      { name: 'Gorse Run', par: 5, length: 470, seed: 13, legs: leg([0.55, 0], [0.45, 32]), relief: 'dunes', fwBunkers: 3, waste: 2, green: { size: 'large' } },
      { name: 'Salt Creek', par: 4, length: 290, seed: 14, relief: 'rolling', hazards: [{ type: 'creek', s: 195 }], pin: 'front' },
      { name: 'Short Burn', par: 3, length: 160, seed: 15, relief: 'rolling', hazards: [{ type: 'pond', s: 110, side: -1, rx: 22, rz: 14, gap: 3 }], green: { size: 'medium' }, pin: 'left' },
      { name: 'Home', par: 4, length: 330, seed: 16, legs: leg([0.6, 0], [0.4, -35]), relief: 'dunes', elev: 5, waste: 1, fwBunkers: 3 },
    ],
  },
  {
    id: 'parkland', name: 'Cedar Ridge', theme: 'parkland',
    holes: [
      { name: 'The Avenue', par: 4, length: 295, seed: 21, relief: 'rolling', pin: 'mid' },
      { name: 'Mirror Lake', par: 3, length: 150, seed: 22, relief: 'rolling', hazards: [{ type: 'carry', back: 98, depth: 24, wide: 36 }], green: { size: 'medium' }, pin: 'front' },
      { name: 'Triple Bend', par: 5, length: 480, seed: 23, legs: leg([0.4, 0], [0.35, -28], [0.25, 10]), relief: 'hilly', elev: 4, fwBunkers: 3, green: { size: 'large' } },
      { name: 'Island', par: 3, length: 125, seed: 24, relief: 'flat', hazards: [{ type: 'island' }], green: { size: 'small' }, greenBunkers: 2, pin: 'mid' },
      { name: 'Ridge Run', par: 4, length: 320, seed: 25, legs: leg([0.35, 0], [0.35, 28], [0.3, -5]), relief: 'hilly', hazards: [{ type: 'pond', s: 230, side: 1, rx: 24, rz: 15 }] },
      { name: 'Cedar Finish', par: 4, length: 340, seed: 26, legs: leg([0.55, 0], [0.45, 38]), relief: 'hilly', elev: -8, hazards: [{ type: 'pond', s: 255, side: -1, rx: 20, rz: 13, gap: 4 }], pin: 'right' },
    ],
  },
  {
    id: 'desert', name: 'Mesa Verde', theme: 'desert',
    holes: [
      { name: 'Cactus Alley', par: 4, length: 285, seed: 31, fw: 11.5, relief: 'rolling', waste: 2, fwBunkers: 1 },
      { name: 'The Drop', par: 3, length: 150, seed: 32, relief: 'hilly', elev: -12, greenBunkers: 3, green: { size: 'medium' }, pin: 'back' },
      { name: 'Arroyo', par: 5, length: 455, seed: 33, legs: leg([0.5, 0], [0.5, -25]), relief: 'hilly', hazards: [{ type: 'creek', s: 255, span: 90 }], waste: 2, green: { size: 'large' } },
      { name: 'Oasis', par: 3, length: 140, seed: 34, relief: 'flat', hazards: [{ type: 'carry', back: 94, depth: 22, wide: 34 }], green: { size: 'small' }, pin: 'mid' },
      { name: 'Canyon Bend', par: 4, length: 310, seed: 35, legs: leg([0.55, 0], [0.45, 45]), relief: 'hilly', elev: 7, waste: 1 },
      { name: 'Sunset', par: 4, length: 330, seed: 36, relief: 'rolling', elev: -6, hazards: [{ type: 'pond', s: 262, side: 1, rx: 20, rz: 12, gap: 4 }], waste: 1, pin: 'left' },
    ],
  },
  {
    id: 'magnolia', name: 'Magnolia National', theme: 'magnolia',
    holes: [
      { name: 'Pine Avenue', par: 4, length: 315, seed: 43, legs: leg([0.6, 0], [0.4, -9]), relief: 'hilly', elev: -6, fwBunkers: 2, pin: 'back' },
      { name: 'Azalea Bend', par: 5, length: 485, seed: 44, legs: leg([0.45, 0], [0.55, -34]), relief: 'hilly', elev: 4, hazards: [{ type: 'pond', s: 440, side: 1, rx: 22, rz: 14, gap: 3 }], green: { size: 'large' }, fwBunkers: 2 },
      { name: 'Corner Creek', par: 3, length: 155, seed: 43, relief: 'rolling', hazards: [{ type: 'carry', back: 110, depth: 26, wide: 40 }], green: { size: 'small' }, greenBunkers: 3, pin: 'front' },
      { name: 'Dogwood Rise', par: 4, length: 345, seed: 44, legs: leg([0.5, 0], [0.5, 30]), relief: 'hilly', elev: 8, hazards: [{ type: 'creek', s: 280 }], fwBunkers: 2, pin: 'mid' },
      { name: 'Twin Ponds', par: 3, length: 135, seed: 45, relief: 'rolling', hazards: [{ type: 'pond', s: 100, side: -1, rx: 20, rz: 13, gap: 3 }], green: { size: 'small' }, greenBunkers: 2, pin: 'right' },
      { name: 'Magnolia Home', par: 4, length: 360, seed: 47, legs: leg([0.4, 0], [0.35, 24], [0.25, -14]), relief: 'hilly', elev: -4, hazards: [{ type: 'pond', s: 300, side: 1, rx: 20, rz: 12, gap: 4 }], fwBunkers: 3, green: { size: 'large' } },
    ],
  },
  {
    id: 'cliffs', name: 'Sea Cliffs', theme: 'ocean',
    holes: [
      { name: 'Headland', par: 4, length: 310, seed: 51, relief: 'coast', elev: -4, fwBunkers: 2, pin: 'back' },
      { name: 'Gull Point', par: 3, length: 150, seed: 52, relief: 'coast', hazards: [{ type: 'carry', back: 110, depth: 40, wide: 50 }], green: { size: 'small' }, greenBunkers: 2, pin: 'mid' },
      { name: 'The Long Reach', par: 5, length: 480, seed: 53, legs: leg([0.5, 0], [0.5, -22]), relief: 'coast', hazards: [{ type: 'pond', s: 300, side: 1, rx: 40, rz: 24, gap: 2 }], green: { size: 'large' } },
      { name: 'Inlet', par: 4, length: 285, seed: 54, relief: 'coast', elev: -6, hazards: [{ type: 'carry', back: 190, depth: 36, wide: 44 }], pin: 'left' },
      { name: 'Lighthouse', par: 3, length: 175, seed: 55, relief: 'hilly', elev: 8, hazards: [{ type: 'pond', s: 120, side: -1, rx: 30, rz: 20, gap: 2 }], greenBunkers: 3, pin: 'left' },
      { name: 'Cliff Walk', par: 4, length: 345, seed: 56, legs: leg([0.45, 0], [0.55, 30]), relief: 'coast', hazards: [{ type: 'pond', s: 240, side: 1, rx: 36, rz: 22, gap: 2 }], fwBunkers: 2 },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Meadows', theme: 'alpine',
    holes: [
      { name: 'Valley Floor', par: 4, length: 300, seed: 61, relief: 'alpine', elev: -8, fwBunkers: 1, pin: 'mid' },
      { name: 'Glacier Drop', par: 3, length: 160, seed: 62, relief: 'rolling', elev: -12, hazards: [{ type: 'pond', s: 100, side: 1, rx: 18, rz: 12, gap: 3 }], green: { size: 'medium' }, greenBunkers: 2, pin: 'back' },
      { name: 'Switchback', par: 5, length: 470, seed: 63, legs: leg([0.35, 0], [0.35, -30], [0.3, 24]), relief: 'alpine', elev: 10, fwBunkers: 2, green: { size: 'large' } },
      { name: 'Tarn', par: 3, length: 140, seed: 64, relief: 'rolling', hazards: [{ type: 'carry', back: 96, depth: 24, wide: 34 }], green: { size: 'small' }, pin: 'mid' },
      { name: 'The Pass', par: 4, length: 330, seed: 67, legs: leg([0.5, 0], [0.5, 26]), relief: 'alpine', elev: 12, hazards: [{ type: 'creek', s: 200 }], pin: 'back' },
      { name: 'Summit Home', par: 4, length: 320, seed: 66, relief: 'alpine', elev: -10, fwBunkers: 2, green: { size: 'medium' }, pin: 'front' },
    ],
  },
  {
    id: 'cove', name: 'Palm Cove', theme: 'tropical',
    holes: [
      { name: 'Palm Landing', par: 4, length: 290, seed: 71, relief: 'flat', fwBunkers: 3, pin: 'mid' },
      { name: 'Lagoon', par: 3, length: 145, seed: 72, relief: 'flat', hazards: [{ type: 'island' }], green: { size: 'small' }, greenBunkers: 2, pin: 'mid' },
      { name: 'Coral Run', par: 5, length: 460, seed: 73, legs: leg([0.5, 0], [0.5, 28]), relief: 'rolling', hazards: [{ type: 'pond', s: 280, side: -1, rx: 30, rz: 18, gap: 3 }], fwBunkers: 3, green: { size: 'large' } },
      { name: 'Reef', par: 3, length: 130, seed: 74, relief: 'flat', hazards: [{ type: 'carry', back: 90, depth: 26, wide: 40 }], green: { size: 'small' }, pin: 'front' },
      { name: 'Trade Winds', par: 4, length: 320, seed: 77, legs: leg([0.6, 0], [0.4, -30]), relief: 'rolling', hazards: [{ type: 'pond', s: 200, side: 1, rx: 24, rz: 15, gap: 4 }], fwBunkers: 4 },
      { name: 'Sunset Cove', par: 4, length: 335, seed: 76, relief: 'rolling', hazards: [{ type: 'pond', s: 255, side: -1, rx: 26, rz: 16, gap: 3 }], greenBunkers: 2, pin: 'right' },
    ],
  },
  {
    id: 'hollow', name: 'Harvest Hollow', theme: 'autumn',
    holes: [
      { name: 'Falling Leaves', par: 4, length: 305, seed: 81, relief: 'rolling', fwBunkers: 2, pin: 'mid' },
      { name: 'Orchard', par: 3, length: 140, seed: 82, relief: 'rolling', greenBunkers: 3, green: { size: 'medium' }, pin: 'back' },
      { name: 'Hay Bale', par: 5, length: 465, seed: 83, legs: leg([0.4, 0], [0.35, 25], [0.25, -12]), relief: 'hilly', hazards: [{ type: 'pond', s: 250, side: 1, rx: 22, rz: 14, gap: 4 }], fwBunkers: 2, green: { size: 'large' } },
      { name: 'Mill Pond', par: 3, length: 150, seed: 84, relief: 'rolling', hazards: [{ type: 'carry', back: 104, depth: 24, wide: 36 }], green: { size: 'small' }, pin: 'front' },
      { name: 'Stone Wall', par: 4, length: 325, seed: 85, relief: 'hilly', elev: 6, hazards: [{ type: 'creek', s: 220 }] },
      { name: 'Harvest Home', par: 4, length: 340, seed: 87, legs: leg([0.55, 0], [0.45, -34]), relief: 'hilly', elev: -3, hazards: [{ type: 'pond', s: 255, side: -1, rx: 20, rz: 12, gap: 4 }], fwBunkers: 2 },
    ],
  },
  {
    id: 'metro', name: 'Liberty Heights', theme: 'metro',
    holes: [
      { name: 'Opening Bell', par: 4, length: 305, seed: 98, relief: 'rolling', fwBunkers: 2, pin: 'mid' },
      { name: 'Fountain Square', par: 3, length: 145, seed: 92, relief: 'flat', greenBunkers: 3, green: { size: 'medium' }, pin: 'back' },
      { name: 'Skyway', par: 5, length: 475, seed: 93, legs: leg([0.5, 0], [0.5, -24]), relief: 'flat', hazards: [{ type: 'pond', s: 250, side: 1, rx: 24, rz: 15, gap: 4 }], fwBunkers: 3, green: { size: 'large' } },
      { name: 'Reservoir', par: 3, length: 155, seed: 94, relief: 'flat', hazards: [{ type: 'carry', back: 100, depth: 24, wide: 38 }], green: { size: 'small' }, pin: 'front' },
      { name: 'Rail Yard', par: 4, length: 320, seed: 95, relief: 'rolling', hazards: [{ type: 'creek', s: 210 }], fwBunkers: 2 },
      { name: 'Last Call', par: 4, length: 345, seed: 96, legs: leg([0.55, 0], [0.45, 32]), relief: 'rolling', hazards: [{ type: 'pond', s: 255, side: -1, rx: 22, rz: 14, gap: 4 }], pin: 'right' },
    ],
  },
  {
    id: 'oldtown', name: 'Kingsbridge Old Town', theme: 'oldtown',
    holes: [
      { name: 'Market Street', par: 4, length: 290, seed: 101, legs: leg([0.6, 0], [0.4, 20]), relief: 'rolling', fwBunkers: 1, pin: 'mid' },
      { name: 'The Weir', par: 3, length: 130, seed: 102, relief: 'rolling', hazards: [{ type: 'carry', back: 88, depth: 20, wide: 30 }], green: { size: 'small' }, pin: 'front' },
      { name: 'Cathedral Close', par: 5, length: 455, seed: 103, legs: leg([0.4, 0], [0.35, -30], [0.25, 14]), relief: 'hilly', elev: 4, fwBunkers: 2, green: { size: 'large' } },
      { name: 'Old Bridge', par: 3, length: 150, seed: 104, relief: 'flat', hazards: [{ type: 'pond', s: 100, side: -1, rx: 20, rz: 13, gap: 3 }], green: { size: 'medium' }, pin: 'left' },
      { name: 'Canal Walk', par: 4, length: 310, seed: 105, legs: leg([0.5, 0], [0.5, 26]), relief: 'rolling', hazards: [{ type: 'creek', s: 200 }] },
      { name: 'Clock Tower', par: 4, length: 335, seed: 106, relief: 'hilly', elev: -5, hazards: [{ type: 'pond', s: 250, side: 1, rx: 20, rz: 12, gap: 4 }], fwBunkers: 2, pin: 'right' },
    ],
  },
];

/** A course: { id, name, theme, holes (the descriptions), hole(i) (the designed hole, built on first use) }. */
export function createCourse(def) {
  const theme = THEMES[def.theme], cache = new Map();
  return {
    id: def.id, name: def.name, theme,
    holes: def.holes,
    /** The designed hole; `pin` (one of PIN_SPOTS) overrides where the cup is. Kept per hole and pin. */
    hole(i, pin, forward = false) {
      const key = `${i}|${pin || ''}|${forward ? 'f' : ''}`;
      if (!cache.has(key)) cache.set(key, designHole(def.holes[i], theme, { pin, teeShare: forward ? WOMEN_LENGTH : 1 }));
      return cache.get(key);
    },
  };
}
export const COURSES = COURSE_DEFS.map(createCourse);
/** Where the cup is on hole `i` of a round with this seed (pure: the same seed always gives the same spot). */
export const pinSpotFor = (seed, i) => PIN_SPOTS[Math.floor(forkRng(seed >>> 0, `pin:${i}`)() * PIN_SPOTS.length)];
/** The course as played in a round with this seed: the same holes with the cup drawn from the seed, from the forward tee if asked. Give this to newRound. */
export const seededCourse = (course, seed, forward = false) => ({ ...course, hole: (i) => course.hole(i, pinSpotFor(seed, i), forward) });
export const COURSE_IDS = COURSES.map((c) => c.id);
export const courseById = (id) => COURSES.find((c) => c.id === id) || COURSES[0];
export const parOf = (course) => course.holes.reduce((n, h) => n + h.par, 0);
