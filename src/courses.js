// The courses, as short descriptions of each hole. designHole() turns a description into a full hole (shapes, hills,
// trees) and always gives the same one for the same description. Holes are designed when first needed, then kept.
// legs: the line from tee to green as straight legs ({ f: share of the length, h: heading in degrees, + turns right }).
// Nothing here is a real course: it is all code, not scanned or licensed.
import { designHole } from './design.js';
import { THEMES } from './themes.js';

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
];

/** A course: { id, name, theme, holes (the descriptions), hole(i) (the designed hole, built on first use) }. */
export function createCourse(def) {
  const theme = THEMES[def.theme], cache = new Map();
  return {
    id: def.id, name: def.name, theme,
    holes: def.holes,
    hole(i) {
      if (!cache.has(i)) cache.set(i, designHole(def.holes[i], theme));
      return cache.get(i);
    },
  };
}
export const COURSES = COURSE_DEFS.map(createCourse);
export const COURSE_IDS = COURSES.map((c) => c.id);
export const courseById = (id) => COURSES.find((c) => c.id === id) || COURSES[0];
export const parOf = (course) => course.holes.reduce((n, h) => n + h.par, 0);
