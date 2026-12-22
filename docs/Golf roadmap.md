# Prime Time Golf roadmap

Updated Dec 23, 2026. Golf goes through release 2 before tennis. This replaces the Golf section and the game order in `Prime Time finer output plan.md`; the engine and camera rules there still apply.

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

### Step 5: challenges and records (published as v0.15.0; hand play test owed)
- [x] Closest to the pin, longest drive, putting contest
- [x] Longest drive and holes-in-one (saved, shown on home and the round card); best round per course already existed
- [x] Personal bests per hole
- [x] Unlocks: Magnolia National, outfits, tracer colours (Records and unlocks screen)
- [x] Daily round streak and a result to share (text copy)

## Release 3: flagship parity with cricket
Cricket (v9.7) is the benchmark for polish, testing and reach. This list is what golf lacks against it, taken from cricket's README, `QUICKSTART.md` and `PROJECT_STATE.md`. Cricket is read, never changed. Each step ends with a hand play test, as before.

### Step 6: confidence and phones (do before more features)
- [ ] Real phone pass: touch aiming, a Hold-to-swing button that works with thumbs, portrait and landscape layouts, safe-area insets, frame rate and the 4 MB download (cricket has `tools/mobile.cjs` with bounding-box overlap checks at 844x390, 932x430 and 667x375; golf has nothing)
- [ ] Quality tiers beyond on/off shadows: Low, Standard and High, auto-picked from frame time, shown in the bug report
- [ ] Bug report: H or a button copies version, browser, window size, frame time, quality, touch or pad, plus the shot log, and a tool replays it (`bugreport` and `replay-report` in cricket)
- [ ] Pause and help panel (H): every key, the shot guide, how the timed tap works; pausing stops the sim
- [ ] First-run tutorial: aim, power, timed tap, putting, caddie, as short cards with a skip
- [ ] Settings screen: sound, music, reduced motion, camera, timed tap, difficulty, units (metres or yards), left-handed golfer, colour-blind cues
- [ ] Reduced-motion and colour-blind cues (the tap bar, the putting grid and the scorecard must not rely on colour alone)

### Step 7: automated checks like cricket's CI
- [ ] Smoke run through the splash, a hole, both cameras and a lost WebGL context (`tools/smoke.cjs`)
- [ ] Determinism check: a logged round replays to the same strokes (`tools/determinism.cjs`)
- [ ] Sim fingerprints: hashes of fixed rounds so a physics change cannot slip in unseen (`tools/fingerprints.cjs`)
- [ ] Balance run: the caddie and a scripted player on every course and difficulty, drift against a saved baseline (rivals, difficulty and club gaps)
- [ ] Emulated-iPhone pass in CI (layout, a touch round)
- [ ] Pull-request workflow running tests, build, smoke, determinism, fingerprints and phone pass; deploy only after them
- [ ] Docs like cricket's: `HANDOFF.md`, `PROJECT_STATE.md`, `QUICKSTART.md`, `docs/PLAYTEST.md` for friends, `ASSET_MANIFEST.md`, per-release hand-play lists, a banner and README screenshots made by a tool

### Step 8: input and access
- [ ] Gamepad (Xbox in Edge): aim, club, charge and tap, controller-navigable menus, button prompts
- [ ] Key remapping through an action map (keys, pad and touch feed the same actions), with the help panel showing the chosen keys
- [ ] Haptics on a phone for the strike and the cup (where the browser allows)
- [ ] Open Graph image and a proper page title, description and icon for sharing the link

### Step 9: broadcast presentation
- [ ] Crowd stands and galleries with reactions (cheer, groan, hush on a putt), and crowd sound that follows the shot
- [ ] Commentary ticker with generated lines (club, lie, wind, the putt, the rival's score), and a pre-shot caddie line
- [ ] Replays: automatic after a hole in one, an eagle, or a holed long putt; R replays the last shot; tracer replay from a second camera
- [ ] Shot-tracer graphics at the cup, a landing marker, carry and total on screen, a wind-reads overlay, and a leaderboard strip during a tournament round
- [ ] Walk between shots: the golfer and a caddie walk up, pick the club, and read the green
- [ ] Intro and result cards per tournament (venue card, line-up, trophy)
- [ ] Sound: wind, birds, water and crowd ambience per course, a swing and ball sound set, light music on the menu (all synthesised or CC0)

### Step 10: world and conditions
- [ ] Day, dusk and night per round (T key and a setting), floodlit or lit-by-the-moon holes with warm windows and landmark glows
- [ ] Weather: wind already exists; add rain (wet ball and slower grass, rain sound), fog and a morning mist, with a weather report on the hole intro
- [ ] More venues in more countries (cricket has 80 grounds): a library of fictional courses generated from a seed and a theme, with a skyline or landmark each
- [ ] The ocean cliff course, the mountain valley, the sandbelt and the island-green stadium course (from step 2c and "Later")
- [ ] Living scenery: birds, boats, aircraft or a blimp, a clubhouse, flags and bunting, other golfers in the distance
- [ ] Varied trees, bushes and a distant backdrop (waits on a CC0 tree pack), then a golfer shading pass

### Step 11: depth of play
- [ ] Shot shape and spin (draw, fade, backspin and check on the green), set by timing and a spin control
- [ ] Choice of ball, lie-dependent shots (a punch, a flop, a chip), and a pitch-mark and green-speed readout
- [ ] Practice range and putting green (cricket has nets), with hints from a coach like `nethints`
- [ ] Match play, skins, stableford and a four-ball with a rival or a friend, and a best-of series
- [ ] Longer rounds: nine and eighteen holes mixed from several courses
- [ ] Stronger rivals with habits (a bomber, a putter, a scrambler) that learn from how you play, as cricket's bowler does
- [ ] Player profile, career stats, achievements and awards, and stats for tournaments

### Step 12: reach and replay
- [ ] Share the season and standings code with tennis through the engine (needs an engine release and a tennis change)
- [ ] Save code covering the profile (records, bests, unlocks, streak), not only the season
- [ ] Optional online daily leaderboard or ghost rounds (needs a server and a privacy decision first)
- [ ] Localisation of the strings and units

## Later, not scheduled
Caddie figure, golf glove, walking between shots, sandbelt course (Royal Melbourne style), island-green stadium course.

## Rules
- Courses are inspired by real venues: fictional names, own hole layouts, no logos.
- Code-drawn assets, or CC0 ones (Poly Haven, ambientCG, Kenney, Quaternius) credited in `public/assets/CREDITS.md`. Keep them small for phones.
- Golf poses, kit and club stay in this repo (`src/golfer.js`). The engine takes only what a second game needs.
- The cricket repo is not touched.
