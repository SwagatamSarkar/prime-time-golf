import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, courseById, parOf } from '../src/courses.js';
import { validateHole } from '../src/design.js';
import { Poly, blob, ribbon, makePath, atS } from '../src/geom.js';
import * as S from '../src/sim.js';

const rnd0 = () => 0.5;
const flatHole = (extra = {}) => ({ height: () => 0, surfaceAt: () => 'fairway', pin: [0, 9999], tee: [0, 0], ...extra });
const run = (ball, hole, wind) => { let n = 0; while ((ball.state === 'flight' || ball.state === 'roll') && n++ < 8000) S.stepBall(ball, hole, wind); return ball; };

// ---------------------------------------------------------------- geometry
test('polygons: point tests, area, and blobs and ribbons make sensible shapes', () => {
  const sq = new Poly([[0, 0], [10, 0], [10, 10], [0, 10]]);
  assert.ok(sq.contains(5, 5) && !sq.contains(11, 5) && !sq.contains(5, -1));
  assert.equal(sq.area(), 100);
  const b = blob({ c: [50, 50], rx: 10, rz: 5, rot: 0.5, seed: 3 });
  assert.ok(b.contains(50, 50) && !b.contains(80, 50) && b.area() > 100);
  const path = makePath([[0, 0], [0, 100], [30, 180]]), rib = ribbon(path, () => 10, 0, path.total);
  assert.ok(rib.poly.contains(0, 50) && !rib.poly.contains(30, 50));
  const a = atS(path, 50); assert.ok(Math.abs(a.x) < 5 && a.tz > 0.9);
  const before = atS(path, -10); assert.ok(before.z < 0);
});

// ---------------------------------------------------------------- the courses
test('ten courses of six holes, each hole is designed the same way every time', () => {
  assert.equal(COURSES.length, 10);
  for (const c of COURSES) assert.equal(c.holes.length, 6);
  assert.equal(courseById('nope').id, 'links');
  const again = courseById('desert');
  assert.equal(again.hole(2), again.hole(2));
  const a = courseById('parkland').hole(1), c2 = new (Object.getPrototypeOf(courseById('parkland')).constructor)();
  assert.ok(a.height(10, 50) === a.height(10, 50));
  assert.deepEqual(COURSES.map(parOf), [23, 23, 23, 23, 23, 23, 23, 23, 23, 23]);
});

test('every designed hole passes its checks (surfaces, slopes, trees, size)', () => {
  for (const c of COURSES) for (let i = 0; i < c.holes.length; i++) assert.deepEqual(validateHole(c.hole(i)), [], `${c.id} ${c.holes[i].name}`);
});

test('the same spec gives the same hole, another seed gives another', async () => {
  const { designHole } = await import('../src/design.js');
  const spec = COURSES[0].holes[0], th = COURSES[0].theme;
  const a = designHole(spec, th), b = designHole(spec, th), c = designHole({ ...spec, seed: spec.seed + 1 }, th);
  assert.deepEqual(a.pin, b.pin); assert.equal(a.trees.length, b.trees.length); assert.equal(a.height(12.3, 45.6), b.height(12.3, 45.6));
  assert.notDeepEqual(a.pin, c.pin);
});

test('terrain has real elevation: the green is higher or lower than the tee by about the description, and hills exist', () => {
  const drop = courseById('desert').hole(1), rise = courseById('links').hole(5);
  assert.ok(drop.height(drop.pin[0], drop.pin[1]) - drop.height(0, 0) < -8);
  assert.ok(rise.height(rise.pin[0], rise.pin[1]) - rise.height(0, 0) > 2);
  let lo = Infinity, hi = -Infinity;
  const h = courseById('parkland').hole(2);
  for (let z = 0; z < h.length; z += 5) for (let x = -40; x <= 40; x += 5) { const y = h.height(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  assert.ok(hi - lo > 3, `relief ${hi - lo}`);
});

test('surfaces on a real hole: tee, green, water, sand, trees only in the deep rough', () => {
  const h = courseById('parkland').hole(1);
  assert.equal(h.surfaceAt(0, 0), 'tee'); assert.equal(h.surfaceAt(h.pin[0], h.pin[1]), 'green');
  assert.equal(h.surfaceAt(5000, 5000), 'oob');
  const w = h.shapes.water[0].poly; assert.equal(h.surfaceAt(...centroid(w)), 'water');
  const sd = h.shapes.sand[0].poly; assert.equal(h.surfaceAt(...centroid(sd)), 'sand');
  assert.ok(h.trees.length > 50);
});
function centroid(poly) { let x = 0, z = 0; for (const p of poly.pts) { x += p[0]; z += p[1]; } return [x / poly.pts.length, z / poly.pts.length]; }

// ---------------------------------------------------------------- the ball
test('clubs go further in bag order, and more power goes further', () => {
  const d = (c, p) => S.flatShot(c, p).total, ids = S.CLUBS.map((c) => c.id);
  assert.deepEqual(ids, ['driver', 'wood', 'iron5', 'iron', 'iron9', 'wedge', 'sand', 'putter']);
  for (let i = 0; i + 1 < ids.length; i++) assert.ok(d(ids[i], 1) > d(ids[i + 1], 1), `${ids[i]} should out-hit ${ids[i + 1]}`);
  assert.ok(d('iron', 0.8) > d('iron', 0.5));
  assert.ok(d('driver', 1) > 190 && d('driver', 1) < 260);
});

test('the same shot gives the same ball; wind moves it, and downwind goes further', () => {
  const h = flatHole();
  const shoot = (wind) => { const b = S.newBall(h); S.strike(b, h, { club: 'iron', power: 0.9, aim: 0 }, rnd0); return run(b, h, wind); };
  assert.deepEqual(shoot({ x: 0, z: 0 }), shoot({ x: 0, z: 0 }));
  const calm = shoot({ x: 0, z: 0 }), tail = shoot({ x: 0, z: 6 }), head = shoot({ x: 0, z: -6 }), cross = shoot({ x: 6, z: 0 });
  assert.ok(tail.z > calm.z && calm.z > head.z);
  assert.ok(cross.x > 1);
});

test('a slope changes the shot: uphill ends shorter than downhill', () => {
  const shoot = (slope) => { const h = flatHole({ height: (x, z) => slope * z }); const b = S.newBall(h); S.strike(b, h, { club: 'iron', power: 0.9, aim: 0 }, rnd0); return Math.hypot(run(b, h).z, 0); };
  const up = shoot(0.12), level = shoot(0), down = shoot(-0.12);
  assert.ok(down > level && level > up, `${down} ${level} ${up}`);
});

test('a ball on a slope rolls downhill, a gentle slope holds it', () => {
  const roll = (g) => { const h = flatHole({ height: (x) => g * x }); const b = S.newBall(h, [0, 0]); b.state = 'roll'; for (let i = 0; i < 300; i++) S.stepBall(b, h); return b; };
  assert.equal(roll(0.1).state, 'rest');            // 0.98 m/s^2 is less than the fairway's grip
  const steep = roll(0.6);
  assert.ok(steep.x < -3, `rolled to ${steep.x}`);  // 5.9 m/s^2 beats it: down toward -x
});

test('surfaces: sand and rough take power off', () => {
  const h = flatHole(), speed = (surface) => { const b = S.newBall(h); b.surface = surface; S.strike(b, h, { club: 'iron', power: 1, aim: 0 }, rnd0); return Math.hypot(b.vx, b.vz); };
  assert.ok(speed('sand') < speed('deep') && speed('deep') < speed('rough') && speed('rough') < speed('fairway'));
});

test('a putt on a sloped green breaks downhill', () => {
  const h = flatHole({ surfaceAt: () => 'green', height: (x) => 0.04 * x });
  const b = S.newBall(h, [0, 0]); S.strike(b, h, { club: 'putter', power: 0.5, aim: 0 }, rnd0);
  run(b, h);
  assert.ok(b.x < -0.2 && b.z > 1, `${b.x} ${b.z}`);
});

test('a slow putt on the pin drops, a fast one lips out', () => {
  const g = flatHole({ surfaceAt: () => 'green', pin: [0, 5] });
  const putt = (power) => { const b = S.newBall(g, [0, 0]); S.strike(b, g, { club: 'putter', power, aim: 0 }, rnd0); return run(b, g).state; };
  assert.equal(putt(S.powerForDistance('putter', 5.4)), 'holed');
  assert.notEqual(putt(1), 'holed');
});

test('trees stop a low ball, and a high one clears them', () => {
  const tree = { x: 0, z: 45, y: 0, kind: 'pine', s: 1, r: 2.8, h: 12 };
  const h = flatHole({ trees: [tree], treesNear: () => [tree] });
  const low = S.newBall(h); S.strike(low, h, { club: 'driver', power: 0.8, aim: 0 }, rnd0); run(low, h);
  assert.ok(low.treeHits >= 1 && low.z < 80, `${low.treeHits} ${low.z}`);
  const high = S.newBall(h); S.strike(high, h, { club: 'wedge', power: 0.98, aim: 0 }, rnd0); run(high, h);
  assert.equal(high.treeHits, 0);
});

test('predictShot is the same flight as the real shot (without wind)', () => {
  const h = courseById('links').hole(0), ball = S.newBall(h);
  const p = S.predictShot(h, ball, { club: 'driver', power: 0.8, aim: 0.05 });
  const b = S.newBall(h); S.strike(b, h, { club: 'driver', power: 0.8, aim: 0.05 }, rnd0); run(b, h);
  assert.ok(Math.abs(p.end.x - b.x) < 1e-9 && Math.abs(p.end.z - b.z) < 1e-9);
  assert.ok(p.path.length > 5 && p.carry);
});

// ---------------------------------------------------------------- the round
test('water costs a stroke and puts the ball back where it was hit from', () => {
  const c = courseById('parkland'), r = S.newRound(c, 5); S.startHole(r, 1);
  const wet = [];
  for (let p = 0.4; p <= 1; p += 0.01) if (S.predictShot(S.holeOf(r), r.ball, { club: 'iron', power: p, aim: 0 }).end.state === 'water') wet.push(p);
  assert.ok(wet.length > 4, 'some iron shots end in the lake');
  const power = wet[Math.floor(wet.length / 2)]; // the middle of the range, so a little scatter still finds the water
  S.takeShot(r, { club: 'iron', power, aim: 0 });
  let ev; for (let i = 0; i < 3000 && r.phase === 'flying'; i++) ev = S.stepRound(r) || ev;
  assert.equal(r.phase, 'aim'); assert.equal(S.strokesOn(r), 2);
  assert.deepEqual([r.ball.x, r.ball.z], [0, 0]);
});

test('the caddie plays a dry, sensible shot on every hole from the tee', () => {
  for (const c of COURSES) for (let i = 0; i < 6; i++) {
    const r = S.newRound(c, 3); S.startHole(r, i);
    const cd = S.caddie(r);
    assert.ok(cd.end.state !== 'water' && cd.end.state !== 'oob', `${c.id} ${c.holes[i].name}: ${cd.end.state}`);
    assert.ok(cd.power > 0.1 && cd.power <= 1);
  }
});

function playHole(course, seed, i) {
  const r = S.newRound(course, seed); S.startHole(r, i); let g = 0;
  while (r.phase !== 'holed' && g++ < 30) { const cd = S.caddie(r); S.takeShot(r, { club: cd.club, power: cd.power, aim: cd.aim }); for (let k = 0; k < 4000 && r.phase === 'flying'; k++) S.stepRound(r); }
  return r;
}
test('the caddie finishes every hole of every course, near par on average', () => {
  let over = 0, n = 0;
  for (const c of COURSES) for (let i = 0; i < 6; i++) for (let s = 0; s < 2; s++) {
    const r = playHole(c, 100 + s * 31 + i, i);
    assert.equal(r.phase, 'holed', `${c.id} ${c.holes[i].name}`);
    assert.ok(S.cardScore(r, i) <= c.holes[i].par + S.MAX_OVER_PAR);
    over += S.cardScore(r, i) - c.holes[i].par; n++;
  }
  assert.ok(over / n > -1.2 && over / n < 1.5, `average ${over / n} over par per hole`);
});

test('a round plays out the same twice for one seed', () => {
  const c = courseById('desert'), once = () => JSON.stringify([0, 3, 4].map((i) => { const r = playHole(c, 77, i); return [r.strokes[i], r.penalties[i], r.log]; }));
  assert.equal(once(), once());
});

test('wind is seeded per hole and stays within the limit', () => {
  assert.deepEqual(S.windFor(7, 2), S.windFor(7, 2));
  assert.notDeepEqual(S.windFor(7, 2), S.windFor(7, 3));
  for (let i = 0; i < 50; i++) { const w = S.windFor(i, 1, 7); assert.ok(Math.hypot(w.x, w.z) <= 7.01); }
  assert.ok(courseById('links').theme.wind > courseById('parkland').theme.wind);
});

test('scores have names, and the card counts a pick-up at par + 4', () => {
  assert.equal(S.scoreName(1, 3), 'Hole in one!'); assert.equal(S.scoreName(3, 4), 'Birdie'); assert.equal(S.scoreName(4, 4), 'Par'); assert.equal(S.scoreName(6, 4), 'Double bogey');
  assert.equal(S.toParText(0), 'E'); assert.equal(S.toParText(3), '+3'); assert.equal(S.toParText(-2), '-2');
  const r = S.newRound(courseById('links'), 1); r.strokes[0] = 9;
  assert.equal(S.cardScore(r, 0), 4 + S.MAX_OVER_PAR);
});

test('a shot is only taken while aiming; a hole moves on only once holed', () => {
  const c = courseById('links'), r = S.newRound(c, 3);
  assert.equal(S.nextHole(r), false);
  assert.ok(S.takeShot(r, { club: 'iron', power: 0.5, aim: 0 }));
  assert.equal(S.takeShot(r, { club: 'iron', power: 0.5, aim: 0 }), false);
  r.phase = 'holed'; assert.ok(S.nextHole(r)); assert.equal(r.hole, 1);
  r.phase = 'holed'; r.hole = c.holes.length - 1; assert.ok(S.nextHole(r)); assert.equal(r.phase, 'done');
});

test('lie info: uphill and downhill are told apart', () => {
  const h = flatHole({ height: (x, z) => 0.1 * z }), b = S.newBall(h, [0, 0]);
  assert.ok(S.lieInfo(h, b, 0).along > 0.09); assert.ok(S.lieInfo(h, b, Math.PI).along < -0.09);
});

test('the sand wedge gets out of a bunker better than a wedge; other clubs are not helped', () => {
  const h = flatHole(), speed = (club, surface) => { const b = S.newBall(h); b.surface = surface; S.strike(b, h, { club, power: 1, aim: 0 }, rnd0); return Math.hypot(b.vx, b.vy, b.vz); };
  assert.ok(speed('sand', 'sand') / speed('sand', 'fairway') > 0.85);
  assert.ok(speed('wedge', 'sand') / speed('wedge', 'fairway') < 0.6);
});

test('the recommended club shortens with the distance', () => {
  const c = courseById('links'), r = S.newRound(c, 5), order = S.CLUBS.map((x) => x.id), h = S.holeOf(r), seen = [];
  for (const dist of [250, 170, 140, 110, 80, 40]) { r.ball = S.newBall(h, [h.pin[0], h.pin[1] - dist]); r.ball.surface = 'fairway'; seen.push(order.indexOf(S.recommendClub(r))); }
  for (let i = 0; i + 1 < seen.length; i++) assert.ok(seen[i] <= seen[i + 1], seen.join());
});

// ---------------------------------------------------------------- the timed tap
test('tap timing: a sweet spot in the middle, growing to +-1 at the ends', () => {
  assert.equal(S.tapTiming(0), 0); assert.equal(S.tapTiming(S.SWEET), 0); assert.equal(S.tapTiming(-S.SWEET), 0);
  assert.ok(Math.abs(S.tapTiming(1) - 1) < 1e-12 && Math.abs(S.tapTiming(-1) + 1) < 1e-12);
  assert.ok(S.tapTiming(0.5) > 0 && S.tapTiming(0.5) < S.tapTiming(0.8) && S.tapTiming(-0.5) < 0);
  assert.equal(S.tapTiming(5), 1);
});

test('timing 0 or none flies exactly as before; late slices right, early hooks left, more so when more mistimed', () => {
  const h = flatHole(), shoot = (club, timing) => { const b = S.newBall(h); S.strike(b, h, { club, power: 0.9, aim: 0, ...(timing === undefined ? {} : { timing }) }, rnd0); return run(b, h); };
  const straight = shoot('driver'), zero = shoot('driver', 0);
  assert.deepEqual([zero.x, zero.z], [straight.x, straight.z]); assert.ok(Math.abs(straight.x) < 1e-6);
  const slice = shoot('driver', 1), hook = shoot('driver', -1), mild = shoot('driver', 0.4);
  assert.ok(slice.x > 10 && hook.x < -10, `${slice.x} ${hook.x}`);
  assert.ok(Math.abs(mild.x) < Math.abs(slice.x) && mild.x > 0);
  assert.ok(Math.abs(slice.x + hook.x) < Math.abs(slice.x) * 0.1, 'symmetric');
  assert.ok(slice.z < straight.z, 'a slice loses a little distance');
});

test('the putter ignores timing, and a wedge curves less than a driver', () => {
  const h = flatHole(), g = flatHole({ surface: 'green' });
  const putt = (t) => { const b = S.newBall(g, [0, 0]); S.strike(b, g, { club: 'putter', power: 0.5, aim: 0, timing: t }, rnd0); return run(b, g); };
  assert.equal(putt(1).x, putt(0).x);
  const x = (club) => { const b = S.newBall(h); S.strike(b, h, { club, power: 0.9, aim: 0, timing: 1 }, rnd0); return run(b, h).x; };
  assert.ok(x('wedge') < x('driver'));
});

test('a timed shot is logged and replays the same', () => {
  const c = courseById('links'), once = () => { const r = S.newRound(c, 9); S.takeShot(r, { club: 'driver', power: 0.8, aim: 0, timing: 0.5 }); for (let k = 0; k < 4000 && r.phase === 'flying'; k++) S.stepRound(r); return [r.log, r.ball.x, r.ball.z]; };
  assert.deepEqual(once(), once()); assert.equal(once()[0][0].length, 5);
});

// ---------------------------------------------------------------- difficulty
test('standard difficulty is the original game: same wind, same ball', () => {
  const c = courseById('links'), a = S.newRound(c, 41), b = S.newRound(c, 41, 'standard'), z = S.newRound(c, 41, 'nope');
  assert.deepEqual(a.wind, b.wind); assert.equal(z.diff, 'standard'); assert.equal(S.gustAt(a.wind, 3, a.rules, 5), a.wind);
});

test('easy has gentler wind, pro has stronger wind with gusts, and gusts are repeatable', () => {
  const c = courseById('links'), e = S.newRound(c, 41, 'easy'), s = S.newRound(c, 41), p = S.newRound(c, 41, 'pro');
  const sp = (r) => Math.hypot(r.wind.x, r.wind.z);
  assert.ok(sp(e) <= sp(s) + 0.2 && sp(p) >= sp(s) - 0.2);
  const g1 = S.gustAt(p.wind, 2.5, p.rules, 7), g2 = S.gustAt(p.wind, 2.5, p.rules, 7);
  assert.deepEqual(g1, g2);
  let lo = Infinity, hi = 0; for (let t = 0; t < 8; t += 0.1) { const g = S.gustAt({ x: 4, z: 0 }, t, p.rules, 7); lo = Math.min(lo, Math.hypot(g.x, g.z)); hi = Math.max(hi, Math.hypot(g.x, g.z)); }
  assert.ok(hi - lo > 1, `${lo} ${hi}`);
});

test('pro greens are faster: the same putt rolls further', () => {
  const g = flatHole({ surfaceAt: () => 'green' }), roll = (rules) => { const b = S.newBall(g, [0, 0]); S.strike(b, g, { club: 'putter', power: 0.5, aim: 0 }, rnd0); let n = 0; while ((b.state === 'roll') && n++ < 8000) S.stepBall(b, g, { x: 0, z: 0 }, rules); return Math.hypot(b.x, b.z); };
  assert.ok(roll(S.DIFFS.pro) > roll(S.DIFFS.standard) * 1.2);
  assert.equal(roll(null), roll(S.DIFFS.standard));
});

test('the sweet spot is wider on easy than on pro', () => {
  assert.equal(S.tapTiming(0.18, S.DIFFS.easy.sweet), 0); assert.ok(S.tapTiming(0.18, S.DIFFS.pro.sweet) > 0);
});

test('a pro round plays out the same twice for one seed', () => {
  const c = courseById('parkland'), once = () => { const r = S.newRound(c, 12, 'pro'); for (let g = 0; g < 40 && r.phase !== 'holed'; g++) { const cd = S.caddie(r); S.takeShot(r, { club: cd.club, power: cd.power, aim: cd.aim }); for (let k = 0; k < 4000 && r.phase === 'flying'; k++) S.stepRound(r); } return JSON.stringify([r.strokes, r.penalties, r.log]); };
  assert.equal(once(), once());
});
