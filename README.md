# Prime Time Golf v0.32.0

**Play it now:** https://swagatamsarkar.github.io/prime-time-golf/ (keyboard and mouse, or touch on a phone)

It opens with a short Prime Time Games intro (tap or press a key to move on; `?intro=off` skips it). Added to a phone's home screen, it has its own icon.

**Golf in your browser, presented like a TV broadcast.** A stylized 3D arcade game (Three.js + Vite): ten courses, wind, water and hills, a caddie, and a Majors season against computer rivals. Nothing to install, no account, nothing sent anywhere.

![A drive on Sea Cliffs under a blue sky, past the lighthouse](docs/screenshots/drive.jpg)

| | |
| --- | --- |
| ![The top of the backswing on Palm Cove](docs/screenshots/cove.jpg) | ![The ball in flight on Meridian Links, past the windmill](docs/screenshots/flight.jpg) |
| Palm Cove: lagoons, palms and a volcano | The broadcast camera follows the ball on Meridian Links |
| ![Aiming a drive on Alpine Meadows](docs/screenshots/aim.jpg) | ![Home screen](docs/screenshots/menu.jpg) |
| Aiming on Alpine Meadows, with the beginner helper | Home screen: picture tiles for a new round, the daily round, the Majors season and challenges |

## Highlights

### Play
- **A full bag:** driver, fairway wood, 5, 7 and 9 iron, wedge, sand wedge and putter, each with its own distance and curve.
- **Hold, release, then time it:** hold to charge the power, release to set it, and tap again as the marker crosses the green middle. Early hooks, late slices (switch it off on the home screen). Putts are not timed, and neither is anything on Easy. The power bar runs back down after 100%, so let go in time, and on a phone you can slide your thumb off the swing button to cancel.
- **A putting bar that fits the putt:** on Easy and Standard the bar is scaled to the distance (a 2 m putt is a short hold); on Pro it has three fixed lengths (up to 3 m, up to 10 m, longer) so it does not give the distance away.
- **Pins in different places:** each hole has five pin spots, drawn from the round's seed, so the daily round and a shared link play the same pin.
- **Putting slope grid** on the green (G), and a **caddie** (C) who picks the club, aim and power (on Pro the caddie names the club only: the aim and the power are yours).
- **A coach line:** a short on-screen comment after each shot ("Pushed right: the wind pushed it right", "Left it 2.4 m short") and, on Easy, a tip before one (a bunker, a crosswind, a headwind, an uphill lie). Easy gets both, Standard the comment after the shot, Pro none; Settings can switch it off.
- **Haptics:** on a phone that supports it (Android), a short buzz on the strike and a pattern when the ball drops; Settings can switch it off.
- **A low putting camera:** with the putter the camera drops behind the ball and looks along the line to the cup.
- **Learn to play:** ten short hands-on steps on a practice hole (aim, power, the accuracy tap, clubs, the caddie, calling a swing off, rough, sand, reading a green, putting). Each passes only when you do it; skip any, leave at any time, or replay one from the list. Nothing counts towards records.
- **Help for new players:** a new player can go straight to the first tee on Easy, where a beginner helper sets the club, aim and power mark and explains the words. Settings can switch it off.
- **A dressed course:** blue skies, planting and woodland, a landmark for each course, tee furniture, and synthesised ambience and music.
- **Wind and terrain:** drag, gusts, slopes, bunkers, water, trees and out of bounds, all in a deterministic sim.

### Modes
- **New round:** pick a course, six holes.
- **Daily round:** the same for everyone on a given day, on any of the ten courses.
- **Share links:** copy a link that opens the same course and seed.
- **Majors season:** four tournaments drawn from the ten courses against seven rivals, with leaderboards, season standings, saved progress and a save code to move a season to another device.
- **Challenges:** closest to the pin, longest drive and a putting contest, with a best kept per course.
- **Records and unlocks:** longest drive, holes in one, best hole and round per course, a daily streak, and outfits, ball tracer colours and a course to unlock. *Copy result* shares a short text.
- **Easy, Standard and Pro** difficulty (wind, green speed, size of the tap sweet spot). Easy is the default for a new player and has no timing tap; Pro has gusts, fast greens and no aim guide, only club distances and slope arrows.

### Courses
| Course | Setting | Wind | Par |
|---|---|---|---|
| Meridian Links | links: dunes, pot bunkers, a creek | strong | 23 |
| Cedar Ridge | parkland: oaks and pines, lakes, an island green | light | 23 |
| Mesa Verde | desert: cacti, rock, big drops, an oasis carry | medium | 23 |
| Magnolia National | championship parkland: pines, azaleas, white sand | medium | 23 |
| Sea Cliffs | coastal: clifftop holes over the sea, carries over inlets, a lighthouse | strong | 23 |
| Alpine Meadows | mountain valley: dark pines, glacier ponds, big drops, snowy peaks behind | light | 23 |
| Palm Cove | tropical: palms, turquoise lagoons, an island green | medium | 23 |
| Harvest Hollow | autumn parkland: orange maples, golden turf, a barn on the hill | medium | 23 |
| Liberty Heights | US downtown park: wide avenues, reservoir lakes, a glass skyline and a stadium | light | 23 |
| Kingsbridge Old Town | European old town: hedged and narrow, a canal, church spires and a hill castle | light | 23 |

### Presentation
- **Sixteen golfers:** eight on a men's tour and eight on a women's, each with their own look and strengths (power, accuracy, short game, putting); the women play from forward tees. Pick your tour and golfer on the home screen; a card shows who you are on the first tee. Each tour has its own Majors season and records.
- **Intro, splash and home screen:** the Prime Time Games intro, then an animated title over a flyover of the course, a home screen with picture tiles, and a course picker: a card for each course with its picture and one-line character, over a flyover of the one you choose.
- **Broadcast camera** that follows the ball and cuts to a landing view, with the classic chase view on V.
- **Hole intro, score bug, ball tracer,** deep blue skies on clear days and flat grey ones in other weather, sun shadows and morning, midday or evening light (`?time=morning|midday|evening`).
- **Look:** backdrops are faceted and lit with windows on the towers, and on a desktop the Standard tier adds cricket's screen finish (a light bloom, contrast, saturation, a vignette) and a rim light. Graphics on Auto steps the look down if the frame rate drops.
- **A living sky:** clouds drift, the flag ripples harder in a stronger wind, and now and then a flock of birds or a far-off plane with a contrail crosses the sky (not in rain or with reduced motion).
- **Weather:** clear, overcast, mist and rain (Settings, or `?weather=rain`), with rain streaks and sound. It changes how the course looks, not how the ball flies.
- **Landing effects:** sand and grass kicked up, a water splash, and a sparkle, a sinking ball and a shaking flag in the cup.
- **Backdrops:** real-looking mountain ranges, hills, mesas, a volcano and dunes built from the shared engine's terrain shapes (scaled up and hazed for distance), plus headlands and a lighthouse, a barn, a clubhouse, glass city skylines and an old town with spires and a castle, drawn in code behind each course. Each course has its own horizon colour, so mist and rain keep the course's hue.
- **A grandstand and a gallery** at the last green: a roofed, stepped stand full of spectators behind the pin and small crowds on the rough around the green.
- **Trees:** pines of drooping tiers, lumpy oaks and maples (gold on the autumn course), palms with arching fronds, saguaros, rocks and bushes, all drawn in code, each tree tinted a little differently.
- **Help (H), tutorial and settings:** a pause and help panel with *Copy bug report* (`node tools/replay.mjs report.txt` replays a pasted report through the sim and checks the card), a five-card first-run tutorial, and Settings for sound, ambience, music, the beginner helper, reduced motion, weather, graphics, distances (metres or yards), a left-handed golfer and a colour-blind palette (the timing bar and power bar also carry marks, so they do not rely on colour).

### Made from code
- The golfer, clubs, courses and sound are drawn or synthesised in code. The only third-party files are CC0 skies and ground textures, listed in `public/assets/CREDITS.md`.
- Every round is seeded and replays exactly.

## Controls

| Key or mouse | Action |
| --- | --- |
| Space, three presses | Start the bar, set the power, time the swing |
| Space, hold and let go | The same with a hold: let go to set the power, then press to time it |
| Click the course | Aim at that spot; its distance shows by the cursor |
| Left / Right, A / D, or drag | Aim. One press is a nudge, a held key speeds up, Shift slows it |
| 1 to 8, Up / Down, W / S, or the wheel | Choose a club |
| C | Ask the caddie |
| V | Camera: Broadcast or Classic |
| G | Putting slope grid |
| Space, Enter or a click | Next hole, after holing out |
| Esc | Cancel a swing in progress, or pause; in the menus, go back |
| H | Help and pause (copy a bug report from there) |
| Arrow keys and Enter | Move through the menus and panels |
| Menu button (two clicks) | Leave the round or challenge |
| Any tap or key | Skip the hole intro, or open the home screen from the splash |

**On a phone:** drag to aim, pick a club on the buttons, and use the Hold to swing button. Slide your thumb off the button to cancel a swing.

## Run it from source
You only need this to work on the code. Install the engine from git, then run:
```
npm install --allow-git=all
npm run dev
npm test
npm run build
```

## Code map (`src/`)
- `geom.js`: paths, ribbons, blobs, polygons. `terrain.js`: the height function.
- `design.js`, `themes.js`, `courses.js`: a short hole spec becomes shapes, a surface grid, trees and a validator. To add a hole, add a spec.
- `sim.js`: pure, tested physics and rules (flight, wind and gusts, slope rolling, trees, scoring, the caddie). `season.js`: the Majors season.
- `view.js`, `surface.js`, `skyimage.js`, `skybox.js`: the 3D terrain, painted ground, water and sky. `trees.js`: the code-drawn trees, cacti, rocks and bushes.
- `flyover.js`, `broadcast.js`: cameras. `field.js`: the sixteen golfers (pure data). `golfer.js`: their poses and clubs. `wardrobe.js`: hair, headwear, skirt, glove and shoes. `desk.js`: keyboard and mouse rules (pure). `pick.js`: the picked golfer and their strengths in words (pure); `cards.js`: the golfer cards and their pictures.
- `fx.js`, `weather.js`, `backdrop.js`: landing and cup effects, weather, and distant scenery.
- `stand.js`: the last green's grandstand and gallery. `coach.js`: the coach line's comments and tips, pure and derived from the shot result. `swing.js`: the charge bar, the putting bar and slide-off-to-cancel.
- `tools/`: checks (determinism, fingerprints, balance, smoke, phone pass) and `lookshots.cjs`, the look-test contact sheet; see `QUICKSTART.md`. `menushots.cjs` makes the pictures on the home tiles and course cards (`public/menu/`, `public/courses/`).
- `lesson.js`: Learn to play, the hands-on steps (pure). `guide.js`: the beginner helper on Easy (pure). `tee.js`, `venue.js`, `meadow.js`: tee furniture, landmarks and dressing, planting. `ambience.js`: synthesised ambience and music.
- `records.js`, `challenges.js`: the profile (bests, streak, unlocks) and the three challenges.
- `intro.js`: the Prime Time Games intro, the same file in all four games.
- `main.js`, `index.html`: input, HUD, minimap, splash and menus. `shareplay.js`: seeds, daily round, share links.

The sim is deterministic: the same seed and the same shots give the same round.

## Docs
- `docs/Golf roadmap.md`: the steps and what is done.
- `docs/Prime Time finer output plan.md`: engine and camera rules shared with the other games.
- `CHANGELOG.md`: version history, newest first. `CLAUDE.md`: working rules. `DEPLOY.md`: publishing.
- `public/assets/CREDITS.md`: every third-party asset and its licence.

## Not yet checked
A real phone or laptop, Firefox and Safari (touch, frame rate, download size of about 4 MB of skies and textures), the feel of the timing window and club gaps, and how strong the rivals are.

## Repo and licence
Uses the shared engine, pinned to a tagged release in `package.json` ([prime-time-engine](https://github.com/SwagatamSarkar/prime-time-engine)). The build is published to GitHub Pages from `main`. Licence: [all rights reserved](LICENSE); you may play the published game.
