// Which tour and golfer the player has picked, and what their ratings read like in plain words. Pure (no three.js or DOM):
// storage is passed in. The pick is remembered per tour, so switching tours and back keeps both golfers.
import { GOLFERS, TOURS, defaultGolfer, golferById } from './field.js';

export const PICK_KEY = 'golf-golfer';

/** Accepts anything read from storage and returns { tour, men, women } with a real golfer of each tour. */
export function cleanPick(raw) {
  const o = raw && typeof raw === 'object' ? raw : {};
  const of = (tour) => (GOLFERS.some((g) => g.id === o[tour] && g.tour === tour) ? o[tour] : defaultGolfer(tour).id);
  return { tour: TOURS.includes(o.tour) ? o.tour : TOURS[0], men: of('men'), women: of('women') };
}
export const choose = (pick, id) => { const g = golferById(id); return { ...pick, tour: g.tour, [g.tour]: g.id }; };
export const picked = (pick) => golferById(pick[pick.tour]);
/** The saved pick; `urlId` (`?golfer=`) overrides it for this visit and is not saved unless the player picks again. */
export function loadPick(storage, urlId = null) {
  let raw = null;
  try { raw = JSON.parse(storage.getItem(PICK_KEY) || 'null'); } catch { /* storage may be off */ }
  const pick = cleanPick(raw);
  return GOLFERS.some((g) => g.id === urlId) ? choose(pick, urlId) : pick;
}
export function savePick(storage, pick) { try { storage.setItem(PICK_KEY, JSON.stringify(pick)); } catch { /* storage may be off */ } }

// What each rating sounds like: [a strength, a weakness].
const WORDS = {
  power: ['Hits it a long way', 'Shorter off the tee'],
  accuracy: ['Very straight hitter', 'Can spray the long shots'],
  short: ['Great touch with the wedges', 'Weak with the wedges'],
  putting: ['Deadly putter', 'Shaky putter'],
};
/** { good, bad }: a line each, from the golfer's ratings. */
export function strengths(golfer) {
  const good = [], bad = [];
  for (const [k, [up, down]] of Object.entries(WORDS)) { const v = golfer.ratings[k]; if (v > 0) good.push(up); else if (v < 0) bad.push(down); }
  return good.length || bad.length ? { good, bad } : { good: ['No weak spot'], bad: ['No standout strength'] };
}
