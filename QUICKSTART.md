# Prime Time Golf: Quick Start (v0.32.0)

Live build (GitHub Pages, from `main`): https://swagatamsarkar.github.io/prime-time-golf/

Needs Node 22 (CI uses 22; the sim fingerprints also match on 24) and a modern browser (Chrome or Edge recommended).

```
cd prime-time-golf
npm install --allow-git=all      # the engine comes from git; .npmrc allows it for npm ci
npm run dev                      # http://localhost:5173
```

| Command | Purpose |
| --- | --- |
| `npm test` | Unit tests (`node --test "test/*.test.js"`), no browser, about a minute |
| `npm run build` | Static production build in `dist/` |
| `npm run preview` | Serve the production build locally |

## Playing
`?intro=on` forces the Prime Time Games intro (it is skipped for automated browsers) and `?intro=off` skips it.

1. A first-time player can choose **First time? Play now** on the home screen (Easy, with a beginner helper). Otherwise: any key or click on the splash, then **New round**, pick a course card and **Tee off**. Six holes. Pick your tour and golfer on the home screen.
2. **Swing:** press Space (or click the course) to start the bar, again to set the power, and again as the marker crosses the green middle (the timed tap; early hooks, late slices). Holding Space and letting go to set the power also works.
3. **Left and right** (or drag, or click the course) aim, **up and down** (or Q and E, keys 1 to 8, or the wheel) pick the club, **C** asks the caddie, **G** shows the putting slope grid, **V** switches the camera (broadcast or classic), **H** or the Help button shows every control.
4. Other modes: **Daily round**, **Majors season** (four tournaments against seven rivals), **Challenges**, **Records and unlocks**. Settings has sound, weather, graphics, units, handedness, a colour-blind palette and reduced motion.

URL parameters (for testing): `?quality=low|standard`, `?weather=clear|overcast|mist|rain`, `?time=morning|midday|evening`, `?post=0` (no screen finish).

## Checks (Step 7)
All of these run in CI (`.github/workflows/checks.yml`). The first three need no browser.

| Command | What it checks | Time |
| --- | --- | --- |
| `node tools/determinism.mjs` | every course and difficulty over many seeds repeats exactly, replays from a bug-report log to the same card, does not depend on order | 40 s |
| `node tools/fingerprints.mjs` | 119 hashes of fixed shots, wind, layouts, terrain and scripted rounds against `tools/fingerprints.baseline.json`. `--update` only when play is meant to change | 10 s |
| `node tools/balance.mjs` | scores by course and difficulty for a caddie player and a human-like player, and the Majors rivals; drift against `tools/balance.baseline.json`. It reports; it never tunes | about 20 min of CPU (an hour or more on a busy machine) |
| `node tools/smoke.cjs` | splash, a hole, a swing, both cameras, a lost and restored WebGL context, no page errors | 1 min |
| `node tools/mobile.cjs` | emulated phone pass: panels on screen, controls not overlapping, the ball and the golfer's feet and head (and the cup on a putt) clear of the HUD, a touch round | 5 min |
| `node tools/lookshots.cjs` | look test: one aim frame per course (phone by default, `DESK=1` for desktop; `COURSES=`, `WEATHER=clear,rain`, `TIME=`, `QS=&post=0`) tiled into one contact sheet. Read-only; judge a visual change on these frames | a few min |
| `node tools/golfersheet.cjs` | all sixteen golfers as contact sheets (`TOURS=`, `VIEWS=`, `POSES=`, `QS=&outfit=navy`, `&ids=`), from `tools/golfers.html`; needs the dev server | a few min |
| `node tools/menushots.cjs` | re-makes the pictures on the home tiles and course cards; needs the dev server. Run it when a course or the sky changes | a minute or two |
| `node tools/shots.cjs` | re-makes the README screenshots and banner (`OG=1` for `public/og.jpg`) | a few min |
| `node tools/golferbalance.mjs` | scores for each of the sixteen golfers (`SEEDS=`, `DIFF=`) | over an hour for all at 24 seeds |
| `node tools/replay.mjs report.txt` | replays a pasted bug report through the sim and compares the card | seconds |

The browser tools need the dev server (`npm run dev -- --port 5199`) or `npm run build && npx vite preview --port 5199`, and Playwright. Playwright is not a golf dependency: set `PLAYWRIGHT` to its folder (default: the cricket repo's copy, read-only; CI installs it with `--no-save`). Software GL is slow, so the waits are long. Do not edit files while a browser tool runs against the dev server: it reloads and breaks the run.

## Where things are
See `CLAUDE.md` (rules), `PROJECT_STATE.md` (architecture), `HANDOFF.md` (what to do next), `docs/Golf roadmap.md` (steps), `CHANGELOG.md` (every change, with "Not verified" lines), `DEPLOY.md`.
