# Changelog

## 0.32.0: Learn to play, and the top of the swing
Jan 1, 2027. Engine v0.27.0. A view and tutorial change: the sim is untouched.

- Learn to play: ten hands-on steps on a practice hole with no wind and no scatter. Each step passes only when the action succeeds, says what went wrong ("Early", "You aimed left of the flag"), and gives a tip after two misses. The control being taught is ringed. Steps can be skipped, left, or replayed from a list. Progress is kept in `golf-lessons`; lessons never touch records, the season, replays or a real round's random stream.
- At the top of the swing the lead arm passes in front of the chin instead of through the head. Impact timing is unchanged.
- Engine v0.27.0: cleaner shoulders with the arms raised.
- Not verified: a real phone (frame rate, whether the card and rings feel right under a thumb), and the swing in motion on a real screen (checked from still frames).

## 0.31.0: polish pass (intro, phone, short shots, Meridian Links, the swing)
Jan 1, 2027, on the branch `feature/polish-pass`; not merged or published. Engine v0.26.0 (rounder shoulders). A view change: the sim is untouched, fingerprints 119 of 119.

- The intro shows the live course flyover behind the logo, drifting slowly (still under reduced motion), with a softer sound. `src/intro.js` is the same file in all four games.
- "Longest drive" is announced only from 150 m. A shorter one is still recorded.
- On touch screens every tap target is at least 44px (menu buttons were 27px), and the club row sits a little higher.
- After a short shot the camera keeps its distance: it cuts back from the landing camera instead of gliding over the ball, and the ball is drawn small until the camera is far from it.
- Meridian Links only: stronger fairway and rough contrast, lusher turf, clumped and smoothly shaded trees and bushes, a light blue haze. Draw calls are about the same (189 to 234 a frame on Standard or High, 189 to 221 before; moving birds and effects vary it); triangles a frame are up from 213,000-341,000 to about 353,000-502,000.
- Swing: at the top the hands are high over the trail shoulder with the lead arm long, the hips and shoulders turn, and at the finish the trail knee turns to the target with the toe down (which also stops the skirt clipping). Impact timing is unchanged.
- Not verified: a real phone (frame rate in Safari with the extra triangles, tap targets under a thumb), the sound by ear, and the swing in motion on a real screen (checked from still frames).
- Upright phone: the home screen still fits without scrolling with the larger tap targets (no tag line, shallower tile pictures).

## 0.30.1: a home-screen icon
Released Dec 31, 2026.
- A tab icon and a phone home-screen icon: a ball on the green with a flag. There was none before.
- Play is unchanged.
- Not verified: a real phone. A shortcut added earlier may keep its old picture until it is removed and added again.

## 0.30.0: Prime Time Games intro
Released Dec 30, 2026.
- On opening: tap, the four sports' balls form Prime Time Games, then an animated logo for this game. A tap or key moves on. About 6 seconds, with sound.
- Skipped by ?nosplash, ?intro=off, ?autostart and automated browsers; ?intro=on forces it.
- Play is unchanged.
- Not verified: a real phone, sound, and smoothness while the 3D scene loads.

## 0.29.1: the women's rivals are stronger
Released Dec 30, 2026. Engine v0.25.0, as before. The course and ball physics are untouched: fingerprints 119 of 119. The women's Majors rivals score differently; the men's do not. (The change merged in PR #44; its version number and these notes followed in the next PR.)

- Women's rivals are 0.7 of a stroke a round better, the measured gap between the scripted player on the two tours (women 4.14 over par on average, men 4.82; Standard, 240 rounds a golfer). By course they move by 0.56 to 0.84 (balance baseline updated).
- A season already started keeps the rivals it began with; new seasons get the new ones.
- Golfer ratings are not changed. The men's Long hitter (4.70) and the women's Fairway metronome (4.24) are not weak; the women's Wedge artist is 0.4 behind their All-rounder (4.61 v 4.23); the women's Long hitter is the strongest on that tour (3.60).
- `tools/golferbalance.mjs` takes `DIFF=easy|pro`.
- The README, Quick Start, project state, roadmap, play-test guide and balance report are brought up to date.
- Not verified: how hard the rivals are for a real player on either tour, and the gap on Easy and Pro (only Standard was measured).

## 0.29.0: the course picker
Released Dec 30, 2026. Engine v0.25.0, as before. A view change: the sim is untouched.

- The course screen is a grid of picture cards, each a frame of that course's first tee (`public/courses/`, made by `tools/menushots.cjs`), with its name, type, par and identity line. The chosen course's name and line show in large type over its flyover (E2, without the round length choice, which needs C1).
- On a phone held upright the cards are two to a row; sideways, five to a row with names only. A locked course says how to open it everywhere.
- The README screenshots and the link-preview banner are re-made with the new home screen and sky.
- Not verified: a real phone or laptop, Firefox, Safari.

## 0.28.0: a new home screen and bluer skies
Released Dec 30, 2026. Engine v0.25.0, as before. A view change: the sim is untouched.

- The home screen has a broadcast title and picture tiles for New round, Daily round, Majors season and Challenges (E1). On a phone held upright they are two to a row; sideways, one row. The pictures are frames from the game (`public/menu/`, made by `tools/menushots.cjs`).
- The splash has the same "Broadcast edition" line and a darker lower third behind its text.
- Clear days have a bluer sky right down to the horizon, with fewer, smaller and higher clouds and bluer distance haze, on every course. The menu's flight looks further up so the sky shows.
- Fixed: the note about a shared link was replaced by the records line when the splash closed.
- Not verified: a real phone or laptop, Firefox, Safari, and the new sky in the morning and evening light on every course.

## 0.27.1: the home screen fits a sideways phone
Released Dec 30, 2026. A fix for 0.27.0, which was never published: its deploy stopped at the phone check. View only.

- The golfer row added in 0.27.0 made the home screen overflow on a phone held sideways (on the CI machine, not on a Mac). In short landscape it now drops the tag line and has shorter, narrower mode buttons, so it fits without scrolling.
- `tools/mobile.cjs` waits for a touch scroll to move the screen instead of looking half a second later.
- Not verified: a real phone.

## 0.27.0: pick your golfer
Released Dec 30, 2026. Engine v0.25.0, as before. A view change: the sim is untouched.

### Pick and meet (W5)
- The home screen has a Men's / Women's tour switch and a button for the golfer you play, which opens a picker: a card for each of the tour's eight golfers, with their look, style, one strength and one weakness in plain words. The pick is remembered, one golfer per tour.
- The same card shows over the flyover of the first hole. With reduced motion the camera holds still behind the tee while it shows.
- The card pictures are head to foot, about as far off as the game shows a golfer (Sego: no close-ups).
- "First time? Play now" is still one tap, with the tour's default golfer. A shared link with no golfer in it still plays as C. Ashby, whoever is picked. `?golfer=<id>` still works for one visit.
- A season keeps the golfer it was started with. The daily round, challenges and records follow the pick.
- `tools/mobile.cjs` also checks the picker.
- Not verified: a real phone or laptop (touch, scrolling, how long the second WebGL context takes to draw the cards), Firefox and Safari.

## 0.26.0: seasons and records for both tours
Released Dec 30, 2026. Engine v0.25.0, as before. The course and ball physics are untouched: fingerprints 119 of 119. The Majors rivals score differently.

### Seasons (W4)
- Each tour has its own four majors against its other seven golfers, and one saved season each. A season belongs to the golfer it was started with.
- A rival's ratings now shape their rounds: power tells on long holes, accuracy on short ones and in the wind. Over a round the effect is small; skill still decides most of it. On Standard the men's rivals move by 0.16 strokes a round at most.
- **A season in progress from an older version is restarted** (with a note on screen), and old season codes are refused. Records are kept.
- Records are kept per tour: best rounds, hole bests, longest drive, holes in one, challenge bests, majors and seasons won. Rounds played, the daily streak and unlocks are shared.
- The daily round and the challenges are now played as your golfer, with their ratings and tee. With the default golfer nothing changes. Forward-tee rounds are now saved as records.
- A share link carries the golfer (`g`); a default golfer's link is the same as before. Older `?golfer=` links still work.
- Until the picker (W5), `?golfer=<id>` chooses the golfer and so the tour.
- Not verified: a real phone or laptop, a full season played by hand on either tour, and how hard the women's rivals are for a real player (the scripted women score about a stroke a round better than the men, and the rivals are not adjusted for it).

## 0.25.0: ratings, women's distances and forward tees
Released Dec 30, 2026. Engine v0.25.0, as before. A change to the sim, but not to the standard game: with the default golfer the 79 earlier fingerprints are unchanged.

### Ratings and tees (W3)
- Ratings now change play, one small step at a time (`src/ratings.js`): power is 2% club speed on full swings; accuracy is 8% of the scatter and mistimed curve from driver to 9 iron; short game is the same for the two wedges; putting makes the cup 8% more or less forgiving (the sim has no putt scatter).
- The women's tour has 10% less club speed and plays every hole from a forward tee that leaves 83% of it, at the same par. The teeing ground is levelled; the rest of the hole is the men's.
- Until the picker (W5), `?golfer=<id>` plays ordinary and shared rounds with that golfer's ratings and tee, and a shared link keeps the golfer. The daily round, the Majors season and the challenges stay the standard game (seasons are W4). Forward-tee rounds are not saved as records yet.
- The bug report logs the golfer, and a replay uses their ratings and tee. 40 women's fingerprints are added (119 in all); `tools/golferbalance.mjs` compares the sixteen golfers.
- Not verified: how any golfer feels to play on a real phone or laptop, and whether the step sizes are noticeable or fair by hand. The balance figures come from a scripted player.

## 0.24.0: sixteen golfers
Released Dec 30, 2026. Engine v0.25.0 (athlete frames for men and women, each with its own face). The sim is untouched: fingerprints 79 of 79.

### Figures (W2)
- Every golfer of `src/field.js` can be drawn: their own frame, face, skin, hair, cap or visor, shirt pattern, trousers, shorts or skirt, glove and hand. New `src/wardrobe.js` draws what the rig does not.
- There is no picker yet (W5): `?golfer=<id>` plays as that golfer. Today's golfer is still the default and follows the handedness setting; he is drawn with the new athlete frame.
- Unlocked outfits work on both tours.
- Poses: the cheer is a wide V with the club held up at its own length (it used to stretch to the ground), a sad golfer looks at the grass, the lead glove is on the right hand for left-handers, the visor's band wraps onto the hair, and the skirt's waistband follows the body's lean.
- `tools/golfers.html` with `tools/golfersheet.cjs` renders all sixteen in any pose, outfit or club.
- Not verified: a real phone, laptop or GPU, frame rate, how the swing and reactions look in motion, Firefox and Safari. Faces are too small to read on a hole, shoulders are still a bit square, close up the tank tops show thin ragged lines at the shoulders and the men's crop and shaved heads look like skull caps, small patches of leg can show through a skirt at the finish, and on a phone held sideways the score message crosses a cheering golfer's hands and chest.

### The golfers (W1)
- `src/field.js`: sixteen fictional golfers, eight on a men's tour and eight on a women's, each with a look, a hand and four ratings (power, accuracy, short game, putting) that add to the same total. The men are today's golfer and the season's seven rivals.
- Data only; W2 draws them.
- Not verified: whether the looks can be told apart once drawn (W2), how strong each rating sheet is in play (W3, W4), and whether every new name is free of a real golfer's (only a brief web search).

## 0.23.0: a closer camera, a richer course, help for new players
Released Dec 30, 2026. Engine v0.22.0, as before. The sim is untouched: fingerprints 79 of 79. Golf is not frozen: it freezes after the women's tour and menu work (`docs/Golf roadmap.md`).

- The README screenshots and link-preview banner are re-made to show the blue skies (`tools/shots.cjs`).

### Roadmap for the remaining flagship work
- `docs/Golf roadmap.md` now sets out each remaining slice (A6 to E4, with matching men's and women's tours, W1 to W6) with its files, rules and finish line; the freeze notes in HANDOFF and PROJECT_STATE are marked as history. Docs only.
- Not verified: the slices are a plan; the B and C designs have not been tried.

### Help for first-time golfers
- A new player's home screen leads with "First time? Play now", straight to the first tee on Easy.
- On Easy, a beginner helper (`src/guide.js`) sets the club, aim and gold power mark for each shot, says what to do and what par means, and counts a release within 6% of the bar from the mark as on it.
- Finished holes are put in plain words, with no groan for a high score. Help lists common golf words. Settings can switch the helper off.
- The helper makes Easy easier, so Easy records set with it are not comparable with earlier ones. The sim is unchanged.
- Not verified: with a real first-time player, on a real phone.

### A landmark for each course, dressing and water edges
- Each course has its own landmark (windmill, gazebo, pavilion, rock arch, beacon, chalet, beach huts, barn, fountain, clock tower), placed beside the line of play (`src/venue.js`).
- Marquees, pennants along the opening stretch, and a pale waterline with reeds and lily pads on ponds. The ball passes through all of it.
- Not verified: frame rate on a real phone (the browser checks run noticeably slower in software rendering); every hole by eye; some landmarks sit behind trees from some tees.

### Blue skies, planting and calm sound
- Clear days use a drawn blue sky with drifting clouds in place of the paler photographs. Auto weather is now clear about 78% of the time (was 55%).
- Grass tufts, flower patches and bushes in the rough, and woodland beyond the edge of play, coloured for each course (`src/meadow.js`). The ball passes through them; the ground's shape is unchanged.
- A breeze, birdsong or surf to suit the course, and slow soft music, all synthesised (`src/ambience.js`). Settings has a switch for each, and volume and mute apply.
- Not verified: how any of it sounds, frame rate on a real phone, or all ten courses by eye.

### Tee furniture
- Yellow tee blocks replace the two white balls and sit just ahead of the ball, clear of the power bar. A hole sign (number, name, par, length) and a golf bag stand on the tee (`src/tee.js`).
- View only: the ball does not hit them.
- Not verified: a real phone or laptop; how they look on all 60 holes.

### A closer aim camera
- With any club but the putter, the aim camera is 9 m behind the ball and 4.2 m up (was 15 m and 7 m), so the golfer is larger on screen. The putting camera is unchanged.
- View only: fingerprints 79 of 79; 127 tests and the emulated phone pass are clean.
- Not verified: a real phone or laptop; how click-to-aim feels from the lower view; uphill and downhill tees on every course. On a short landscape screen the near tee markers now sit level with the power bar.

## 0.22.0: a new golfer, a real face, and desktop controls
Needs engine v0.22.0 (was v0.15.0). The sim is untouched: fingerprints 79 of 79. Golf's freeze is opened for this release at Sego's request.
- **The golfer:** one continuous body in a man's build, a loose polo with a collar and buttons, and belted trousers (`GOLFER_KIT` in `src/golfer.js`). The weight goes to the lead foot in the follow-through and the trail heel comes up; a putt keeps both feet flat.
- **The face:** the engine's sculpted head, with eyes that blink, a grin after a good hole and a frown after a bad one. The hole-out camera is closer, so it can be seen, and the clubs and the bar are hidden while the golfer reacts.
- **Light:** a warm light behind the golfer, faint at midday and orange on the last holes (`backLight` in `src/daylight.js`). It never touches the ground.
- **Fix, left-handers:** their shoes pointed backwards, and they turned right-handed after holing out. They now use the engine's own mirror.
- **Desktop controls** (`src/desk.js`, from an outside review that found the phone better designed than the desktop):
  - A quick press of Space struck the ball a few metres. It now starts the bar, and the next two presses set the power and the timing. Holding Space works as before.
  - Click the course to aim there, with the distance beside the cursor. The power and timing presses can be a click anywhere.
  - Arrow keys: one press is a nudge of about 0.7 m at 200 m (a tap was several metres), and holding speeds up.
  - A trackpad flick is one or two clubs, not dozens. Keys 1 to 8 pick a club, and the numbers are on the buttons.
  - Menus, the tutorial and the scorecard work from the keyboard, with a visible focus ring. Esc goes back, or pauses in play.
  - On a wide window the swing button sits beside the clubs under a longer power bar, and the buttons name their keys.
  - Fixes: a key held while the window lost the focus turned the aim for ever; letting go of the mouse anywhere released a swing held on Space; Cmd+C asked the caddie; Space could press the last button clicked.
- The splash no longer says desktop is best. The tutorial has its own words for a laptop. Phone controls are unchanged, except that the timing tap can be anywhere on the course.
- 9 new tests (127).
- **Not verified:** a real phone, laptop trackpad or GPU; frame rate; how the swing feels in motion; Firefox and Safari; the review itself was not in the repo, so the desktop faults above are the ones found by reading and playing the code.

## Unreleased: engine pin v0.11.0 to v0.15.0 (Dec 24, 2026), a better golfer up close
- Pin engine v0.15.0 (tennis slice 2.1e): smoother 16-sided limbs, no jagged ring at the elbow or knee, and the golfer's `setKit` now asks for fingers and a thumb (`hands: 'fist'`), short sleeves, a plain polo (no hoops) and wristbands. Look only; the golf sim and fingerprints are untouched. Seen on a desktop aim-view frame of Meridian Links.
- **Not verified:** the golfer in the swing and the replay close-ups, on a phone (low tier), and every course's kit colours; frame rate on a real GPU.

## Unreleased: engine pin v0.10.0 to v0.11.0 (Dec 24, 2026), the golfer's face
- `package.json` and the lock now pin engine v0.11.0, whose figure rig has a better face (hair off the brows, a cap peak that sits on the rim, rounded brows, a soft mouth, a nose bridge, tapered sideburns, catchlights). Look only; no golf code changed. `npm test` 118 pass. Not verified: how the face looks at play distance in the game (only engine close-ups in software GL); the contact sheet and README screenshots were not re-made.

## 0.21.0 (Dec 23, 2026): Release 1.5, make it a game and one visual pass (R1a to R1d, R2 and its polish; the freeze starts here)
- Tagged `v0.21.0` from `main`. Golf is frozen: bug fixes only until tennis is upgraded. `BUILD` in `src/main.js` is 0.5.0 (it versions share links and the daily seed; it is not the app version).
- **Fix, the splash and the first menu had the wrong sky and backdrop; screenshots re-made (Sego's choice of courses):** at start-up `main.js` built the menu's flight over its course and then applied the first course's theme (Meridian Links) on top (`applyTheme(COURSES[0].theme)` after `renderMenu()`), so the splash and the home screen showed one course's hole under another's sky and hills (the Palm Cove splash had links hills behind the palms). It now applies that theme only when no hole has been built. The splash flies over Liberty Heights (a US skyline, with the banner and link image), the home screen over Kingsbridge Old Town (Europe), and the README aim shot is Alpine Meadows (`showcase` and `setScreen` in `main.js`, `tools/shots.cjs`, README captions). Look only. Not verified: other first-run paths (a saved Pro or a share link opened on load build their own hole, so should not be affected); the splash at a phone size with the skyline behind the title.
- **R2 polish, terrain backdrops for the coast, city and old town; less pale desert ridges:** the engine's terrain shapes now also stand far behind the drawn landmarks on Sea Cliffs (rolling hills, jagged alps and snow peaks across the water), the two city courses (rolling and pine hills behind the skyline) and Kingsbridge Old Town (pine and rolling hills, a tree line behind the town and castle); `TERRAIN_RING` in `src/backdrop.js`. The desert shapes are pulled 35% toward red rock and darkened 12%, and their whole-shape haze is 45% of the others', so Mesa Verde's ridges keep their colour. Look only. Judged on desktop contact-sheet frames (clear weather) of those four courses. Not verified: a phone or real GPU (each course adds about 5 shapes of 5 to 20 thousand triangles, as the R2 terrain backdrops did); mist, rain and overcast on these four; the other desert-sky course (Palm Cove) is unchanged.
- **R2 polish, the crowd reacts when the ball drops:** when the ball goes in the cup on the last hole, the seated crowd stands up and the gallery hops (`cheerPose` and `crowd.cheer/update` in `src/stand.js`; each fan has its own phase): up in a quarter of a second, a full cheer to 2.5 s, easing out by 4.5 s, then still. A birdie or better gets a bigger roar (1.5x) than a par or worse. Not done with reduced motion on. View only; one matrix update for about 100 fans a frame, only during the cheer. 118 tests (1 new, `cheerPose`). Looked at in the browser: the stand and crowd are there and the cheer ran with no page errors. Not verified: how the motion looks (no video here, and my one frame did not catch it mid-hop); on a real phone; there is no crowd sound (the audio engine has none; it could be added later); the other holes have no crowd (the stand is only at the last green).
- **Splash note, desktop is the best way to play:** the splash now says under the loading bar "Best played on a desktop with a keyboard. Phones are for casual play." (`.sp-note` in `index.html`). Text only. Not verified: how it sits on the smallest phones in portrait (it wraps to two lines and should clear the version line); the link-preview image and the splash screenshot will show it the next time `tools/shots.cjs` runs.
- **R2 polish, putting camera slides sideways on a long putt:** the golfer stands at the ball, so from straight behind the golfer covered the cup on a long putt. Now the aim camera moves sideways up to 1.4 m (growing from nothing at 3 m to full at 9 m and beyond; `nudge` in `main.js`), still looking at the cup. Look only. Checked on a 9 m putt on an emulated 844x390 phone: the cup, flag and slope arrows are in frame beside the golfer; the phone pass (all four sizes) is clean. `tools/mobile.cjs` and `tools/lookshots.cjs` now also default their output to `test-output/` rather than the repo root. Not verified: a real phone; the side the camera moves to is fixed (right of the line) and not tied to handedness; the golfer may still cover the cup on a very short side hill.
- **Housekeeping, root PNGs and README screenshots:** the nine `smoke-*.png` files in the repo root were smoke-test output that `tools/smoke.cjs` wrote to the current folder and that got committed; they are removed, `tools/smoke.cjs` now writes to `test-output/` (git-ignored, or `OUT=`), and `smoke-*.png` is ignored. The README screenshots, banner and (on the next run with `OG=1`) the link image are re-made on Palm Cove, the brightest, bluest clear day (aim shot and home screen; the home screen's backdrop is Palm Cove instead of Kingsbridge Old Town), and the home screen's dark veil is lighter (`#menu` in `index.html`: 60% to 35% at the top, 80% to 55% at the bottom, 33% to 8% in the middle) so the course shows through. Not verified: the lighter veil on a phone and over the other screens (setup, settings), where text sits on the scene; the splash still says v0.20.0.
- **R2 polish, tree sway in the wind:** trees, bushes and palms now lean downwind and ease back in slow gusts (a vertex-shader bend on the tree materials in `src/view.js`: height squared, so the foot is fixed and the crown moves most; strength from the hole's wind speed, 0.05 m at 10 m height in calm air to about 0.6 m at 12 m/s; each tree has its own phase from where it stands; palms and pines move as well as oaks). Rocks and cacti stay still; reduced motion stops it. `setTreeSway` is called once a frame from `main.js`. View only (`sim.js` and the fingerprints are untouched). `npm test` 117 pass; smoke clean (the shader compiled with no console errors). Not verified: how it looks in motion on a real phone or GPU (software GL here, no video); the cost on a phone (a few more vertex operations per tree vertex); that the amount is right (first guess); tree shadows do not sway (the shadow pass uses its own material).
- **R2, Open Graph tags and image, haptics:** `index.html` now has a description, `theme-color`, Open Graph and Twitter card tags pointing at `https://swagatamsarkar.github.io/prime-time-golf/og.jpg` (1280x640, made by `tools/shots.cjs` with `OG=1`, from the Palm Cove splash; `docs/banner.jpg` is the same image). `tools/shots.cjs` also skips the hole intro now, so `docs/screenshots/aim.jpg` shows the aim view (it showed the intro); the three README screenshots were re-made with the final look. Haptics: `navigator.vibrate` gives a short buzz on the strike (10 to 32 ms by power) and a three-part pattern when the ball drops (a round or a challenge); a Settings toggle (Vibration, `golf-settings.haptics`, default on). Not verified: any vibration at all (Android Chrome only; iPhone Safari has no vibrate API; this Mac has none); that the link preview shows on a chat app (it needs the deployed site and the app's own cache); the splash banner still says v0.20.0 until the tag.
- **R2, grandstand and gallery at the last green:** `src/stand.js`. On the last hole of a round a stepped, roofed grandstand with a seated crowd stands 30 to 54 m behind the pin (or beside it), on flat, dry, tree-free ground found by `standSite` (a plinth hides a slope), with a standing gallery of up to 36 spectators in clusters on the rough around the green (`gallerySpots`). One merged vertex-coloured mesh for the stand and two instanced meshes for the crowd, so about 3 draw calls; crowd colours come from a hash of the pin's position, so it is the same every time. View only: the ball does not hit it (it is set back). All ten courses find a site. 3 new tests (`test/stand.test.js`, 117 in all). Looked at on Cedar Ridge, Mesa Verde and Liberty Heights on a desktop frame. Not verified: a phone, a long ball flying through the stand, the stand at the daily round's pins on every course, the crowd reacting (it is static).
- **R2, coach line:** `src/coach.js` (pure; derived from the shot result, so `sim.js` and the fingerprints are untouched). After a shot comes to rest it says what happened and what to try (short, long, pushed right, pulled left with the wind as the reason when it agrees, in the bunker, rough, on the green, just off it; for putts, short, past, tap-in range), and before a shot on Easy it gives a tip (a bunker, a crosswind, a head or tail wind, an uphill or downhill lie or putt). Easy gets both, Standard the comment after the shot, Pro none; Settings has a Coach line On/Off (`golf-settings.coach`, default on). A box under the distance panel (`#coach`), hidden during the flyover, the swing and the flight. 7 new tests in `test/coach.test.js` (114 in all); the phone pass checks the box against the other controls and the ball on all four sizes (clean). Not verified: how it reads in real play (the wording and the thresholds, such as 7% of the shot length for a miss and 3 m/s for a crosswind, are my first guesses); a real phone; the wind direction wording against the wind arrow in play.
- **R2, desktop grade:** compared Cedar Ridge with and without the screen finish (`?post=0`). The finish crushed the tree greens and shadows and darkened the corners; the day look is now contrast 1.0 (was 1.06), saturation 1.02 (was 1.14), vignette 0.1 (was 0.2), bloom unchanged (`POST_LOOK.day` in `src/main.js`). Terrain backdrop whole-shape haze cut from `0.08 + 0.35 * amount` to `0.02 + 0.3 * amount`: alpine peaks are clearer; the desert ridges are still pale (their own sand colour). Look only; desktop Standard tier only. Not verified: other times of day (dusk and night looks are the engine's), a real GPU, other courses on the desktop.
- **Docs (README):** the README now lists the coach line, the putting bar, pins, Easy as the default, Pro's caddie, slide-off-to-cancel, the low putting camera, the new backdrops and trees, and `coach.js`, `swing.js` and the tools.
- **Docs:** README, QUICKSTART, PROJECT_STATE, HANDOFF, ASSET_MANIFEST and the roadmap updated for R1d and R2 so far (no version change; v0.21.0 at the freeze).
- **R2 step 1, look-test tool:** `tools/lookshots.cjs` takes one aim frame per course (phone emulation by default, `DESK=1` for desktop, `WEATHER=clear,mist,...`, `COURSES=...`) and tiles them into one contact sheet. Read-only.
- **R2 step 2 (part), HUD kept off the ball:** the phone pass (`tools/mobile.cjs`) now projects the ball, the golfer's feet and head (and the cup on a 9 m putt) with the live camera and fails if one is off screen or under a HUD box. It found the ball and feet under the power bar on 844x390 and 932x430; on a short landscape screen (width > height, height < 520) the picture is now shifted up 14% (`camera.setViewOffset` in `resize()`), so the ball clears the bar. Landscape and portrait passes clean on this Mac. Not verified: on a real phone with browser chrome and safe-area insets; the CI Linux fonts.
- **R2 step 2 (part), putting camera and tee markers:** with the putter selected the aim camera drops behind the ball (5 to 9 m back and about a third of that high, growing with the putt) and looks at the cup (up to 16 m ahead), not 30 m down the aim; the tee markers are 0.1 m (were 0.18) beside the 0.28 m ball. Look only (`npm test` 107). Checked on 3 m and 9 m putts in an emulated 844x390 phone: the cup, flag and slope arrows are in frame. Not verified: on a real phone; on a 9 m putt the golfer partly covers the cup (a sideways shift of the camera is not done); the HUD-off-the-ball check for a landscape phone (the layout tool still only checks controls against each other) is still to do.
- **R2 step 5, code-drawn trees (no asset pack):** trees, bushes, cacti and rocks are new geometry in `src/trees.js`: pines of five drooping tiers, oaks and maples of lumpy leaf masses on flared trunks with branches, palms with a curved ringed trunk and arching fronds, saguaros with arms, faceted rocks, bushes and azaleas of several blobs. Flat-shaded, vertex-coloured, each tree tinted slightly differently; one trunk and one crown instance mesh per kind, so draw calls are no higher. The crowns still hide to clear the view and the trunks stay. The Kenney Nature Kit (CC0) was the first plan but its download could not be scripted; no asset was added. Look only (`npm test` 107, smoke clean). Not verified: real phone and GPU speed (more triangles per tree than the old primitives); wind sway is not done.
- **R2 step 4, backdrops from the engine's terrain shapes:** the mountain, hill, mesa, clubhouse and tropical backdrops now use `makeTerrain` from `@prime-time/engine/scenery/terrain.js` (snow range, jagged alps, rolling and pine hills, tree line, desert ridge, hammerhead, dunes, volcano cone, soufriere), five round the ring with the hero straight ahead, scaled 6.5x (they are built for about 300 m views), vertex-coloured, lit and hazed by the same shader as before plus a haze over the whole shape (`uAll`); one geometry per shape is cached. Autumn turns the greens gold. The drawn cones, spheres and mesa cylinders they replace are gone; the land belt, the clubhouses, the barn, the lighthouse and headlands, the city skylines and the old town are unchanged (the coast, city and old-town kinds do not use terrain yet). Look only (`npm test` passes, 107). Not verified: real phone and GPU speed (each course adds about 5 shapes of 5 to 20 thousand triangles; low tier unchanged in count); the desktop view; rain and mist with the new shapes; links and Harvest Hollow hills are low and mostly behind the HUD and the belt.
- **R2 step 3, per-theme horizon colour:** the fog and horizon colour was the sky picture's horizon alone (near white on all three photos), so every course faded to the same pale grey. It is now the theme's own `sky.fog` taken 30% toward its `sky.top`, half-mixed with the picture's horizon in clear weather (so there is no seam under the sky picture); weather greys are tinted 25% by the theme's fog colour, and mist (0.84,0.88,0.9 to 0.76,0.8,0.83) and overcast (0.66,0.7,0.74 to 0.6,0.64,0.68) are less white (`relight()` in `src/main.js`, `src/weather.js`). Look only. Checked on contact sheets of five courses in clear and overcast: the change is real but small. Not verified: a real phone and GPU; rain and mist on all courses; the desktop grade (`?post=0` compare) and the backdrops from the engine's terrain shapes are still to do.
- **R2, backdrops washed out on a phone (play note):** the frames show clear weather is fine; overcast, mist and rain turned the far mountains into pale grey slabs. The backdrop's haze amount was `0.22 + 0.55 * grey` (up to 0.77) and is now `0.22 + 0.2 * grey` (`relight()` in `src/main.js`). The mountains keep more of their own colour and edge. Look only; `npm test` passes (107). Not verified: on a real phone and GPU; the sky and ground in mist are still very pale on purpose (mist is meant to be misty); the per-theme horizon colour, the rest of R2, is not started.
- **R1d, Pro caddie = club only (review: the caddie solved Pro):** on Pro, C and the Caddie button choose the club only: aim is not moved, no gold power mark, and the toast says "Club only: aim and power are yours". Easy and Standard keep the full caddie. `S.caddie` is unchanged.
- **R1d, Pro putts use three fixed bar lengths:** the scaled bar put the cup at two thirds of the bar on every putt, which gave the distance away. On Pro the bar now has one of three lengths chosen from the putt: up to 3 m, up to 10 m, longer (`puttBarRange` and `PUTT_RANGES` in `src/swing.js`; each short or medium band is the scaled bar for its far end, so the band's longest putt sits at two thirds of the bar and a shorter putt sits earlier; long putts get the whole bar). Easy and Standard keep the scaled bar. The cut-offs (3 m, 10 m) are my proposal, from `puttBarCap` on Pro greens (a 1 m putt needs a bar of 0.21, 3 m 0.32, 10 m 0.57).
- **R1d, Easy is the default, with no timing tap:** a profile with no saved `golf-diff` now starts on Easy (a saved choice is kept; a new player's season is Easy; the daily round has no difficulty). On Easy the release strikes the ball at once: no timing marker (the sim treats no timing as a pure strike). Standard and Pro are unchanged. The Timed tap button now reads "(not on Easy)"; the help, the how-to line and the tutorial's "Time the tap", caddie and green steps are updated.
- Tests: 107 pass (2 new in `test/swing.test.js`). Determinism clean (360 rounds). Fingerprints match 79 of 79, no baseline change; the balance run was not repeated (nothing reaches the sim; `src/sim.js` and `DIFFS` untouched). Build, smoke and the emulated phone pass clean. In the browser (software GL): a fresh profile showed Easy; on Easy releasing the swing went straight to the flight; a saved Pro was kept; on Pro, C named the driver and left the aim and the power mark alone.
- **R1d, phone layout (found by the CI phone pass):** with Easy as the default the hole panel carried " · Easy" and, on the CI's Linux fonts, ran 7 px into the wind panel in portrait (390x844). The difficulty label is now hidden in portrait (as the course name already is), and it is an `<i>`, not a `<span>` (my first try used a span, which the `#info .bug span` rule made a padded flex box and pushed the panel into the distance readout in landscape: the CI phone pass caught that too). Neither overlap reproduced on this Mac; the CI pass is the check.
- **Not verified (R1d):** that the three Pro bar lengths feel usable on a real green (3 m and 10 m are a guess; a putt just over a cut-off gets a much longer bar and may feel twitchy); that Pro is still fair now that the caddie gives only the club; that Easy without the tap feels like a game and not like a toy; Pro's putt bar was not played by hand; the changed help and tutorial text was read, not walked on a phone; the Timed tap button's longer label on a small phone (the phone pass found no overlap).
- **R1c, the cup moves with the round (review: holes, tees and pins never moved):** each hole's pin spot (front, back, left, right or middle of the green) is now drawn from the round's seed (`seededCourse` and `pinSpotFor` in `src/courses.js`; `designHole` takes an optional pin and changes nothing else about the hole: ground, tee, par and length are identical, tested for every spot on all 60 holes). The same seed gives the same cups, so shared links, the daily round, season rounds and bug-report replays all agree. The pin written in each course description is still the default when no seed is given (the course thumbnails and menu preview). Tees do not move yet. No `sim.js` change.
- **R1c, the daily round and the Majors season draw from all ten courses:** the daily round used `seed % 4` (the first four courses); it now uses all ten. The season's four tournaments are four different courses drawn from the season's seed (`tournaments(season)` in `src/season.js`; titles The Open, The Classic, The Invitational, The Championship, each with its course shown). `SEASON_VERSION` is 2: **a saved version-1 season is discarded and a new one starts** (Sego's decision, Dec 23), including a pasted version-1 save code, which is refused. `TOURNAMENTS` is gone; use `tournaments(season)`.
- **R1c, `BUILD` bumped `0.4.0` to `0.5.0` (Sego's decision, Dec 22):** **old share links now say they were made on another build, and the daily seed changes** (it is made from the date and `BUILD`), so today's daily round is a different round from the one the old build gave. It versions links, the bug-report log and the daily seed; it is not the app version (the tag `v0.21.0` is still to come).
- **R1c, baselines updated with `--update` on purpose:** `tools/fingerprints.baseline.json`: the 30 `round/*` rows moved (the scripted rounds now play to seeded pins); shot, layout, terrain and wind rows are unchanged; 11 rows are new (`pins/<course>` and `season/draw`). `tools/balance.baseline.json`: group means moved by under 0.6 stroke (for example Standard caddie +0.4 to +0.3, Pro caddie +0.7 to +0.1); single cells moved by up to 3.6 strokes (8 rounds a cell, and the pins changed); the rivals are identical. Still flagged as too hard for the caddie on Standard: Kingsbridge Old Town hole 5 (+3.1), Sea Cliffs hole 2 (+2.9), Palm Cove hole 2 (+2.0, newly flagged; it moved with its pin). Nothing tuned.
- Tests: 105 pass (new: `test/pins.test.js`; season tests updated; one for the version-1 drop). Determinism clean. Smoke and the emulated phone pass are clean; in the browser an old saved season was dropped, a new one started and a season hole played on a drawn pin.
- **Not verified (R1c):** how the five pin spots feel in play (a pin near a bunker or a slope edge may be harsh or too easy: not walked hole by hole); whether the ten-course daily and season are fair (the courses differ in difficulty: Palm Cove, Sea Cliffs and the two city courses are harder for the scripted caddie); the share-link "other build" warning shown on a real old link; the Majors screens with a hand-played season.
- **Roadmap and docs:** `docs/Golf roadmap.md` now says Release 1.5 is under way and ticks R1a to R1c; `HANDOFF.md` and `PROJECT_STATE.md` are updated.
- **R1b, the Pro caddie's putt power (sim.js, approved by Sego):** `caddie()` found its power with a prediction that ignored the round's rules, so on Pro (greens 28% faster) a 1 m putt was advised at 17% and rolled 5.2 m past. It now passes the rules through (`powerToTravel(..., r.rules)`: three lines in `src/sim.js`). Advice only: shots, wind, strokes and every fingerprint are unchanged (68 of 68), no `--update` of the fingerprints. A new test (`test/caddie.test.js`) fails without the fix.
- **R1b, balance baseline updated with `--update`, on purpose:** only the 20 Pro rows moved (caddie and human on all ten courses); Easy, Standard and the rivals are identical. The Pro caddie player went from +16 to +23 over par per round (4 to 6 pick-ups) to about -2 to +4, and the Pro human-like player moved with it (the invented stand-in uses the caddie's power). Numbers: see the commit and `tools/balance.baseline.json`.
- **Not verified (R1b):** that the advice feels right on a real Pro green with the new putting bar (checked by prediction on flat and sloped greens in the sim, not by hand); the Pro rows come from 8 rounds a cell (about plus or minus 1 stroke), and the scripted players are stand-ins.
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
