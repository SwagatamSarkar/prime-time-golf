# Prime Time Golf roadmap

Updated Dec 23, 2026. Release 1.5 is done and tagged v0.21.0; golf is frozen (bug fixes only) until tennis is upgraded. Golf went through release 2 before tennis. This replaces the Golf section and the game order in `Prime Time finer output plan.md`; the engine and camera rules there still apply.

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
- [x] Ocean cliff course (inspired by Pebble Beach): sea, cliffs, carries over water (Sea Cliffs, v0.16.0; not yet in the season)
- [x] Rain, overcast and mist (look and sound only; the ball is unchanged), plus the existing morning, midday, evening and wind (published as v0.16.0)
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
- [x] Mountain valley course (Alpine Meadows, v0.16.0)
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
- [~] Phone pass: `tools/mobile.cjs` and the compact landscape and portrait layouts are done (v0.18.0; no overlaps at 844x390, 932x430, 667x375 and 390x844 in an emulator). [ ] Still owed: a real phone (touch aiming and swing feel, safe-area insets, frame rate, the 4 MB download) and the season, card and tutorial screens in landscape-short. Original item: touch aiming, a Hold-to-swing button that works with thumbs, portrait and landscape layouts, safe-area insets, frame rate and the 4 MB download (cricket has `tools/mobile.cjs` with bounding-box overlap checks at 844x390, 932x430 and 667x375; golf has nothing)
- [x] Quality tiers: Auto, Low and Standard in Settings and shown in the bug report; Auto now steps the live look down and back up from frame time (unreleased, only seen stepping down on a software renderer)
- [x] Bug report: Help > Copy bug report (version, browser, window, frame time, quality, touch or pad, errors, shot log). [x] `node tools/replay.mjs report.txt` replays a pasted report and compares the card (unreleased)
- [x] Pause and help panel (H): every key, how the timed tap works; pausing stops the sim (published as v0.16.0)
- [x] First-run tutorial: five short cards with a skip (published as v0.16.0)
- [~] Settings screen: sound and volume, reduced motion, weather, graphics, units (metres or yards), left-handed golfer and a colour-blind palette are done (v0.19.0, not yet hand-played); music is not
- [x] Reduced motion (no flyover, no effects). [x] Colour-blind cues: palette, marks on the timing and power bars, scorecard already in words, slope arrows by length (v0.19.0; no colour-blind player has tried them)

### Step 7: automated checks like cricket's CI
**Golf freezes after this step (decision Dec 22, 2026): once the CI checks below are done, no more golf features until tennis has been upgraded.** Bug fixes and the hand play test stay allowed. **Under review:** an independent review the same day (`docs/Independent review (Dec 22, 2026).md`) recommends not freezing yet; see "Release 1.5" below. The freeze stands until Sego decides.

- [x] Smoke run through the splash, a hole, a swing, both cameras and a lost and restored WebGL context (`tools/smoke.cjs`; software GL, runs clean)
- [x] Determinism check: every course and difficulty over many seeds repeats exactly, replays from a bug-report log to the same card and shots, and does not depend on order (`tools/determinism.mjs`, about 40 s, no browser)
- [x] Sim fingerprints: 68 hashes (clubs, wind, layouts, terrain, scripted rounds on every course and difficulty) against `tools/fingerprints.baseline.json`; `--update` only when play is meant to change (`tools/fingerprints.mjs`)
- [x] Balance run (`tools/balance.mjs`, baseline `tools/balance.baseline.json`, 8 rounds per cell): first findings in `docs/Balance report.md`; nothing tuned, for Sego to decide
- [x] Emulated-iPhone pass in CI (layout, a touch round): `tools/mobile.cjs` in the `phone` job; it caught a real 2 px Menu/Help overlap on Linux, now fixed
- [x] Pull-request workflow running tests, build, smoke, determinism, fingerprints and phone pass (and balance as warnings); deploy only after them
- [~] Docs like cricket's: `HANDOFF.md`, `PROJECT_STATE.md`, `QUICKSTART.md`, `docs/PLAYTEST.md` for friends, `ASSET_MANIFEST.md`, per-release hand-play lists, a banner and README screenshots made by a tool (written: HANDOFF, PROJECT_STATE, QUICKSTART, PLAYTEST, ASSET_MANIFEST, the hand-play list, `tools/shots.cjs`, `docs/Lessons learnt (golf).md`; still to do: run `tools/shots.cjs` for the README screenshots and banner after R2, so they show the final look)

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
- [ ] Dusk and night per round (T key and a setting), floodlit or lit-by-the-moon holes with warm windows and landmark glows (morning, midday and evening already run through a round)
- [~] Weather: rain, overcast and mist are in as look and sound, named on the hole intro. [ ] Rain that changes play (wet ball, slower grass, shorter roll) needs a sim change, balance run and fingerprints first
- [~] More venues (cricket has 80 grounds): ten courses now, six of them new with their own themes and backdrops (two city courses, US and European, v0.17.0). [ ] A library generated from a seed and a theme, and a landmark per hole
- [x] The ocean cliff course and the mountain valley (published as v0.16.0). [ ] The sandbelt and the island-green stadium course (from "Later")
- [~] Distant backdrops per theme (mountains, headlands, a lighthouse, islands, a barn, mesas, a clubhouse) are in. [ ] Living scenery: birds, boats, aircraft or a blimp, flags and bunting, other golfers in the distance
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

### Step 13: visual polish (the look of a broadcast)
Landing and cup effects, weather, tone mapping, a sun glow and distant backdrops are in (published as v0.16.0). What is still plain:
- [ ] Ground: grass blades near the camera with wind sway, mown-line shading that follows the slope, wet-look ground in rain, divots and ball marks, footprints in sand
- [ ] Water: a shader with reflections of the sky and the backdrop, a shoreline with foam, depth colour, and ripples where the ball crosses
- [ ] Weather: ground splashes and puddles in rain, a cloud layer that thickens, lightning, wind that bends the flag and the trees together, snow for a winter course
- [ ] Light: dusk and night with lit greens, light shafts through trees, ambient occlusion or contact shadows under trees and bunker lips, shadows for the backdrops, a time-of-day grade per course
- [ ] Post: a High tier with bloom, depth of field and a film grade (desktop only, as cricket's High tier); a cheaper Low tier that keeps the backdrops
- [ ] Trees and plants: varied, higher-detail trees, bushes and flowers (needs the CC0 tree pack), fallen leaves on the autumn course, sway in the wind
- [ ] Venue dressing: grandstands, tents, banners, scoreboards and a tower at the 18th, spectators along the ropes, a tee marker and yardage board per hole
- [ ] Golfer: more detail in the kit and face, a glove and a visor, a caddie figure, club motion blur on the swing, a wind-blown shirt
- [ ] Ball: a dimple look, a better shadow, a contact flash on the strike, a bounce trail, a roll-out line on the green
- [ ] Camera: gentle shake on a big strike, a push-in on a putt, an eagle-eye shot for replays, and a lens flare that follows the sun glow
- [ ] A look test: a frame tool like cricket's contact sheets, so each course and each weather can be compared before and after a change

## Release 1.5: make it a game (from the independent review, Dec 22, 2026; Sego's go-ahead Dec 22; R1a to R1d and R2 merged, tagged v0.21.0 on Dec 23, 2026; hand play pending)
The review's finding: the aim guide solves every shot (a scripted player that follows it scores about -1.3 on Standard and -0.9 on Pro; without it, +1.7 on Standard and +1.2 on Pro), so the Majors are easy to win and Pro is not a challenge. Its recommendation is to fix that and the swing feel before the freeze. I checked the claims that can be read from the code (a full putt is 52.6 m and the bar fills in 1.25 s; the preview runs the real physics and wind live while charging, `main.js:214`; Esc is the only cancel; `BUILD` is `0.4.0`; the phone button says "Caddie (C)"); the scores come from the review's scripted player and have not been re-run here.

Things my balance run (`docs/Balance report.md`) adds: on Pro the in-game caddie's putt power ignores the faster greens (a 1 m putt at 17% runs 5.2 m past), so a caddie-following player picks up on most Pro holes; the guide itself is right, so the review's Pro numbers stand.

### Step R1: make it a game
- [x] **Pro without the guide** (R1a): full shots show club distances only, putts show slope arrows only. Easy and Standard keep the full preview. Still to do: check the Pro rivals (about 0.6 better per round than Standard) by hand play before any tuning (review, Dec 23).
- [x] Caddie putt power allows for the green speed on Pro (R1b; a fix to advice, found by the balance run; the Pro rows of the balance baseline moved)
- [x] Putting bar scaled to the distance (R1a; a full bar is 52.6 m; a 2 m putt was a 0.25 s hold), target near two thirds. Pro changes in R1d: a few fixed ranges, because a scaled bar on Pro gives the distance away
- [x] Slide-off-to-cancel on a phone; the bar travels back down after 100%; the panel shows the caddie's power (or nothing) before you touch anything (R1a)
- [x] Check the charge loop for a phone stutter (R1a: throttled to about 15 Hz, unchanged HUD parts not rebuilt; timed only under a 6x CPU throttle, still to time on a device)
- [x] Pins drawn from the round seed (tees later); the daily round and the season draw from all ten courses (R1c; `SEASON_VERSION` 2, an old season is discarded)
- [x] Small fixes: par and hole length in portrait, "Caddie" on the phone button (R1a), `BUILD` bumped to 0.5.0 (R1c)
- [x] **R1d (Sego's answers to the Dec 23 review; merged as PR #12):** on Pro the caddie (C) picks the club only (no aim, no power mark); Pro putts use a few fixed bar ranges; Easy is the default for a player with no saved choice and has no timing tap. Not in R1: a free first water or out-of-bounds ball on Easy (needs a `sim.js` change; not chosen)
- [ ] Done when: three rounds on phone and laptop and Pro feels hard but fair

### Step R2: one visual pass, fixed scope (merges the scenery plan agreed Dec 22)
- [x] A look-test contact-sheet tool first (so every change is judged on frames): `tools/lookshots.cjs`
- [x] A low putting camera; HUD kept off the ball on a landscape phone (the phone pass checks it; the picture is shifted up 14% on short landscape screens); smaller tee markers; the camera slides sideways on a long putt so the golfer does not cover the cup
- [x] The desktop grade on Cedar Ridge (compare with `?post=0`): contrast, saturation and vignette eased; [x] a per-theme horizon colour instead of the overcast-photo fog, and less haze on backdrops in weather
- [x] Backdrops from the engine's `scenery/terrain.js` heightfields (the hills, mesas and mountains), keeping the land belt and city skylines; the coast, city and old-town courses now also have far terrain behind their drawn landmarks, and the desert ridges keep their colour
- [x] Trees: drawn in code instead of the CC0 pack (Sego, Dec 23: option 2, no asset; `src/trees.js`); the trees sway in the wind; the Kenney Nature Kit stays an option
- [x] One grandstand and gallery at the last green (`src/stand.js`); the crowd cheers when the ball drops
- [x] Open Graph tags and image; haptics on the strike and the cup (Settings toggle; Android only)
- [x] Coach line (built; Sego, Dec 23: yes; split agreed; timing left to me): a one-line message on screen, after each shot (what happened, what to try) and before a shot when the hole needs a tip. Easy: full and always on; Standard: after the shot only; Pro: off; a Settings toggle. Derived from the shot result, so no `sim.js` change. Planned after the HUD-off-the-ball check (it shares the layout work) and before the v0.21.0 tag, as its own step and PR
- [ ] Done when: before and after frames approved by eye and a real phone checked (Sego's real-phone and laptop checks are still owed)

### Conflicts and open questions for Sego
- **The freeze.** The review says do R1 and R2 before it. Step 7 is nearly done and its baselines can be re-recorded with `--update`, so doing Step 7 first costs a re-run, not rework.
- **`BUILD`: decided (Sego, Dec 22, 2026): bump it, as the review says, replacing the old rule never to bump `BUILD = '0.4.0'`.** Do it in R1 with the pins and daily-round change; it changes the daily seed and what old share links mean, so the fingerprints and the CHANGELOG say so.
- **Order.** My suggestion: merge Step 7 now, then R1, then R2, then tag v0.21.0 at the freeze.
- **After the freeze (review):** holes that force a choice (a risky carry against a safe layup). Parked by the review: gamepad, commentary, night, match play, localisation, online, and the women's game.

## Release 4 onward: flagship plan (proposed Dec 29, 2026)
Sego asked for visuals, gameplay depth, TV presentation, menus and modes, 9 and 18 hole rounds and stronger course identities. This reopens golf from its freeze. Each release ends with a hand play test on a phone and a laptop. Changes to `sim.js` or course layouts are asked about first and move the baselines in their own commit.

### A. Look close up (view only)
- [ ] Closer aim camera, so the golfer reads on screen (first slice)
- [ ] Tee furniture: real tee markers, a hole yardage board, a bag stand
- [ ] One landmark and one set of venue dressing per course (stands, tents, ropes, gallery)
- [ ] Ground and water detail near the camera

### B. Depth of play (sim change)
- [ ] Shot shape (draw, fade) and backspin, with a one-thumb control on a phone
- [ ] Lie shots: punch, flop, chip
- [ ] Scripted-player balance for each difficulty, then new baselines
- Comes before new holes, so holes can be designed around the new shots

### C. Course identity and longer rounds (sim-adjacent)
- [ ] An identity sheet per course: signature hole, hazard style, landmark, palette
- [ ] Rounds of 9 or 18 on a course's own holes. Start with Magnolia National, Meridian Links, Sea Cliffs and Cedar Ridge (12 new holes each, 48 in all). The other six stay at 6
- [ ] Records and leaderboards kept per round length; season can use 18; daily stays at 6
- [ ] Bump `BUILD`

### D. TV presentation
- [ ] Bottom score bar, golfer card, carry and ball speed, distance to pin
- [ ] Tournament leaderboard strip
- [ ] Replays for eagles, holed long putts and holes in one
- [ ] Commentary ticker (same shape as tennis `commentary.js`)
- [ ] Recorded CC0 strike, cup, crowd and ambience sounds

### E. Menus and modes
- [ ] Home picture cards and a splash in the style of the newer games
- [ ] Course picker with a card per course and a flyover
- [ ] Career: a tour calendar, past seasons, achievements
- [ ] Practice range and putting green

## Later, not scheduled
Women's game (LPGA): female golfers, an LPGA-style tour and season, women's tees and distances. Backlog, frozen with the rest until tennis is upgraded (asked Dec 22, 2026). Also: caddie figure, golf glove, walking between shots, sandbelt course (Royal Melbourne style), island-green stadium course.

## Rules
- Courses are inspired by real venues: fictional names, own hole layouts, no logos.
- Code-drawn assets, or CC0 ones (Poly Haven, ambientCG, Kenney, Quaternius) credited in `public/assets/CREDITS.md`. Keep them small for phones.
- Golf poses, kit and club stay in this repo (`src/golfer.js`). The engine takes only what a second game needs.
- The cricket repo is not touched.
