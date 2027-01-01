# Handoff: Prime Time Golf v0.32.0 (golf is paused)

> **Jan 1, 2027: v0.32.0.** Engine v0.27.0. Learn to play (`src/lesson.js`, ten hands-on steps on a practice hole) and the lead arm at the top of the swing. Read `CHANGELOG.md`. **Owed:** a real phone play test of the lessons.

> **Jan 1, 2027: v0.31.0, a polish pass, on `feature/polish-pass`. Not pushed, merged or published.** Engine v0.26.0. Intro over the live flyover, 150 m longest-drive toast, 44px tap targets, short-shot camera, Meridian Links scenery (waiting for Sego's approval before any other course), top-of-swing and finish. Read `CHANGELOG.md` for the details and what is not verified.

> **Dec 31, 2026: v0.30.1.** 0.30.0 added the Prime Time Games intro (`src/intro.js`, `?intro=on` to force it); 0.30.1 added a home-screen icon. Golf stays paused.

> **Dec 30, 2026: v0.29.1. Golf is paused (Sego); read this block first.** Older blocks below are history.
> - **State:** W1 to W5, E1, E2 and the balance change are merged. The rest of `docs/Golf roadmap.md` comes later, when Sego asks.
> - **Seen, left alone:** the women's Long hitter is about 0.6 a round stronger than their All-rounder and the Wedge artist about 0.4 weaker (scripted player). Sego approved the ratings; ask before changing them.
> - **Not verified:** a real phone or laptop, Firefox, Safari; the new sky in morning and evening light on every course.

> **Dec 30, 2026: v0.29.0 (E2: course picker cards).** README pictures are re-made. Golf pauses once this and the balance PR are in; the rest of the roadmap comes later.

> **Dec 30, 2026: v0.28.0 (E1: home screen picture tiles, bluer clear-day sky).** Sego asked for blue skies (the old ones looked cloudy). Next: the balance PR (sim, waits for the balance run), then E2, then pause golf. README screenshots still show the old menu and sky: remake them (`tools/shots.cjs`) with E2.

> **Dec 30, 2026: v0.27.1.** The 0.27.0 deploy failed its phone check (the home screen overflowed sideways phones on CI's fonts), so 0.27.0 was never published; 0.27.1 fixes it. PR #39 was merged while that check was still running: wait for the phone check on view PRs that change the menu.

> **Dec 30, 2026: v0.27.0 (W5: the golfer picker) is merged (PR #39). Read this block first.**
> - **State:** tour switch and picker on the home screen (`src/pick.js`, `src/cards.js`), the card on the first tee. View only; physics fingerprints 119 of 119.
> - **Sego (Dec 30):** golf pauses after E1 and E2; the rest of the roadmap comes later. The daily round and challenges stay on the picked golfer. The game never shows golfers very close, so no time on close-ups. Merge without waiting for checks that don't matter to the change.
> - **Next, in order:**
>   1. A small **sim** PR for balance (approved): the women's rivals are not adjusted for the scripted women scoring about a stroke a round better than men; the women's Fairway metronome and Wedge artist (about 0.8 behind their all-rounder) and the men's Long hitter may be weak (`tools/golferbalance.mjs`, `src/ratings.js`, `src/season.js`). Re-measure first; it waits for the balance run.
>   2. **E1:** home screen with picture cards and a splash in the style of the newer games (much of the splash exists).
>   3. **E2:** course picker cards with picture, identity line and flyover, without the length choice. Then pause golf.
> - **Seen, not fixed:** a shared link's note on the home screen is overwritten by the records line when the splash closes (older than W5); easy to fix in E1.
> - **Not verified:** a real phone or laptop, Firefox, Safari.

> **Dec 30, 2026: v0.26.0 (W4: seasons) is merged (PR #37), tagged and live. Read this block first.**
> - **State:** a season and records per tour, ratings shape the rivals, `SEASON_VERSION` 3 (an old season is restarted, Sego's choice). Every check passed, balance included (no drift). Physics fingerprints 119 of 119; the rival rows of the balance baseline moved.
> - **Judgment call to confirm:** the daily round and the challenges now use the chosen golfer and count towards that tour's records (default golfer unchanged).
> - **Open:** women's rivals are not adjusted for the scripted women scoring about a stroke a round better; golfer tuning was to wait until after W4 (Sego): women's Fairway metronome and Wedge artist and the men's Long hitter may be weak.
> - **Left for W5:** faces too small to read on a hole, squarish shoulders, ragged lines at tank top shoulders (engine), skull-cap look of crop and shaved hair, hair through visor bands.
> - **Next:** W5 (tour choice and golfer picker), then E1 and E2, then golf freezes. View-only PRs may merge without waiting for the balance run; sim PRs wait for it.

> **Dec 30, 2026: v0.25.0 (W3: ratings, women's distances, forward tees) is merged (PR #35), tagged and live. Read this block first.**
> - **State:** every check passed, balance included (no drift). `src/ratings.js` holds the step sizes and the women's speed (0.9) and hole share (0.83).
> - **Next:** W4 (seasons). Sego (Dec 30): a season in progress is restarted.
> - **Balance, left for after W4 (Sego):** women's Fairway metronome and Wedge artist and the men's Long hitter may be weak; women score about a stroke better than men.
> - **CI:** view-only PRs may merge without waiting for the balance run; sim PRs wait for it (about 37 minutes on PR #35).

> **Dec 30, 2026: v0.24.0 (W2, figures) is merged (PR #32) and tagged. Read this block first.**
> - **State:** W1 (PR #31) and W2 (PR #32) are merged; engine pin v0.25.0. In `package-lock.json` only the pin entry changed in W2; its app version still says 0.22.0 (fix with the next version bump).
> - **Next:** W3 (ratings, women's distances and forward tees; a sim change). Sego approved the step sizes (Dec 30): per rating step about 2% club speed for power, about 8% for spread, short-game control and putting; all-neutral gives today's numbers.
> - **CI:** view-only PRs may merge without waiting for the balance run (Sego, Dec 30); sim PRs (W3, W4) wait for it.
> - **Sego judges the looks from frames** (`tools/golfersheet.cjs`). Sego can't play-test on a phone or laptop for now.
> - **Seen, not fixed:** shoulders a bit square; close up, ragged lines at the shoulders of the tank tops (engine) and skull-cap-like crop and shaved hair; faces too small to read on a hole (W5's card); small patches of leg through a skirt at the finish; on a sideways phone the score message crosses a cheering golfer. README screenshots and `og.jpg` still show the old figure (small in them).
> - **Dev server:** stop it by port (`kill $(lsof -t -iTCP:5199 -sTCP:LISTEN)`), not by the `npm run dev` pid.
> - **Tennis** could use the frames later (engine pin, one line; hair would move to the engine). It is frozen: only if asked.

> **Dec 30, 2026: v0.23.0 is out and golf is open.** Golf freezes after W1 to W5, E1 and E2 (E2 without the length choice, which needs C1); W1 and W2 are built; next is W3 in `docs/Golf roadmap.md`, one slice per session (Sego approved the sixteen names and ratings, Dec 30). Freeze notes below are history.

Last updated Dec 30, 2026. Read this first, then `PROJECT_STATE.md`, `QUICKSTART.md`, `CLAUDE.md`, `docs/Golf roadmap.md` (Release 1.5), `docs/Independent review (Dec 22, 2026).md`, `docs/Balance report.md` and `docs/Lessons learnt (golf).md`.

## Freeze status (Dec 28, 2026): v0.22.0, golf is frozen again: bug fixes only
**0.22.0** (engine pin v0.22.0): a new golfer with a sculpted face and loose polo and trousers, a back light, desktop controls and a left-hander fix (CHANGELOG). The sim is untouched. **Not verified:** a real phone, laptop trackpad or GPU, frame rate, how the swing feels in motion, Firefox and Safari. Tagged `v0.22.0`.

## Earlier: the v0.21.0 freeze (Dec 23, 2026)
Everything below this line is history. Release 1.5 (R1a to R1d, R2) and the R2 polish (tree sway, the putting camera sliding aside on a long putt, a cheering crowd, terrain backdrops for the coast, city and old town with stronger desert ridges) are merged; the splash note says desktop is best; the README shots and the splash and menu backdrops are re-made (and a start-up bug that put the wrong sky and hills behind the splash and menu is fixed); `package.json` says 0.21.0; the plan file's Status and the roadmap are updated in all four repos. **Bug fixes only until tennis is upgraded.**
**Owed by Sego:** the hand-play list below and the real-phone checks (frame rate with the terrain, trees, sway and crowd; mist and rain on all ten courses; the coach wording; the stand and crowd on every course; vibration on Android). Fix what he finds as small bug-fix PRs.
History: the golfer's face looked poor close up; it is drawn by the engine's figure rig (`figure/rig.js`), so the fix is an engine change, a new engine tag and a pin bump here (and it changes tennis and baseball too). Discoverability (GitHub topics, a sitemap and structured data, an itch.io page) is not started. Next project: the tennis upgrade (`docs/Lessons learnt (golf).md` section 7 has the questions to ask Sego first).

## What Sego decided
- **Order:** Step 7 (done, merged), then **R1 (make it a game)**, then **R2 (one visual pass)**, then the v0.21.0 docs bump and tag, then freeze (bug fixes only) until tennis is upgraded. Gamepad is dropped; LPGA (women's game), shot shape and spin, weather that changes play are backlog.
- **`BUILD` in `src/main.js` is to be bumped** (the old rule never to bump `BUILD = '0.4.0'` is replaced). Do it in R1 with the pin and daily-round change. It feeds share links (`main.js:237`), the bug-report log (`447`) and the daily seed (`651`), so say in the CHANGELOG that old links and the daily seed change.
- **Trees:** the CC0 tree pack needs Sego's go-ahead before any asset is added (ask when R2 reaches trees). Credit anything added in `public/assets/CREDITS.md` and `ASSET_MANIFEST.md` (a test enforces it).
- **Tag v0.21.0 at the freeze, from `main`**, after the docs are bumped in all four repos (CHANGELOG, README, roadmap, plan Status; the plan file identical in all four; docs-only branches and PRs in the engine, tennis and baseball repos). `BUILD` is not the app version: do not confuse them.
- **Workflow:** feature branch, push, PR, **wait for all checks**, merge, tag from `main`. Never push to `main`. Commit trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Ask before changing the sim (`src/sim.js`) in any way; say plainly what could not be verified. One slice per session.

## State
- `main` has v0.20.0 plus: the land belt and less haze on the backdrops (PR #2), the splash veil removed (PR #3), and Step 7 (PR #4): `tools/smoke.cjs`, `determinism.mjs`, `fingerprints.mjs` (+ baseline), `balance.mjs` (+ baseline), `shots.cjs`, `lib/scripted.mjs`, the `checks.yml` jobs (test, sim, browser, phone, balance) with `pages.yml` deploying after them, and the docs. 88 + 3 tests pass. Engine v0.10.0 is pinned.
- Not yet run: `tools/shots.cjs` (README screenshots and `public/og.jpg`; do it after R2 so it shows the final look; the `og.jpg` row in `ASSET_MANIFEST.md` is marked "added in").
- `docs/Lessons learnt (golf).md` is uncommitted work from this session if it is not on `main`: commit it. Copy it into the engine's `docs/` at the plan update.

## R2 status (Dec 23, 2026): merged to `main` as PR #13 (all eight checks green)
**Everything in R2's scope is built** (all look-only; `src/sim.js`, `DIFFS` and the fingerprints untouched; 117 tests): `tools/lookshots.cjs` (contact sheets); less backdrop haze in weather and a per-theme horizon colour; backdrops from the engine's terrain shapes (`TERRAIN_RING` in `src/backdrop.js`; coast, skyline and old town still drawn); code-drawn trees (`src/trees.js`; no asset pack, Sego chose that); a low putting camera and 0.1 m tee markers; the picture shifted up 14% on short landscape screens, with `tools/mobile.cjs` checking the ball, feet, head and cup against the HUD; the desktop grade eased (`POST_LOOK.day` in `main.js`); the coach line (`src/coach.js`, `#coach`, Settings toggle); a grandstand and gallery at the last green (`src/stand.js`); Open Graph and Twitter tags, `public/og.jpg`, README screenshots re-made; haptics (`buzz()` in `main.js`, Settings toggle, Android only).
**What is left before the freeze, in this order:**
1. **Sego's checks** (nobody else can do them): the R1 hand-play list below, and the R2 look on a real phone: frame rate with the terrain backdrops and trees (more triangles; never measured on a GPU), mist and rain on all ten courses, the coach wording and thresholds in real play (first guesses: a miss over 6% of the shot length, a crosswind of 3 m/s), the stand and gallery on every course, vibration on an Android phone. Fix what he finds as small bug-fix PRs.
2. **DONE (merged Dec 23): the optional polish** (tree sway, the sideways putting-camera nudge, terrain backdrops for the coast, city and old town with stronger desert ridges, the cheering crowd). Nothing here is left to do.
3. **DONE: the v0.21.0 docs bump** (CHANGELOG, README, QUICKSTART, PROJECT_STATE, roadmap, plan Status in all four repos; screenshots, banner and `public/og.jpg` re-made at v0.21.0). The tag `v0.21.0` is put on `main` once the bump PR (#22) has merged.
4. **Then the freeze** (bug fixes only) until tennis is upgraded. Backlog (look, from outside feedback on the final README shots): the far mountains still read pale and ghostly, the terrain hills are smooth and cone-like, and the trees are very dark; all are look-only and wait for the freeze to end. Backlog: LPGA, shot shape and spin, weather that changes play, a free first water ball on Easy (needs `sim.js`), tuning the Pro rivals (after hand play), the Kenney Nature Kit trees (CC0; its download needs a browser click, it could not be scripted).
**Not verified anywhere:** everything on a real GPU and phone (frame rate, touch feel, safe-area insets, vibration); how the coach, stand and trees read in real play; the real rivals' strength.

## R1: make it a game (R1a to R1d done on Dec 23; R1d merged as PR #12; the R1 hand-play list is Sego's to do; R2 is under way, see above)
**Merged on `main`:** R1a (PR #8: Pro without the guide, putting bar scaled to the putt in `src/swing.js`, slide-off-to-cancel, bar runs back down, HUD throttled to about 15 Hz and rebuilt only where it changed, portrait par and length, "Caddie" on touch screens), R1b (PR #9: `caddie()` passes the rules to `powerToTravel`; the one `sim.js` change Sego approved; Pro rows of the balance baseline moved), R1c (PR #10: pins drawn from the round seed via `seededCourse`/`pinSpotFor` in `src/courses.js`, `designHole(spec, theme, {pin})`; daily round on all ten courses; the Majors season draws four different courses from its seed with `tournaments(season)`, `SEASON_VERSION` 2, an old season is discarded; `BUILD` 0.5.0; fingerprint and balance baselines updated with `--update` on purpose). Every PR has its "Not verified" lines in the CHANGELOG (Unreleased).

### R1d, the next slice (Sego's answers to the Dec 23 review; ask before any `src/sim.js` change or `DIFFS` field: none is needed)
All in `src/main.js` and `src/swing.js`, no baseline changes expected (the balance and fingerprint tools call the sim directly):
1. **Pro caddie = club only.** On Pro, C and the Caddie button (`askCaddie`, main.js) set the club only: no aim change, no `tipPower` gold mark, a toast that names the club. Easy and Standard keep the full caddie. `S.caddie` is not changed.
2. **Pro putts use a few fixed bar ranges** (about three: short, medium, long, chosen from the putt distance; propose the cut-offs from `puttBarCap` and show Sego). Today the scaled bar puts 2/3 of the bar about 0.35 m past the cup on every putt, which gives the distance away. Easy and Standard keep the scaled bar. `puttCap` is set in `recompute()` from `puttBarCap(S.distToPin(round), round.rules)`; add a Pro branch (e.g. `puttBarRange(distance)` in `swing.js` with tests).
3. **Easy is the default** when `localStorage` `golf-diff` is missing (`menuDiff`, main.js, falls back to `'standard'` today); a saved choice is kept. Note the season uses `menuDiff`, so a new player's season is Easy; the daily has no difficulty.
4. **No timing tap on Easy:** in `swingRelease` the tap starts when `timed && club !== 'putter'`; skip it when `round.rules.id === 'easy'` (the sim treats no timing as 0). Update the tutorial step "Time the tap" and the help text. Standard and Pro unchanged.
- **Not in R1:** a free first water or out-of-bounds ball per hole on Easy (needs `sim.js`, penalty added in `stepRound`; Sego did not choose it); tuning the Pro rivals (hand play first); tees from the seed.
- Then: tests, `npm test`, determinism, fingerprints (should match), smoke, phone, CHANGELOG entry with "Not verified", PR, wait for all checks, merge. Then **stop and give Sego the R1 hand-play list** (below). Do not start R2 or tag v0.21.0.

### Hand-play list to give Sego after R1d (what could not be verified)
Phone and laptop, three rounds, Pro and Standard and Easy: (a) Pro feels hard but fair with no guide (club distance text, slope arrows only, wind from the wind readout); the Pro rivals (about par) against a player without the guide; (b) the putting bar on Easy and Standard feels right on 1 m, 3 m and 10 m putts, and the Pro fixed ranges are usable; (c) slide off the swing button to cancel on a real thumb (36 px slack is a guess), slide back on, the red "Release to cancel" state; (d) the bar running back down after 100%; (e) charge stutter on a real phone (only timed under a 6x CPU throttle: about 13 ms average per update); (f) pins: five spots per hole, any harsh pin next to a bunker or slope edge; the holes flagged hard (Kingsbridge Old Town 5, Sea Cliffs 2, Palm Cove 2); (g) the daily round on the ten courses, a new Majors season drawing four courses (an old saved season is dropped), an old share link showing the other-build note; (h) portrait par and hole length, the "Caddie" label on touch; (i) Easy as the default on a fresh profile and no timing tap.

### Working notes from this session
- One slice per branch and PR; wait for all eight checks (the CI balance job takes about 23 minutes; a docs-only PR skips the workflow); merge with `gh pr merge N --merge`; never push to `main`. PR bodies end with the Claude Code line from the attribution reminder; commits end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
- To update the balance baseline in one run: `node tools/balance.mjs --update > out.txt` (about 20 min, no browser tools meanwhile), then compare `git diff tools/balance.baseline.json` with `git show HEAD:...`; say in the commit which rows moved and why.
- Browser checks: `npm run dev -- --port 5199` (stop it by its pid afterwards), then `node tools/smoke.cjs` and `node tools/mobile.cjs`; Playwright comes from cricket's `node_modules` (read-only). The two scratch scripts used this session (new-behaviour check and the CPU-throttled stutter timing) were in the session scratchpad and are not in the repo: `window.__golf.hudStats` (calls, ms, max) is the hook for timing.
- macOS `sed -i` needs `-i ''`; prefer Python for multi-line edits. Long `sleep` loops in a tool call can be killed when the session ends: keep waits under about 9 minutes.
- Open PR #7 (CodeQL test fix) is unrelated; check whether it was merged.

## R2: one visual pass, fixed scope
Order: (1) a **look-test contact-sheet tool** (every course x a few weather settings x splash, one image; model: cricket's `tools/lookshots.cjs`, read-only), so every later change is judged on frames. (2) a low **putting camera**; **HUD kept off the ball** on a landscape phone (the layout tool only checks controls against each other: extend it to check the ball and golfer's feet); **smaller tee markers** (`view.js` spheres, radius 0.18 against a 0.28 ball). (3) the **desktop grade** on Cedar Ridge: compare with `?post=0`; a **per-theme horizon colour** instead of the fog taken from the overcast sky photo (`relight()` in `main.js`, `skybox.js`). (4) **backdrops from the engine's `@prime-time/engine/scenery/terrain.js`** (`makeTerrain`, ids such as `rolling-hills`, `snow-range`, `jagged-alps`, `desert-ridge`, `volcano-cone`, `tree-line`), scaled up about 3 to 4 times (they are built for about 300 m views; golf's ring is 700 to 1700 m); keep the land belt and the city skylines in `src/backdrop.js`. Import by package name, never copy. (5) **trees** (ask first), a **grandstand and gallery** at the last green, **Open Graph tags** and the image, **haptics** (`navigator.vibrate`) on the strike and the cup. Then run `tools/shots.cjs` (README screenshots, banner, `OG=1` for `public/og.jpg`).
- Done when: before and after frames approved by Sego and a real phone checked.

## Standing rules
Never leave a `file:` engine dependency. Installing the engine from git needs `npm install --allow-git=all`. `LICENSE` is all rights reserved. Only CC0 assets. The cricket repo is read-only (golf's browser tools use its `node_modules/playwright`, or set `PLAYWRIGHT`). Validate workflow YAML before pushing (`npx -y @action-validator/cli`). Do not edit files while a browser tool runs against the dev server. A visual change must not move the fingerprints. Browser tools: Chromium flags `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`; seed `localStorage` `golf-settings` with `{"tut":true}`; dev server `npm run dev -- --port 5199`, stopped when done; CI sets `SLOW` and installs Playwright with `--no-save`.

## Still not verified
Everything visual on a real GPU and phone; auto quality stepping back up; touch feel, frame rate, safe-area insets, download size; a hole in one, a won tournament, a finished season, the rain sound; the rivals' strength and the feel of Easy and Pro (the balance run is scripted players only: `docs/Balance report.md`); the colour-blind palette with a colour-blind player. Hand-play list: `docs/HANDPLAY_v0.20.md`.

## After the freeze: tennis
Open: the figure-size cap in the three `test/figuresize.test.js` files; cricket-extraction decisions for engine phase 2; sharing the season code with tennis through the engine. Ask Sego for tennis goals first (`docs/Lessons learnt (golf).md` section 7 has the questions).
