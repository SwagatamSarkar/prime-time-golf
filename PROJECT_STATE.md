# Project State: Prime Time Golf

> **Jan 1, 2027: v0.32.0 is merged** (engine v0.27.0): ten hands-on lessons ("Learn to play", `src/lesson.js`) and a top of swing that keeps the lead arm clear of the head. v0.31.0, the polish pass, is merged too. See `CHANGELOG.md`.

> **Dec 31, 2026: v0.30.1.** 0.30.0 added the Prime Time Games intro (`src/intro.js`, `?intro=on` to force it); 0.30.1 added a home-screen icon. Golf stays paused.

> **Dec 30, 2026: v0.29.1 is live and golf is paused** (Sego). W1 to W5, E1 and E2 are built; the rest of `docs/Golf roadmap.md` comes later, when Sego asks. Freeze notes below are history.

**Current version:** v0.32.0 (Jan 1, 2027: hands-on lessons). Before it v0.31.0 (the polish pass), and before that v0.30.x (intro and home-screen icon). Before that v0.29.1 (Dec 30, 2026; engine pin v0.25.0): the women's Majors rivals are 0.7 of a stroke a round better. v0.29.0: picture cards on the course picker. v0.28.0: picture tiles on the home screen and a bluer sky. v0.27.x: the golfer picker. v0.25.0 to v0.26.0: ratings, forward tees, a season and records per tour. v0.24.0: sixteen golfers. Earlier versions: `CHANGELOG.md`. What to do next: `HANDOFF.md`.
**Goal:** a stylized 3D arcade golf game for personal play, in the browser (Vite + Three.js), on the shared Prime Time engine (`@prime-time/engine`, pinned by tag; now v0.27.0).
**Owner:** Sego. A hobby project, all rights reserved (`LICENSE`). Courses and players are fictional; no real names or logos.
**Status:** paused as of Dec 30, 2026; bug fixes, and new slices only when Sego asks. Owed by Sego: a play test on a real phone and laptop.

## How to resume in a fresh context
1. Read `HANDOFF.md`, then this file, `QUICKSTART.md`, `CLAUDE.md` and the top of `CHANGELOG.md`.
2. `npm install --allow-git=all && npm test` (all pass).
3. Skim `src/main.js` (the browser side), `src/sim.js` (the pure rules) and the module you will change.
4. Ask Sego scope questions before changing the sim in any way: it changes the fingerprints.

## Architecture
Pure (no three.js, no DOM, seeded, tested): `coach.js` (coach line comments), `field.js` (the sixteen golfers), `pick.js` (the picked golfer), `ratings.js` (what their ratings and tour do to play), `sim.js` (ball flight, bounces, rolls, strokes, caddie), `courses.js` with `design.js`, `geom.js` and `terrain.js` (holes from short descriptions), `season.js` (Majors, rivals), `challenges.js`, `records.js`, `shareplay.js`, `replay.js` (bug-report replay), `units.js`, `states.js`, `flyover.js`, `sightline.js`, `daylight.js`, `weather.js`, `slopegrid.js`, `skyimage.js`, `smooth.js`.
View only (the sim never reads them): `view.js` (ground, water, trees, sky dome, ball rig), `surface.js` (ground textures), `backdrop.js` (distant scenery; engine terrain shapes plus drawn landmarks), `trees.js` (code-drawn trees), `stand.js` (grandstand and gallery at the last green), `skybox.js` (photographed sky), `golfer.js`, `wardrobe.js`, `cards.js` (golfer cards), `life.js` (birds, plane), `fx.js`, `broadcast.js`, `themes.js`, `audio.js`.
Browser: `main.js` (loop, input, screens, quality tiers, debug hook `window.__golf`).

| Tool | What it does |
| --- | --- |
| `tools/determinism.mjs`, `tools/fingerprints.mjs`, `tools/balance.mjs` | pure node checks of the sim (see `QUICKSTART.md`); they share `tools/lib/scripted.mjs` |
| `tools/smoke.cjs`, `tools/mobile.cjs` | browser checks with Playwright (not a dependency; `PLAYWRIGHT` env); the phone pass also checks the ball and golfer against the HUD |
| `tools/lookshots.cjs` | look-test contact sheet, one frame per course and weather (see `QUICKSTART.md`) |
| `tools/replay.mjs` | replay a pasted bug report |
| `.github/workflows/checks.yml` | test, sim, browser (smoke), phone, balance (warnings only); `pages.yml` deploys after it with `gate: true` |

## Rules that bind the work
- A visual change must not move the fingerprints. If `tools/fingerprints.mjs` reports a change you did not mean, you changed play.
- Only CC0 third-party assets, listed in `ASSET_MANIFEST.md` (a test enforces it) and credited in `public/assets/CREDITS.md`.
- Never leave a `file:` engine dependency. `BUILD` (in `src/main.js`) is bumped by Sego's decision (Dec 22, 2026, replacing the old rule never to bump it): it versions share links and the daily round, so bump it when courses, pins or physics change (R1c did it: `0.4.0` to `0.5.0`). Leave `LICENSE` alone.
- Feature branch, PR, wait for checks, then merge. Tag from `main`. Never push to `main`.

## Not verified (carried forward)
Everything visual on a real GPU and phone; auto quality stepping back up; touch feel, frame rate, safe-area insets, download size; a hole in one, a won tournament, a finished season, the rain sound; the rivals' strength and the feel of Easy and Pro; the colour-blind palette with a colour-blind player.
