# Lessons learnt from golf, to cut cycle time on the next game

Written Dec 22, 2026, after golf v0.20.0, its Step 7 checks and an independent review. For tennis first, then any later game. Each item says what cost time, and what to do instead. Copy this into the engine's `docs/` when the plan is next updated, so every game repo can read it.

## 1. Order of work (the biggest saving)
1. **Core feel first, presentation after.** Play-test the main control (swing, serve, putt) with real hands before adding scenery, modes or polish. Golf's putting bar, missing cancel on a phone and bar overshoot were only found by an outside review after ten releases.
2. **Decide the aids per difficulty before building them.** Golf's aim guide shows the real physics and wind, which solves every shot: a player following it scores under par even on Pro. For tennis, decide what a preview line, auto-aim or ball marker does on Easy, Standard and Pro before it ships.
3. **Change anything that moves the sim or scoring before recording baselines.** Fingerprint and balance baselines are cheap to redo (`--update`) but redoing them and re-explaining the diff is wasted work. Order: sim and scoring changes, then baselines, then looks.
4. **Build the check tools in the first release, not the twentieth.** Smoke, determinism, fingerprints and a scripted-player balance run took about a session each once the shape was known. They found a real bug on day one (the Pro caddie putt power). Do them before the visual work so every later change is checked.
5. **One slice per session, one branch per slice, wait for the checks, then merge.**

## 2. Reuse before building
- **Look in the engine first.** Golf found, late, that the engine already had terrain heightfields (`scenery/terrain.js`), gamepad mapping and menu navigation (`core/pad.js`, `padnav.js`), and the post chain. Check `ENGINE.md` and `ls src/*` of the engine and of cricket before writing a scenery, input or camera file.
- **Cricket is the template, not just the benchmark.** Its `tools/`, `docs/`, `HANDOFF.md`, `PROJECT_STATE.md`, `QUICKSTART.md` and `ASSET_MANIFEST.md` are the shapes to copy. Copy the shape, not the files: engine code is imported by package name, never pasted in.
- **Pull game-independent tools into the engine.** `tools/lib/scripted.mjs` (a seeded scripted player), the fingerprint compare and the determinism harness have almost nothing golf-specific. Move them into the engine's `tools/` once tennis has used them once, so the third game gets them free.

## 3. Starter kit for a new game repo (day one)
- `npm test` with the sim tests; `tools/determinism.mjs`, `tools/fingerprints.mjs` (with `--update` and a baseline file), `tools/balance.mjs` (with `--update`, a default small seed count, and a tolerance for drift); `tools/smoke.cjs` (splash, a point or hole, a swing, both cameras, a lost and restored WebGL context, no console errors); `tools/mobile.cjs` (emulated phone, layout and a touch round); `tools/shots.cjs` (README screenshots and the link-preview banner); a look-test contact sheet (every venue and weather in one image).
- `.github/workflows/checks.yml` with jobs test, sim, browser, phone and balance (warnings only), and the deploy workflow calling it with `gate: true`.
- `ASSET_MANIFEST.md` plus `test/assets.test.js`, and `public/assets/CREDITS.md`: only CC0 assets.
- `HANDOFF.md`, `PROJECT_STATE.md`, `QUICKSTART.md`, `docs/PLAYTEST.md`, one hand-play list per release.
- Game-specific things the starter kit cannot give: the scripted player's policy, what a "round" is for the baselines, and the thresholds. Budget a session for those.

## 4. CI traps (each one cost a push)
- **Validate workflow YAML before pushing:** `npx -y @action-validator/cli .github/workflows/checks.yml`. One colon in a step name made the whole workflow invalid and GitHub reported only "workflow file issue".
- **CI is Linux with different fonts and slow software GL.** A 2 px button overlap showed only there; page loads and taps took over 30 s. Lay buttons out in flex rows with gaps, never at fixed pixel offsets; make every browser-tool timeout configurable (`SLOW`) and generous in CI; use `waitUntil: 'domcontentloaded'`.
- **Playwright is not a dependency.** Install it in the browser jobs with `npm install --no-save --no-package-lock playwright@<version>` and point the tools at it with the `PLAYWRIGHT` env variable. Locally the tools fall back to cricket's copy, read-only.
- **A balance run is slow.** Golf's took about 20 minutes of CPU at 8 rounds per cell (an hour or more on a busy machine, because browser work competes with it). Start it early in the background, keep the default seed count small, and do not run browser tools while it runs.
- **Do not edit files while a browser tool runs against the dev server:** it reloads and breaks the run.
- A pushed commit cancels in-progress runs on the same PR (`cancel-in-progress`); batch pushes.

## 5. Visual work
- **Judge changes on frames, not memory.** Build the contact-sheet tool before the first scenery change.
- **Check every full-screen overlay.** Golf's whole opening cutscene looked washed out because of a dark veil over the splash; lightening it once was not enough. Remove the overlay and compare the same frame.
- **Compare with the finish off** (`?post=0`): a harsh grade can look like a bad model.
- **Stand-in scenery is felt immediately.** Cones and spheres read as blobs; start from heightfields with colour by height and slope (the engine has them) and per-theme horizon colour, not a colour sampled from one overcast photo.
- Software GL frames are good for layout, colour and composition. Frame rate, touch feel, real GPU colour and audio need a real device: keep a list of what was not verified (every CHANGELOG entry has a "Not verified" line) and put it on the hand-play list.

## 6. Planning and docs
- **Keep one plan, and keep it honest.** The shared plan file must be identical in all four repos; changing it costs four PRs, so batch plan edits (golf did them at version bumps).
- **Update docs before any version commit:** CHANGELOG, README, roadmap and the plan Status, in every repo the change touches.
- **Record decisions with their date and who made them** (the freeze, the `BUILD` bump). A rule that was true last month ("never bump `BUILD`") will otherwise block the right change.
- **Get an independent review at the first playable release, not the twentieth.** The review found in an hour what ten releases of builder testing had not.

## 7. Questions to ask Sego before the first tennis commit
Goals for the upgrade (confidence and phones, CI, visual polish, new modes?); which aids each difficulty gets; which parts of cricket's presentation to reuse; what a "match" is for the balance run; whether the golf Release 1.5 items (cancel, putting bar, preview limits) have a tennis equivalent to check first.
