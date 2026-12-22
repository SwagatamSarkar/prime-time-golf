# Changelog

## Unreleased (becomes 0.21.0 at the freeze, after R1 and R2)
- **R1a, Pro without the guide (review: the guide solves every shot):** on Pro the white line, the landing dot and the carry dot are gone. A full shot shows the club's distance on flat ground at full power ("Driver at full power: carries 156 m, runs to 214 m"); on the green only the slope arrows are shown (the putting panel drops the slope and pin-height words). Easy and Standard keep the full preview. Done in `main.js` on `round.rules.id`; no field was added to `DIFFS` and the sim is untouched.
- **R1a, putting bar scaled to the putt (`src/swing.js`):** the bar reaches only as far as the putt needs, so the cup's distance sits near two thirds of the bar (worked out on flat green with the round's rules, so a Pro bar is shorter; slopes are left to read). A 2 m putt now has a bar of about 0.32 of full power instead of 1.0. The sim still gets a power of 0 to 1. The caddie's gold mark moves with the scale.
- **R1a, cancel and the bar:** slide the thumb (or mouse) off the swing button before letting go and the swing is cancelled (the button turns red and says "Release to cancel"; sliding back on re-arms it); Esc still cancels. The power bar now runs back down after 100% (and up again after 0%), so an overshoot can be recovered; the sweep time is unchanged (1.25 s).
- **R1a, panel before you touch anything:** the "ends ~N m at 70%" text is gone until you charge the bar (it then shows the bar's percentage) or ask the caddie ("at 81% (caddie)"); the line itself still shows a default shot.
- **R1a, phone stutter:** while the bar moves the prediction and HUD refresh about 15 times a second instead of on every 60 Hz step, and the HUD only rewrites the parts that changed (the club buttons were rebuilt on every step). `window.__golf.hudStats` counts the time spent. Measured here: about 2 ms a call on a laptop, 13 ms average and 23 ms worst with Chromium's CPU throttled 6x.
- **R1a, small fixes:** par and hole length now show in portrait (only the course name is dropped); the phone button says "Caddie" (touch screens only; the laptop keeps "Caddie (C)"); the tutorial and help mention the new cancel and the bar.
- Tests: 98 pass (7 new in `test/swing.test.js`). Determinism clean. Shot and round fingerprints unchanged (68 of 68). Build works. Smoke and the emulated phone pass are clean. The balance run was not repeated: nothing in this slice reaches the sim.
- **Not verified (R1a):** all of it on a real phone: slide-off-to-cancel with a real thumb (the 36 px slack is a guess), the bar's feel at its new speed, whether a short putt's bar now feels right, the stutter (only measured under a CPU throttle on software GL); that Pro "feels hard but fair" with no guide (the scripted balance player never used the guide); the Pro rivals' strength against a Pro player without it (they were not changed; the review says they score about 0.6 better per round than Standard).
- **Backdrops (play note: washed out, hazy):** a low belt of land and treeline just beyond the course on every land course, hiding the feet of the far shapes (not on the sea courses); the haze on backdrop shapes roughly halved and their self-light lowered from 0.34 to 0.22 so they keep some contrast.
- **Splash (play note: the opening cutscene looked fully washed out):** the full-screen dark veil is gone (the same frame without it was vivid); a small soft scrim behind the title replaces it, with a stronger text shadow.
- **Phone layout:** Menu and Help are now one flex row with a gap, so "Quit round?" or a wider font cannot make them overlap (the CI phone pass found a 2 px overlap on Linux).
- **Step 7, automated checks (no change to play):** `tools/smoke.cjs`, `tools/determinism.mjs` (360 rounds over every course and difficulty, replayed from bug-report logs, order-independent), `tools/fingerprints.mjs` (68 hashes, baseline in `tools/fingerprints.baseline.json`), `tools/balance.mjs` (a caddie player and a human-like player on every course and difficulty, and the Majors rivals; baseline in `tools/balance.baseline.json`; first report in `docs/Balance report.md`, nothing tuned), `tools/shots.cjs` (README screenshots and banner), a shared `tools/lib/scripted.mjs`. `checks.yml` now runs test, sim, browser (smoke), phone and balance (warnings only) and `pages.yml` deploys after it. Playwright is installed in CI with `--no-save`, not as a dependency.
- **Docs:** QUICKSTART, PROJECT_STATE, HANDOFF, ASSET_MANIFEST (with `test/assets.test.js`), `docs/PLAYTEST.md`, `docs/HANDPLAY_v0.20.md`, `docs/Lessons learnt (golf).md`, and the independent review saved in `docs/`. The roadmap gains a proposed Release 1.5 (R1 and R2) and the freeze is marked under review. LPGA is in the backlog.
- **Found, not fixed:** on Pro the in-game caddie's putt power ignores the faster greens (a 1 m putt at 17% rolls 5.2 m past); the independent review's findings (the aim guide solves every shot, the putting bar, cancel on a phone) are planned as R1.
- Tests: 91 pass. Build works. CI: all jobs pass on the Step 7 PR.
- **Not verified:** everything visual on a real GPU and phone (the backdrop belt, the splash, the layout fix were seen on software GL only); the balance run's "human" player is an invented stand-in, not a measured one; the balance numbers come from 8 rounds a cell.
- **Not done:** `tools/shots.cjs` has not been run, so the README screenshots are the old ones; the version number is still 0.20.0 until the tag.

## 0.20.0: visual polish from the cricket game, finishing step 6 (engine v0.10.0)
- **Backdrops (play note: silhouettes, washed out):** every backdrop shape is now faceted (flat shading) with a floor of self-light so faces turned away from the sun no longer go black, a lit gradient up each shape, and haze that gathers at its foot (aerial perspective, as in cricket's scenery). Skyline towers, old-town houses, the church and the clubhouses have rows of windows (a procedural pattern in the shader, no texture files). The whole-shape haze is weaker than before (it was what washed them out).
- **Screen finish (cricket's post chain, from the engine's `render/post.js`):** HDR scene, a light bloom, then contrast 1.06, saturation 1.14 and a vignette before the tone map. Standard tier on a desktop only (not phones, not Low); `?post=0` turns it off. The post chain draws at no more than 1x pixel ratio, as in cricket, so a retina screen is a little softer than with it off.
- **Rim light:** cricket's soft warm light from beyond the golfer toward the camera, outlining the golfer and the ball line (no shadow). Standard tier only.
- **Sky:** the drawn sky (blue gradient, drifting clouds) is now blended at 40% over the photographed sky instead of being hidden, so the clouds from 0.19.0 are visible on every course and the grey overcast photos pick up some colour. The photos themselves are still overcast; a clearer sky needs a new CC0 picture.
- **Auto quality:** with Graphics on Auto (and no `?quality=`), a smoothed frame time over 20 ms for 4 s steps the live look down (no shadows, no screen finish, lower pixel ratio) and one step back up if it runs under 13 ms for 30 s (engine `autoStep`). The page's own tier is the ceiling. The bug report now shows the live tier and the changes. Settings shows the live tier.
- **Help panel:** the Resume row stays at the bottom of the panel when it scrolls (short landscape).
- **Bug-report replay:** `node tools/replay.mjs report.txt` (or `pbpaste | node tools/replay.mjs -`) reads a pasted report (including chat-mangled text), replays its shots through the sim (`src/replay.js`) and says whether the card matches the one the browser recorded. Rounds only; challenge reports are refused.
- Tests: 88 pass (replay, flyover glide, life, units). Build works. The phone pass (`tools/mobile.cjs`, 844x390, 932x430, 667x375, 390x844) reports no problems, in an emulator.
- **Checked:** screenshots in desktop Chromium (software GL) of the alpine, metro and old-town backdrops before and after; the help panel at 667x375; auto quality stepping down on the slow software renderer.
- **Not verified:** all of it on a real GPU and a real phone (the post chain and rim light were only seen on a software renderer, so the look and the cost are unknown); every course and weather with the new grade (I looked at three courses in clear weather); how the grade looks on the ocean and desert courses; auto quality stepping back up (it only ran down).
- **Not done:** the splash still pauses briefly when it builds the next hole; the photographed skies are still overcast; the colour-blind palette has had no colour-blind tester.

## 0.19.0: colour-blind cues, yards, left-handed golfer, a living sky, a smoother flyover (engine v0.10.0)
- Settings: **Distances** (Metres or Yards) and **Golfer** (Right-handed or Left-handed). Yards also switches the wind to mph. Only the display changes: the sim, saved records and challenge scores stay in metres, and unlock texts and challenge results convert when shown (`src/units.js`, `test/units.test.js`).
- A left-handed golfer is the mirror image of the right-hander across the aim line and stands on the other side of the ball. The swing, the ball flight and the hook and slice do not change. The hole-out reaction is not mirrored.
- **Colour-blind cues:** Settings has a colour-blind palette (blue and orange in place of green and red on the power bar and timing bar). Without it the timing bar now also has two white marks at the edges of the sweet zone and a "sweet" label, and the power bar has quarter ticks, so neither relies on colour. The tutorial says a longer putting arrow means a steeper slope (that was already true of the arrows' length; the cue is now stated).
- **Scenery:** clouds drift 2 to 6 m/s whatever the frame rate (they crawled before). The flag is now a rippling cloth whose wave grows with the wind. Now and then a flock of nine birds crosses the sky, and a far-off plane with a contrail passes about once a minute or two (`src/life.js`; hidden in rain and with reduced motion). Looks only.
- **Smoother flyover:** the splash and the hole intro rode the raw ground height under the camera, so every hump jolted it. The camera now follows a smoothed ground level (half the average, half the highest ground along the path), and the splash glides to each pose instead of jumping. A test checks that height steps stay small on every hole. The splash still pauses briefly when it builds the next hole (every 26 s).
- Challenge blurbs now read "from 60 m to 150 m" so the unit follows the setting.
- Checked: `npm test` (85 pass), `npm run build`, and screenshots in desktop Chromium of both hands in yards mode, the colour-blind timing bar, and a bird flock and contrail placed in view.
- **Not verified:** how the flyover feels (only tested by numbers: the height steps are small; I did not watch it move); how often birds and planes appear and how they look at normal distance; the colour-blind palette with a real colour-blind player or a simulator; a real phone; left-handed in every pose (backswing top, follow-through, putting) and on slopes, only the address pose was seen; the season, card and challenge screens in yards; a shared challenge text sent in yards (it uses the sender's setting).
- **Still not done in step 6:** frame-rate-based auto quality, a sticky Resume on the help panel in short landscape, the tool that replays a pasted bug report, and a real-phone test.

## 0.18.0: phone layout pass, lit backdrops, Menu button fix (engine v0.10.0)
- Phone layout (`index.html`): a compact layout for short landscape screens (`max-height: 480px`): the club row (short names) sits between the Caddie and swing buttons, the power and timing bars and the minimap clear the side controls, Menu and Help are thumb-sized (36 px tall) and the minimap sits below the wind readout. Portrait: the info bar is slightly smaller, the club row sits above Menu and Help. On the setup screen the Tee off and Back buttons stay at the bottom while the course list scrolls.
- `tools/mobile.cjs` now counts only real problems (menu panels scroll, so only sideways overflow counts there; the setup actions must show without scrolling). Last run, 844x390, 932x430, 667x375 and 390x844: no overlaps, no small targets, no errors. It checks boxes, not feel.
- Backdrops are lit (Lambert, fog off) like cricket's scenery, with a small emissive lift, so towers, roofs, mountains and mesas shade with the sun instead of reading as flat pale silhouettes. Skyline glass colours lightened to suit.
- Fixed: the Menu button turned dark text on a dark background after the first click ("Quit round?"). It is now dark text on yellow.
- The home screen flies over Kingsbridge Old Town (not Sea Cliffs) and the splash over Palm Cove, so the README's first two screenshots differ; both retaken.
- **Not verified:** any of this on a real phone (touch, notches and safe-area insets, frame rate); landscape-short layout with a tutorial card or the season screens open; the lit backdrops on every course and weather; the old town and skyline play balance and look on a real GPU.
- **Not done in step 6:** colour-blind cues, units in yards, left-handed golfer, frame-rate-based auto quality, the tool that replays a pasted bug report, and a real-phone test.

## 0.17.0: two city courses, backdrops ahead, less haze, phone-pass tool (engine v0.10.0)
- Two city courses, taking the count to ten: Liberty Heights (US downtown park: wide avenues, reservoir lakes, a glass skyline with a needle tower and a stadium) and Kingsbridge Old Town (European: narrower and hedged, a canal, crowded pitched roofs, a twin-towered church, a clock tower and a castle on a hill). Two new themes (`metro`, `oldtown`) and two new backdrops (`skyline`, `oldtown`). Every hole passes the validator, each course is par 23. The daily round and the season are unchanged.
- Backdrop landmarks (lighthouse, clubhouse, barn, volcanoes, the two new towns) now stand ahead of the golfer, where the camera looks (every hole runs toward +z), instead of at a random angle that was often behind you.
- Less haze: far scenery is tinted less toward the fog colour on clear days (more in mist and rain), and the fog starts further out (near x1.15, far x1.45). Look only.
- The splash flies over Palm Cove and the home screen over Kingsbridge Old Town, so the two no longer show the same course; the splash overlay is lighter. Setup and challenges still follow the chosen course. README screenshots retaken. The home tagline said "Four courses"; it now says ten.
- Phone pass begun: `tools/mobile.cjs` (touch phone at 844x390, 932x430, 667x375 and 390x844; walks the menus, starts a round, checks panels and in-play controls are on screen and do not overlap, and tap-target size). First run found 98 problems, most of them control overlaps and small buttons in landscape on the smallest phone and clipped menus in portrait; not yet fixed. Fixed so far: `viewport-fit=cover`, `overscroll-behavior: none`, canvas `touch-action: none`, menu `touch-action: pan-y`.

## 0.16.0: step 6 begins (confidence), four new courses, landing effects, weather, lighting, backdrops (engine v0.10.0)
- Four new courses with their own themes (`src/themes.js`, `src/courses.js`): Sea Cliffs (coastal, sea on the horizon, carries over inlets, a lighthouse), Alpine Meadows (mountain valley, dark pines, glacier ponds, big drops), Palm Cove (tropical, palms, lagoons, an island green) and Harvest Hollow (autumn, orange maples). Every hole passes the hole validator. The first four courses are unchanged; the daily round still draws from them (`seed % 4`) so past daily links keep their course. The season is unchanged (the desert still stands in for the ocean course; Sea Cliffs is not in it).
- Landing and cup effects (`src/fx.js`, pure and tested; drawn by `buildFxView`): sand kicked up when a ball lands in a bunker, grass flecks, dust in the rough, a water splash with a ripple (the ball is hidden a moment, then reappears at the drop), a gold sparkle burst and ripple when the ball drops in the cup, the ball sinking into the hole, and the flag shaking. A ball at rest in sand sits a little lower. Off under reduced motion.
- Weather (`src/weather.js`): clear, overcast, mist and rain, picked from the round's seed on Auto or chosen in Settings (`?weather=rain` also works). It changes the light, the haze and the sky (any weather but clear uses a flat grey sky, not the sky picture), adds rain streaks around the camera and a rain sound. It does not change the ball: rain does not make the grass slower, so a round plays the same in any weather. The hole intro names the weather.
- Lighting: filmic tone mapping on Standard (not Low), soft shadow edges, a sun glow that shows when the camera looks toward the sun, and a light vignette.
- Venue backdrops (`src/backdrop.js`): distant scenery per theme, code-drawn and tinted toward the fog: a snow-capped mountain range, headlands and a lighthouse, volcano and islands, hills with a barn or spire, mesas, a clubhouse with a flagpole.
- Help and pause (H or the ? Help button): every key, how the timed tap works, a Resume button; the game pauses. "Copy bug report" copies the version, browser, window, frame time, quality, touch or pad, course, seed, errors and the shot log (the engine's `createBugReport`; `noteError` collects errors).
- First-run tutorial: five cards on the first round (aim, club, power, timed tap, putting), skippable, shown again from Help or Settings.
- Settings (home > Settings): sound on or off and volume, reduced motion (no hole flyover, no effects, still splash), weather, graphics (Auto, Low, Standard; applies on reload). Saved as `golf-settings`.
- Holing out now always gets a reaction (`reactionPose` in `src/golfer.js`): birdie or better hops with both arms pumping overhead, par and bogey raise one arm in a wave with a small hop, a double bogey or worse hangs the head. The golfer now faces the camera, and the holed camera is closer and aimed so the golfer sits under the score toast.
- A small clubhouse with a flagpole now stands far out in every backdrop (Magnolia keeps its larger one).
- Tests: `fx.test.js`, `weather.test.js` (82 in all). The course tests now expect eight courses.
- **Not verified:** any of this on a real phone (touch, frame rate, the new download); how rain, tone mapping and the sun glow look on a real GPU and a real display (checked in a software-rendered headless browser only, and not every course in every weather); the rain sound (never heard); whether the backdrops sit right on every hole and camera (only the first hole of each course was looked at); the new courses' play balance (the caddie plays every hole dry from the tee, nothing more); Auto graphics does not adapt to frame rate; the bug report was copied once in a headless browser and the tool that replays a report is not built.
- **Not done in step 6:** the phone pass and its tool (no `tools/mobile.cjs`, no overlap checks, no portrait layout), colour-blind cues, left-handed golfer, units in yards, automatic quality tiers from frame time.


## 0.15.0: challenges, records and unlocks (rest of step 5; engine v0.10.0)
- Challenges (home > Challenges): closest to the pin (five approach shots from about 60 to 150 m, lowest total distance, water and out of bounds count 40 m), longest drive (three drives on the course's longest holes, the longest counts, water and out of bounds count 0) and a putting contest (five putts from 2 to 12 m, holed 3 points, a leave within 1 m 1 point). One swing per attempt, a result card per attempt, a best kept per challenge and course. Attempts are planned from a seed (`src/challenges.js`, pure and tested); the putting contest locks the putter and the drive contest the driver.
- Personal bests per hole (`★` on the round card when a hole improved), best round per course (as before), longest drive, holes in one.
- Daily streak: finishing the daily round on consecutive days builds a streak, shown on home and on the card; a gap starts it again.
- Unlocks (`src/records.js`): outfits (Navy, Tour white, Sunset, Champion green, Midnight), ball tracer colours (Yellow, Cyan, White, Gold) and Magnolia National (finish 2 rounds or tournaments). Home > Records and unlocks shows the profile, what each unlock needs, and lets you pick. Players with a saved best or season before this release start with Magnolia open.
- Shareable result: "Copy result" on round and challenge cards copies a short text (course, score, a square per hole, the streak, the link).
- In-game buttons now follow the game: the swing button reads Hold to swing, Release to set power, Tap now!, Ball in flight, Tap to skip intro, Next hole or Finish round; club and caddie buttons dim and disable while a swing or flight is under way; a new Menu button (two clicks, "Quit round?") leaves a round or challenge. The state table allows leaving to the menu from any playing state.
- The profile is one key, `golf-profile-v1`; `golf-records-v1` from the earlier unreleased build is read once and kept.
- **Not verified:** a hole in one, a won tournament and a finished season (so those unlocks and the streak across real days have only unit tests); the challenge distances and scoring (set by eye; the pin contest felt hard with a rough scripted player); the contests and new screens on a real phone and in portrait; outfit colours at evening light.
- **Not done:** the profile is not in a save code (it lives in this browser only); no challenge sharing by seed; the roadmap's Release 3 (parity with cricket) is planned, not started.


## 0.14.0: splash, home screen, records (step 5 begins; engine v0.10.0)
- Splash screen like cricket's: the title builds letter by letter over the course flyover, a line and tagline draw in, a bar fills, then "Press any key or click" (or "Tap to start" on touch) opens the menu. The game version shows at the bottom (`__APP_VERSION__`, read from `package.json` in `vite.config.js`). Reduced-motion users get no animation.
- The menu is now two screens: a home screen (New round, Daily round, Majors season, difficulty, timed tap, camera, how to play) and a course picker with a Tee off button. Returning from a round or tournament lands on home. A shared link still starts straight from the New round button.
- README rewritten in the shape of cricket's (screenshots, highlights, modes, courses, controls, run from source, code map, docs, not yet checked).
- Records, first part of step 5: longest drive (driver shots, metres from where it was hit to where it rests) and holes in one, saved as `golf-records-v1`, shown on the home screen and the round card, with a "new best" mark on the card.
- **Not verified:** the splash and menus on a real phone and in portrait; reduced-motion; the records beyond one scripted drive (a hole in one has not been triggered, and the drive counts roll after a bounce, by design); the bar is a timed intro, not a real load meter.
- **Not done in step 5:** closest to the pin, putting contest, personal best per hole, unlocks, daily streak, shareable result.

## 0.13.0: Majors season (step 4; engine v0.10.0)
- Majors season: four tournaments (Links Open, Parkland Classic, Desert Invitational, Magnolia Championship), one per course, against seven computer rivals (`src/season.js`). You play your six holes; the rivals' rounds are settled from their skill, seeded so a season always plays out the same way and the rivals face the same wind as you. A leaderboard ranks all eight (ties share places and points), finishing places pay points (100 down to 10), and the points add up in season standings. Progress is saved (`golf-season-v1`), and a season can be moved to another device as a save code (`golfseason.…`, using the engine's `savecode`; "Copy save code" and "Load a code" on the season screen). Only your strokes are saved; the rest is replayed from the seed on load, so a forged code cannot invent results.
- Difficulty: Easy, Standard (the original game) and Pro, chosen on the menu and used by new rounds and the season. Easy has gentler wind and a wider sweet spot on the tap bar; Pro has stronger, gusting wind, faster greens and a narrower sweet spot. Share links carry a non-standard difficulty. Daily rounds are always Standard.
- A fourth course, Magnolia National (a manicured championship parkland: tall pines, flowering azalea bushes, white sand, water at the greens, and hills), with its own Championship theme. Its holes are new, not a copy of Cedar Ridge.
- The in-game HUD is now hidden on the season and result screens.
- **Not verified:** whether the rivals are the right strength (their skill spread was set by eye so that a casual player lands mid-table; the real test is play), the feel of Easy and Pro, how Magnolia National plays and looks beyond screenshots of its menu card and the caddie playing every hole, and everything on a real phone.
- **Not done in step 4:** shot shape and spin, the mountain valley course, an ocean course (the season uses the desert in its place), and sharing the season and standings code with tennis through the engine (no engine change was made; the season code lives in this repo for now).

## 0.12.0: splash, menu, broadcast (step 3; engine v0.10.0)
- Splash: the menu now flies a camera over the chosen course (each of its holes in turn) behind the panel (`src/flyover.js`). Course cards have a top-down picture drawn from the hole's painted ground, and the modes are cards with a line of explanation. The how-to text folds away; the game's HUD is hidden in the menu. The menu scrolls on small screens.
- Hole intro: each hole opens with a 4 s flight from the green back to the tee, with the hole name, par, length and wind; any tap or key skips it. The aim guide is hidden meanwhile.
- Score bug: the top-left panel is now a broadcast-style strip (hole number, name, course, par, length, stroke, round to par).
- Ball tracer: a trail of red beads follows the ball in flight and after it lands, until the next shot (`buildTracer` in `src/view.js`).
- Broadcast camera (default): while the ball is in the air a camera behind the tee follows it on a lens that zooms to keep it a steady size; at the first bounce it cuts to a camera ahead of the landing and watches the ball roll (`src/broadcast.js`). The old chase view is kept as Classic. Menu button "Camera" or V switches, saved as `golf-cam`.
- Trees: foliage has a little self-light, so the shaded side of a crown is green instead of near black (most visible on the parkland course). New trees and bushes are still waiting on a CC0 tree pack.
- The land beyond the painted ground is now filled in the theme's `outer` colour (the colour was defined but never used), which removes a white patch at the horizon.
- **Not verified:** the foliage brightness on other courses and at evening light; how the broadcast camera feels in real play (the cut, the zoom speed, the landing camera distance were set by eye; checked from burst frames in a headless browser only), and on a phone; how the intro and tracer look and run on a phone; the tracer colour is fixed (unlockable colours come with step 5); how the flyover looks and runs on a phone (it builds a hole for the menu, so the first load costs a little more); real touch.

## 0.11.0: swing depth (step 2b; engine v0.10.0)
- A full bag: driver, fairway wood, 5, 7 and 9 iron, wedge, sand wedge and putter (`src/sim.js`). The sand wedge gets most of its power out of a bunker. The recommended club and the caddie use the whole bag. Buttons use short labels on phones.
- The ball flights of the old clubs are unchanged; the 7 iron keeps the id `iron`.
- Timed second tap: after you set the power a marker sweeps a bar for 1.1 s; tap as it crosses the green middle for a straight shot, early for a hook, late for a slice (`tapTiming`, `shot.timing` in `src/sim.js`; the sideways turn is in flight only). No tap counts as the latest. Putts are not timed. Menu button "Timed tap" turns it off (saved as `golf-timed`). Shots with no timing fly exactly as before; the log gets a fifth value only when a shot was timed.
- The swing button keeps a fixed width, so the thumb stays on it when its label changes to "Tap now!".
- Fixed: the shadow filter was `PCFSoftShadowMap`, which three.js has removed; it now asks for `PCFShadowMap` (what it was already falling back to).
- Putting grid: with the putter, flat arrows on the green point the way a ball rolls, longer and warmer where it is steeper (`src/slopegrid.js`). G turns it off and on.
- **Not verified:** whether the grid is clear enough on a phone and on very lumpy greens (a few arrows sit low in the ground); the feel of the timing window (1.1 s, sweet spot 14%) and how big the curve is; both were set by eye. Headless browser runs only; no real touch.
- **Not verified:** how the bag feels to play on a phone; the distance gaps between clubs were set by eye, not tuned in play.

## 0.10.0: shadows, ground, sky, clubs (engine v0.10.0)
- Trees between the camera and the ball drop their foliage and keep their trunks (`src/sightline.js`).
- Roadmap: visuals first, then swing depth.
- Real sun shadows from golfer, club, flag and trees onto the ground, in a box that follows the ball; off on the low quality tier.
- Ground detail: tiled CC0 grass, earth and sand textures (ambientCG) over the painted course, masked so greens stay smooth; shaded bunker lips; sliding ripples on the water.
- A photographed CC0 sky per course (Poly Haven); shadow direction and fog colour are read from it. The drawn sky is the fallback.
- Third-party assets now allowed if CC0 (CLAUDE.md rule 3); sources in `public/assets/CREDITS.md`. Adds about 4 MB to the site, the skies loading per course.
- Club heads for driver, iron, wedge and putter, and a grip; the camera eases the same at any frame rate (`src/smooth.js`).
- Time of day: holes go from morning through midday to evening, with a warmer, lower sun and longer shadows (`src/daylight.js`). `?time=morning|midday|evening` previews it. The sky picture itself does not change with the hour.
- **Not verified:** how the camera feels on a device; that the shadow direction matches the sun in the sky picture; water motion (stills only); phone frame rate and download time; shadow cost on slow devices. Checked in a desktop headless browser (software GL) only.

## 0.9.0: a golfer
- A golfer on the engine's figure rig (`src/golfer.js`, needs engine 0.10.0): address, backswing that follows the power bar, downswing, follow-through, and a reaction when the hole is finished. The ball is now struck 0.22 s after release, at impact; the sim is unchanged.
- Fixed: the shot hint read "carry NaN".
- The shot hint moved to the top left, so it no longer sits over the ball; narrow screens get a smaller map and stacked controls.
- **Not verified:** how the swing looks in motion on a real device, touch, frame rate.

## 0.8.1: figure-size report (camera standard, phase 1)
- New `test/figuresize.test.js`: prints how tall a golfer would appear (px at 1080p, 16:9 and portrait) for each camera framing, against cricket's Broadcast figure (110 to 130 px). Report only; `CAP` is `Infinity` until set by eye. **No game change, `main.js` untouched.**
- Golf has no named shots and no golfer figure, so the framings (aim, first frame, flight, holed, menu) are copied by hand from the camera code in `src/main.js` and the subject is a 1.8 m golfer standing at the ball or the pin. If the camera code changes, the test's `FRAMINGS` must be updated by hand.
- Pinned to engine v0.9.0 (`camera/figuresize.js`); the test now runs.
- **Not verified:** run against the tagged engine v0.9.0; the framings are flat-ground approximations (the camera also eases and is lifted above the terrain), and the lens uses the 85 degree horizontal setting with its 40 to 70 degree vertical limits, which is why portrait shows larger than 16:9 (the limit caps the lens).

## 0.8.0: own repo
- Golf moved out of the monorepo into this repo. It depends on `@prime-time/engine` v0.8.0 (git tag) and publishes alone to GitHub Pages. **No game change.**
- **Not verified:** the live site on a real browser, audio, a real GPU and touch devices.

# Earlier history (shared monorepo changelog; entries for other games included)


## 0.8.0: cricket brought up to v9.7.0
- `games/cricket` moves from v9.2.0 to v9.7.0 (polish parts one to three: ball look, whites and kits, floodlight shadows, secondary motion, screen finish, flags and bunting, tower lights, city glow, light beams, ball-tracking line, colour-blind cues, simguard, non-striker side). Done as a three-way merge (v9.2.0 base, this fork, v9.7.0) so the engine binders were kept; the standalone cricket repo was only read, never changed.
- **Engine changes (ports of upstream display changes):** `render/fxclock.js` `scaleProfile` (Reduced motion now turns hit-stop, slow motion, shake and punch fully off); `render/fxrender.js`, `render/glguard.js` (`createRenderer`), `render/post.js` (split-tone grade, depth of field); `scenery/backdrop.js`, `cities.js`, `skylife.js` (warm windows, floodlit landmarks, tower lights, city glow); `stadium/grounddress.js` and `stadium/stadium.js` (rim flags, light beams). The cricket binder `render/connect.js` gained `grassProfile` and `SIX_NUDGE`.
- Tests: engine 23, cricket 742 (the upstream suite is 755; 13 of its tests are the engine-owned `frame_pacing`, `layout`, `safe` and `turf` files that already live in `packages/engine/test`), template 2, golf 27, baseball 19, tennis 37. `npm run site` builds.
- **Not verified:** the cricket smoke, determinism and fingerprint tools (browser, not run); how the new looks render here (the engine ports are text merges, so a stadium or backdrop frame should be compared by eye with the standalone build); the engine test count was not raised for the new engine code.

## 0.7.1: one GitHub Pages site for every game
- `npm run site` builds every game and `scripts/assemble-site.mjs` puts them in `site/<game>/` with a landing page; `pages.yml` now publishes `site/` instead of the cricket build. The result is `https://<user>.github.io/<repo>/` with `/tennis/`, `/baseball/`, `/golf/` beside it.
- New games are one line in the `GAMES` list of the script. Cricket is only linked from the landing page (it keeps its own repo and site); remove its `url` and add a build to publish a copy here instead.
- `checks.yml` runs the tests and `npm run build:all`, so a game that does not build fails the check before deploy. The cricket-only browser jobs (smoke run, determinism, balance) and the "skip the browser checks" option are removed from the workflows; the cricket tools stay in `games/cricket/tools` and can be run by hand. Cricket's unit tests still run.
- New: `DEPLOY.md`, the deployment plan, and `CLAUDE.md`, the repo rules and commands for Claude Code sessions.
- Games already use relative asset paths and per-game storage keys (`tennis-*`, `baseball-*`, `cricket-*`), so they do not clash on one site. New games must prefix their keys.
- **No engine or game change.**

## 0.7.0: Tennis doubles, Grand Slam tour, two players, challenges
- **Doubles:** you and an AI partner against two AI players. Exactly one human; the partner and both opponents are AI. Four figures on court, wide doubles alleys, serve rotation across all four players, the server's partner at the net, partners kept apart, partner kit matches the team leader, names merged on the score bug (e.g. FER/MOR). You can take a ball off your partner by getting to it before they swing.
- **Two human players** on one keyboard (singles only): P1 WASD with F G H T Y and X, P2 arrows with J K L I O and Enter, one shared camera, gold and cyan rings under the players.
- **Line-call challenges:** 3 per set. Close calls (within 0.3 m of a line) can be wrong. Press X (Enter for P2) after a call to review it: slow-motion replay, a ball-mark graphic with millimetres and an IN or OUT verdict. An overturn is free, a wrong challenge costs one. Overturned faults replay the serve, overturned out calls give the point or a replay, overturned aces and winners are handled. The AI challenges too. A CHALLENGES row sits on the score bug.
- **Grand Slam tour** (`src/tour.js`, pure and tested): a calendar year of four slams, each an 8-player draw (quarter-final, semi-final, final) in your draw, seeded by points. You play your own matches, the rest are settled from ratings with a seeded RNG. Points 180 / 360 / 720 / 1300 carry over, losing plays out the slam, season table and summary (calendar slam, year-end No. 1). Progress is saved in localStorage.
- Menu: match type select (singles, doubles, two players) with partner and second opponent pickers, and a Grand Slam tour button. Tests: tennis 37.
- **No engine change.**
- **Not verified:** audio, a real GPU, how any of it feels to a person (play was driven by scripts through key events), touch devices, the browser announcer voice. Share links do not carry the doubles line-up. The challenge rate is a little high (about 2 per match) and has not been tuned by play.

## 0.6.0: Prime Time Tennis
- New game `games/tennis` on the engine: singles against an AI opponent, one set, a quick set or best of 3, at four Grand Slam venues in real cities with generic names and no real logos: Melbourne (hard, retractable roof), Paris (clay), London (grass, roof) and New York (hard, roof). Each has its own court surface and painted markings, a stadium bowl with crowd, umpire chair, line judges, ball kids, player chairs and parasols, a retractable roof that closes in rain, and a procedural city skyline in the right style.
- 16 fictional players (8 men, 8 women) with distinct styles and ratings per surface (baseline grinder, big server, serve and volley and so on). Easy, standard and pro assist and rookie, pro and champion difficulty.
- Controls: arrows or WASD move you and aim the shot; J topspin, K flat, L slice, I lob, O drop shot. Serving is a two-press toss and timing meter (J flat, K slice, L kick). Touch stick and buttons are included but untested on a device.
- Sim: fixed-step (120 Hz) seeded physics with spin, bounce by surface, net tape, line calls, a shot solver, a human-error model and an AI that plans intercepts. Full scoring (deuce, tie-breaks, sets), serve rotation and ends swapping, and a win-probability model. Tuned with `tools/balance.mjs` to tennis-like numbers (about 70% first serves in, 3 to 7% aces, 8 shots a point).
- TV presentation: fly-over and city shots, venue and matchup bumpers, player cards, a score bug with serve marker and a win-probability bar, serve speed tag, break and set point banners, a line-call close-up, commentary captions (optional browser voice), changeover and set-break scenes with stat cards, instant replays (automatic for aces, winners and long rallies) from the side and from above, and a trophy ceremony with confetti and final stat card.
- Sound is synthesised: racket and bounce by surface, net cord, line calls, rain, roof motor, fanfare.
- Daily match and share links (`#tennis=...`). Uses engine rng, states, esc, quality, glguard, fxclock, crowd mood and sides, replay, replayrig, audio and share. **No engine change.**
- Also fixed in baseball: the banner, bumper, replay tag and wipe lost their `position: fixed` when the script reset their class, so they could draw in the page flow instead of over the screen. The CSS now sets the position on those elements.
- Tests: tennis 17 (rules, win probability, full seeded matches at every venue, determinism, tennis-like statistics, view construction for every venue, camera shots, stage and broadcast). Whole workspace adds `npm test -w games/tennis`.
- **Not in the first cut:** player-chosen serve direction beyond holding a direction key. (Doubles, the tour, two players and challenges arrived in 0.7.0.)
- **Not verified:** audio (never heard, headless only), the look and speed on a real GPU (checked with headless software rendering, so the frame rate was never measured), real touch devices, how the controls feel to a person (play was only driven by a scripted bot through key events), the browser announcer voice.

## 0.5.0: Prime Time Baseball
- New game `games/baseball` on the engine. Full 3 or 9 inning game: you pitch and bat, an AI opponent does the other half, fielders and baserunners are all AI. Balls, strikes, outs, walks, errors, force and tag plays, runs scoring, extra innings, walk-off, a result screen.
- 14 ballparks in real US cities with generic names and no real stadium brands or logos: 8 major league (San Francisco, Chicago, St. Louis, New York, Atlanta, Denver, Phoenix, Houston) and 6 minor league (Raleigh and Omaha and Salt Lake City at Triple-A, Chattanooga at Double-A, Eugene and Dayton at Single-A). Each has its own fence shape, turf colours, crowd size and procedural city skyline (metropolis, lakefront, arch, bay, peaks, mesa, sunbelt, small town, grain, river bridge, pines, steeple). 14 clubs with real cities and fictional nicknames.
- Day, dusk and night with clear, overcast, rain and fog; stadium lights come on, rain streaks and thunder, fog and sky change with the choice. Menu has "auto" for time and weather (seeded).
- TV broadcast presentation: centre-field camera with named shots and cuts, score bug with count and bases, win-probability bar, strike-zone pitch tracker, pitch speed and type, batter and pitcher lower-thirds, line score, bumper cards, instant replay with tag and wipe, optional browser-speech announcer.
- Cutscenes: opening fly-over with LIVE, venue and matchup bumpers; half-inning orbit with line score; home-run sequence (bleachers then crowd, horn, organ); final card with Rematch, New game, Copy link. All skippable and switchable in the menu.
- Sound, all synthesised: bat crack, mitt pop, umpire calls, organ riffs, crowd (reacts to pressure), rain, thunder, chimes. Touch controls and portrait layout.
- Daily game and share links (`?a=&h=&i=&p=&t=&w=`). Uses engine rng, states, esc, quality, glguard, fxclock, crowd, replay, replayrig, audio and share. **No engine change.**
- Tests: baseball 19 (park data, geometry, flight, rules, win probability, determinism, 30 seeded full games, view construction for every park, time and weather, camera shots). Whole workspace: engine 23, cricket 714, template 2, golf 27, baseball 19. Seeded-sim balance over 30 nine-inning games: about 2.9 runs per team, 17% strikeouts, 6% walks, 2% home runs.
- **Not in the first cut:** stealing, bunting, pitching changes, pinch hitters, fielding or baserunning control, Home Run Derby.
- **Not verified:** audio (never heard; headless only), the look on a real GPU (checked with headless software rendering at low quality), real touch devices, the browser announcer, the home-run cutscene, replay, rain and human pitching and batting flows were only exercised in part. Cricket smoke, determinism and fingerprint tools were not run.

## 0.4.0: realistic golf courses
- Golf courses rebuilt. The ground has real elevation (a height function with fall, rolling hills, mounds, plateaus, bunker bowls, carved lakes, tilted and humped greens). The ball now follows it: bounces use the surface normal, rolling accelerates down slopes, putts break.
- Natural hole shapes: curved fairway ribbons with first cut, dogleg paths, irregular greens, fringe, kidney bunkers, ponds, creeks, island greens. A hole designer (`design.js`) turns a short spec into the shapes, a 2 m surface grid, trees and a validator (slopes, surfaces, length).
- Three courses of six holes, each with its own look and wind: Meridian Links (links), Cedar Ridge (parkland), Mesa Verde (desert). Tree kinds are pine, oak, palm, cactus, rock and shrub; trees are solid and stop low shots.
- New view: a 3D terrain mesh with a baked texture (mown stripes, fringe, bunker edges, shallow-water rings), water planes, instanced trees with shadow blobs, a sky dome with clouds, theme lighting and fog, a minimap, and a predicted-shot line.
- New HUD and controls: pin height above or below the ball, lie and slope, surface, a caddie on C (suggests a club, aim and power), course choice in the menu, best score per course, share links carry the course.
- Tests: golf 27 (was 16): terrain, slopes, trees, predicted shots, a caddie playing every hole of every course, view construction. Whole workspace: engine 23, cricket 714, template 2, golf 27. No engine change.
- Not run here: the game in a real browser (none available), so the look in 3D and the feel of the controls are unchecked. The painted ground textures and top-down layouts were rendered to images and checked by eye. Cricket smoke, determinism and fingerprint tools were not run.

## 0.3.0: Prime Time Golf
- New game `games/golf` on the engine: six holes (Meridian Links), four clubs, seeded wind, sand, water and out-of-bounds, sloped greens, a scorecard, a daily round and share links. Playable with keyboard, mouse drag or touch.
- Pure sim in `src/sim.js` (ball flight with drag and wind, bounce and roll by surface, cup capture, strokes and penalties, a flat-ground distance guide) and course data in `src/course.js`.
- Browser layer in `src/main.js` and `src/view.js`: the ground is painted from the hole's shapes onto one canvas texture, nothing is a file.
- Uses engine `rng`, `states`, `esc`, `quality`, `glguard`, `lens`, `audio` and `share`. No engine change was needed.
- Tests: golf 16 (physics, determinism, every hole finished by a computer player over 40 seeds, water, slope, putting, scoring, course data, view construction). Whole workspace: engine 23, cricket 714, template 2, golf 16.
- Not run here: the game in a real browser (none available), so the look and the feel of the controls are unchecked. The six holes were painted to an image and the layout checked by eye.

## 0.2.0: more extraction, a thinner game layer
- Engine grows from 26 to 48 modules. Game files that mixed generic code and cricket data now keep a thin binder with the same exports, so callers and tests are unchanged.
- Venues and stadium: `venueregistry`, `stadium` (scoreboard, celebration and sight-screen options), `groundprofile` generator, `grounddress`, `rural`, `crowd` base, `mapzoom`.
- Core: `eventlog`, `states`, `input`, `pad`, `touchlog`, `bugreport`.
- Presentation: `audio` synth base, `fxclock`, `replay`, `replayrig`, `lens`.
- Modes: `competition`, `series`, `savecode`, `share`.
- Tests: engine 23 (was 16), cricket 714, template 2; no cricket test edited.
- Differential checks against the original repo are identical except the order of validation messages for a broken venue entry (details in ENGINE.md).
- Not run here: smoke, determinism and fingerprint tools (no browser available).

## 0.1.0: engine extraction
- Forked from prime-time-cricket v9.2.0 (the original repo is untouched).
- npm workspaces: `packages/engine` (26 modules), `games/cricket` (the game, version unchanged at 9.2.0), `games/_template`.
- 119 imports rewritten to `@prime-time/engine/...`; no behavior change intended or made.
- Added `packages/engine/test/boundary.test.js` (the engine may not import a game), the template game and ENGINE.md.
- Tests: 727 before the split (714 + 13 moved to the engine), 732 now with the new boundary and template tests. Three tests changed paths only (esc, landmarks, release/version).
- CI: workflows run the browser tools from `games/cricket` and publish `games/cricket/dist`.
- Not run here: smoke, determinism and fingerprint tools (no browser available).
