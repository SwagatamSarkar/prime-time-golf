# Prime Time Golf roadmap

Updated Dec 21, 2026. Golf goes through release 2 before tennis. This replaces the Golf section and the game order in `Prime Time finer output plan.md`; the engine and camera rules there still apply.

Order of games: golf, then tennis, then a small soccer (5v5) prototype. Baseball is parked apart from obvious bugs.

Each step ends with a hand play test. Start the next step only after it.

## Release 1: look like a game

### Step 1: fixes, figure rig, golfer (built, play test owed)
- [x] Shared figure rig in the engine (v0.10.0), copied from cricket
- [x] Golfer: address, backswing on the power bar, downswing, follow-through, reaction after each hole
- [x] "carry NaN" fixed; shot hint moved off the ball; phone layout
- [ ] Play test on a phone, then publish

### Step 2: landscape and ocean course
- [ ] Real sun shadows (golfer, flag, trees), off on the low tier
- [ ] Richer grass and water, varied trees, distant backdrop
- [ ] Ocean cliff course (inspired by Pebble Beach): sea, cliffs, carries over water

### Step 3: splash, menu, broadcast
- [ ] Splash screen with a course flyover
- [ ] Picture cards for courses and modes
- [ ] Hole intro with yardage, ball tracer, score bug
- [ ] Crowd stands and reactions, replay of great shots
- [ ] Broadcast camera that follows the ball (current view kept as Classic)

## Release 2: reasons to come back

### Step 4: Majors season
- [ ] Augusta-style course (reworked from Cedar Ridge)
- [ ] Four tournaments against computer rivals, with a leaderboard and saved progress. The fourth course is this one, alongside links, ocean and parkland
- [ ] Harder setting: gusting wind, faster greens
- [ ] Share the season and standings code with tennis's tour through the engine

### Step 5: challenges and records
- [ ] Closest to the pin, longest drive, putting contest
- [ ] Personal bests per course, longest drive, holes-in-one
- [ ] Unlocks: courses, outfits, tracer colours
- [ ] Daily round streak and a result to share

## Later, not scheduled
Caddie figure, golf glove, mountain course (Banff style), sandbelt course (Royal Melbourne style).

## Rules
- Courses are inspired by real venues: fictional names, own hole layouts, no logos.
- Code-drawn assets only.
- Golf poses, kit and club stay in this repo (`src/golfer.js`). The engine takes only what a second game needs.
- The cricket repo is not touched.
