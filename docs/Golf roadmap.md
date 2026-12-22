# Prime Time Golf roadmap

Updated Dec 22, 2026. Golf goes through release 2 before tennis. This replaces the Golf section and the game order in `Prime Time finer output plan.md`; the engine and camera rules there still apply.

Order of games: golf, then tennis, then a small soccer (5v5) prototype. Baseball is parked apart from obvious bugs.

Each step ends with a hand play test. Start the next step only after it.

## Release 1: look like a game

### Step 1: fixes, figure rig, golfer (done, published as v0.10.0)
- [x] Shared figure rig in the engine (v0.10.0), copied from cricket
- [x] Golfer: address, backswing on the power bar, downswing, follow-through, reaction after each hole
- [x] "carry NaN" fixed; shot hint moved off the ball; phone layout
- [x] Play tested on a laptop and published; a phone test is still owed

### Step 2: visuals (in progress; trees and backdrop wait on a CC0 tree pack)
- [x] Trees in front of the ball drop their foliage
- [x] Real sun shadows (golfer, flag, trees), off on the low tier
- [x] Ground: textured grass, mowing patterns, defined bunkers, moving water (CC0 textures from ambientCG)
- [x] Photographed skies per course (CC0 HDRIs from Poly Haven); the sun and fog follow the sky
- [ ] Varied trees and bushes (needs a CC0 low-poly tree pack: Kenney Nature Kit or Quaternius), distant backdrop, light by time of day
- [x] Club heads per club (driver, iron, wedge, putter) with a grip; camera smoothing independent of frame rate
- [x] Light by time of day: a round runs morning, midday, evening (warmer, lower sun, longer shadows)
- [ ] Golfer shading beyond the shadows already cast (not started)

### Step 2b: swing and putting depth (done, published as v0.11.0; tune the timing window in play)
- [x] Timed second tap for accuracy: early hooks, late slices (tune the window and curve in play)
- [x] More clubs: fairway wood, 5, 7 and 9 iron, sand wedge
- [x] Slope grid on the green (putter, G to toggle)

### Step 2c: ocean course and conditions
- [ ] Ocean cliff course (inspired by Pebble Beach): sea, cliffs, carries over water
- [ ] Morning, sunset, rain and wind variations
- [ ] 18-hole rounds mixed from three courses

### Step 3: splash, menu, broadcast (published as v0.12.0, except crowd stands and replays)
- [x] Splash screen with a course flyover
- [x] Picture cards for courses and modes
- [x] Hole intro with yardage, ball tracer, score bug
- [ ] Crowd stands and reactions, replay of great shots
- [x] Broadcast camera that follows the ball (current view kept as Classic)

## Release 2: reasons to come back

### Step 4: Majors season (published as v0.13.0, except shot shape and spin, the mountain course and engine sharing)
- [x] Augusta-style course: built as Magnolia National with its own theme (new holes, not a rework of Cedar Ridge)
- [x] Four tournaments against computer rivals, with a leaderboard and saved progress (links, parkland, desert and Magnolia; the ocean course is step 2c, not built, so the desert stands in)
- [x] Easy, Standard and Pro settings: gusting wind, faster greens, tap sweet spot
- [ ] Shot shape and spin
- [ ] Mountain valley course
- [ ] Share the season and standings code with tennis's tour through the engine

### Step 5: challenges and records (started in v0.14.0: longest drive and holes in one, plus a cricket-style splash and two-screen menu)
- [ ] Closest to the pin, longest drive, putting contest
- [x] Longest drive and holes-in-one (saved, shown on home and the round card); best round per course already existed
- [ ] Personal bests per hole
- [ ] Unlocks: courses, outfits, tracer colours
- [ ] Daily round streak and a result to share

## Later, not scheduled
Caddie figure, golf glove, walking between shots, sandbelt course (Royal Melbourne style), island-green stadium course.

## Rules
- Courses are inspired by real venues: fictional names, own hole layouts, no logos.
- Code-drawn assets, or CC0 ones (Poly Haven, ambientCG, Kenney, Quaternius) credited in `public/assets/CREDITS.md`. Keep them small for phones.
- Golf poses, kit and club stay in this repo (`src/golfer.js`). The engine takes only what a second game needs.
- The cricket repo is not touched.
