# Project State: Prime Time Golf

**Current version:** v0.20.0 plus the backdrop haze fix, the splash veil fix, Step 7 and R1a to R1d on `main`; R2 (the visual pass) is on branch `feature/r2-visual-pass` and in PR: look-test tool, haze and per-theme horizon, engine terrain backdrops, code-drawn trees, putting camera, small tee markers, HUD kept off the ball on a landscape phone. The coach line is in (`src/coach.js`). The grandstand and gallery at the last green are in (`src/stand.js`). Open Graph tags and image, haptics and the README screenshots are done. Still to do in R2: Sego's frames and phone check (tag `v0.21.0` comes at the freeze, after R1 and R2). What to do next: `HANDOFF.md`; steps: `docs/Golf roadmap.md`; every change: `CHANGELOG.md`.
**Goal:** a stylized 3D arcade golf game for personal play, in the browser (Vite + Three.js), on the shared Prime Time engine (`@prime-time/engine`, pinned by tag; now v0.10.0).
**Owner:** Sego. A hobby project, all rights reserved (`LICENSE`). Courses and players are fictional; no real names or logos.
**Freeze (under review):** golf stops after Step 7 (decision Dec 22, 2026); an independent review the same day recommends Release 1.5 first (`docs/Golf roadmap.md`). No features until tennis is upgraded; bug fixes and the hand play test stay allowed. Backlog: LPGA (women's game), shot shape and spin, a CC0 tree pack (R2 drew the trees in code instead; Kenney's Nature Kit is still an option), weather that changes play.

## How to resume in a fresh context
1. Read `HANDOFF.md`, then this file, `QUICKSTART.md`, `CLAUDE.md` and the top of `CHANGELOG.md`.
2. `npm install --allow-git=all && npm test` (all pass).
3. Skim `src/main.js` (the browser side), `src/sim.js` (the pure rules) and the module you will change.
4. Ask Sego scope questions before changing the sim in any way: it changes the fingerprints.

## Architecture
Pure (no three.js, no DOM, seeded, tested): `coach.js` (coach line comments), `sim.js` (ball flight, bounces, rolls, strokes, caddie), `courses.js` with `design.js`, `geom.js` and `terrain.js` (holes from short descriptions), `season.js` (Majors, rivals), `challenges.js`, `records.js`, `shareplay.js`, `replay.js` (bug-report replay), `units.js`, `states.js`, `flyover.js`, `sightline.js`, `daylight.js`, `weather.js`, `slopegrid.js`, `skyimage.js`, `smooth.js`.
View only (the sim never reads them): `view.js` (ground, water, trees, sky dome, ball rig), `surface.js` (ground textures), `backdrop.js` (distant scenery; engine terrain shapes plus drawn landmarks), `trees.js` (code-drawn trees), `stand.js` (grandstand and gallery at the last green), `skybox.js` (photographed sky), `golfer.js`, `life.js` (birds, plane), `fx.js`, `broadcast.js`, `themes.js`, `audio.js`.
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
