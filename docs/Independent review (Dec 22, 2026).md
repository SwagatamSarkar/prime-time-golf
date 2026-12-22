# Prime Time Golf: independent review

Dec 22, 2026 · @Swagatam Sarkar

Reviewed v0.20.0. **Recommendation: do not freeze golf after step 7 yet.** Make Pro a real challenge and fix the swing first, then add the CI checks, then do one bounded visual pass, then move to tennis.

The base is sound: a pure, seeded sim, 88 passing tests, a clean build and a phone layout tool. The weakness is that the game gives away the answer.

## 1. Too easy: the guide solves each shot

The white line and end dot run the real physics with the real wind, and update while you charge. On the green they include the break, and putts have no dispersion or timed tap. You can hold until the dot reaches the hole and let go.

I had a scripted player follow the dot, with small human-like errors in release, aim and tap timing:

| Player | Score to par, per 6 holes |
| --- | --- |
| Follows the dot, Easy | −1.7 |
| Follows the dot, Standard | −1.3 |
| Follows the dot, Pro | −0.9 |
| No preview, no wind or slope reading, Standard | +1.7 |
| Best season rival (average) | 0.0 to +0.3 |

The guided runs are 600 holes each and the no-preview run is 180. The guide is worth about 3 strokes a round, and Pro is still under par. On the four season courses the Standard player averaged about −2.1, so the Majors are easy to win. It also took 1.2 putts a hole.

**Change:** remove the guide in Pro only. Easy and Standard stay as they are.

| Setting | Full shots | Putts |
| --- | --- | --- |
| Easy | Full preview, as now | Full preview, as now |
| Standard | Full preview, as now | Full preview, as now |
| Pro | Club distances only | Slope arrows only |

With no preview, and no reading of wind or slope, the scripted player averaged +1.2 on Pro over 180 holes. Pro rivals score about 0.6 better per round than Standard ones, so check their strength in play. Standard Majors stay easy to win.

## 2. Swing and putting feel

- **Short putts are twitchy.** A full bar is a 53 m putt and fills in 1.25 s. A 2 m putt is a 0.25 s hold, and one 60 fps frame moves a 1 to 5 m putt by 0.2 to 0.5 m. Scale the putting bar to the distance, with the target near two thirds.
- **No way to back out on a phone.** Cancel is the Esc key only, so lifting your thumb always swings. Add slide-off-to-cancel.
- **The bar sticks at 100%.** Let it travel back down so an overshoot can be recovered.
- **The panel says “at 70%” before you touch anything.** Preview the caddie’s power instead, or show nothing.
- **Possible phone stutter.** While charging, each step re-runs the prediction and rebuilds the HUD, club buttons included. I read this in the code and did not time it on a device.

## 3. Repetition

- Holes, tees and pins never move. Only wind and shot scatter change. Draw the pin (and later the tee) from the round seed.
- The daily round picks from 4 of the 10 courses (`seed % 4`), and so does the season.
- Every course is 6 holes, par 23. 24 of the 60 holes bend; the opening holes I viewed are straight corridors. When you add depth, prefer risk-and-reward holes (a carry or a cut corner) over an eleventh course.

## 4. Visuals

In order of value for effort:

1. **A putting camera.** Putts use the same high, distant view as drives. Go low behind the ball.
2. **Keep the HUD off the ball.** On a landscape phone the power bar and club row cover the golfer’s feet and the ball. The layout tool only checks controls against each other.
3. **Shrink the tee markers.** They read as two giant golf balls.
4. **Fix the desktop grade.** On Cedar Ridge the trees are flat, dark, heavily saturated shapes. The phone view, which skips this finish, looked softer on the courses I saw (different courses, so compare with `?post=0`).
5. **Better trees.** The CC0 tree pack that step 2 is waiting on is probably the biggest single gain.
6. **Better horizons.** Hills are flat green blobs and the Palm Cove mountains are plain cones.

Cricket feels alive largely because its ground is full: stands, crowd, scoreboard, buildings. Golf needs one version of that, such as a grandstand and gallery at the last green.

## 5. Small fixes

- `BUILD` in `main.js` is still `0.4.0`, so a shared link cannot warn that courses or physics have changed.
- Portrait phones hide the par and hole length.
- The phone button says “Caddie (C)”.

## 6. Against peers and Prime Time Cricket

Golf is ambitious for a free browser game, but behind established mobile, indie and console games, and well behind Cricket. The peer view comes from store pages and reviews, not from playing them.

| Compared with | Where golf stands |
| --- | --- |
| Free browser golf | Likely ahead: one [roundup](https://playgama.com/blog/top-games/top-9-golf-games-january-2026/) is mostly small arcade, puzzle and mini golf games. Golf has full 3D courses and a season. |
| [Golf Clash](https://apps.apple.com/us/app/-/id1089225191) | Behind: players allow for wind, slope and spin, against live opponents. |
| [A Little Golf Journey](https://nintendoworldreport.com/review/58667/a-little-golf-journey-switch-review) | Behind on variety: 100 holes in 10 areas, against 60 holes on 10 courses. |
| [PGA TOUR 2K25](https://2k.com/games/pgatour-2k/pgatour-2k25/up-your-game/beginners-guide/) | Not a fair fight: fade, draw, loft and spin control, and far richer presentation. |

| Area | Cricket | Golf |
| --- | --- | --- |
| Core skill | 18 batting shots, timing, footwork, full bowling control | Aim, power and one timing tap, with the result previewed |
| Opponent | A bowler that learns how you score | Rival scores simulated from a skill rating |
| Venues | 80 grounds | 10 courses |
| Atmosphere | Stands, crowd, commentary, replays, night | Weather and backdrops; no gallery, commentary or replays |
| Checks | Smoke, determinism, balance and phone tools | Unit tests and a phone layout tool |

The biggest gap is depth of decision, more than graphics. Golf’s opening is relaxed, full-course play from a link, with no install or purchases. Do not chase Golf Clash or 2K on content.

## Proposed roadmap

| Order | Release | Contents | Done when |
| --- | --- | --- | --- |
| 1 | Make it a game | No guide in Pro, Pro rival check, putting bar, cancel, moving pins, daily on all courses, small fixes | You play 3 rounds on phone and laptop and Pro feels hard but fair |
| 2 | Step 7 as planned | CI checks, with the balance run built on a scripted player | Fingerprints and balance baseline recorded |
| 3 | One visual pass, fixed scope | Items 1 to 6 above and one grandstand | Before and after frames approved by eye, real phone checked |
| 4 | Freeze, then tennis | Bug fixes only |  |

Release 1 goes before step 7 because it changes scoring, and may change physics. Baselines recorded first would need redoing.

**After the freeze, first addition:** holes that force a choice, such as a risky carry against a safe layup. They add decisions on every difficulty, including Standard.

**Park:** steps 8 to 12 (gamepad, commentary, night, match play, localisation, online) and the women’s game.

**Carry into tennis:** measure difficulty with a scripted player from the first release, and play-test the core control before adding presentation or modes.

## Limits of this review

- Screenshots came from a headless browser with software rendering, so real GPU colour and frame rate may differ.
- I did not feel the controls or hear the audio.
- The scripted player is simple. A careful person may well score better than it did.
