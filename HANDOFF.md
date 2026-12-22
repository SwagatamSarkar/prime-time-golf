# Handoff: Prime Time Golf

Last updated Dec 22, 2026. Read this first, then `PROJECT_STATE.md` and `QUICKSTART.md`.

## Decisions (Sego)
- **Freeze (under review):** golf stops after Step 7 and the scenery fixes below, but an independent review (`docs/Independent review (Dec 22, 2026).md`) says to make Pro a real challenge and fix the swing first. `docs/Golf roadmap.md` has the proposed Release 1.5 (steps R1 and R2); wait for Sego's decision on order. No golf features until tennis is upgraded. Bug fixes and hand play stay allowed. LPGA is in the roadmap backlog.
- **Branches:** feature branch, push, PR, wait for checks, merge. Never push to `main`. Tag from `main`. Docs-only commits in the other repos (engine, tennis, baseball) also go through a branch and PR.
- **Docs first:** before any version commit, bring the CHANGELOG, README, roadmap and the plan Status in all four repos up to date; the plan file is identical in all four.
- Commit trailer: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Ask before changing the sim in any way. Say plainly what you could not verify.

## State
- `main` is at the merge of PR #2 (backdrop haze), after tag `v0.20.0`. Engine v0.10.0 is pinned.
- Step 7 tools are on `feature/step7-ci-checks`: smoke, determinism, fingerprints, balance, the checks workflow, QUICKSTART, PROJECT_STATE, ASSET_MANIFEST, PLAYTEST and the hand-play list. Still to do in Step 7: the banner and README screenshots tool, then merge.
- Agreed after Step 7, one branch each, in order: (1) a look-test contact-sheet tool; (2) backdrops built from the engine's `scenery/terrain.js` heightfields (scaled up about 3 to 4 times) for mountains, hills, mesas and island, keeping the land belt and city skylines; (3) a per-theme horizon colour instead of the overcast-photo fog; (4) Open Graph tags and image; (5) haptics on the strike and the cup. Gamepad support was dropped for now.
- Repos live in `~/Games/Repos`. The cricket repo at `~/Games/Cricket/prime-time-cricket` is read-only; golf's browser tools use its `node_modules/playwright` read-only.

## Standing rules
`BUILD` in `src/main.js` is to be bumped (Sego, Dec 22, 2026, following the independent review; this replaces the old rule never to bump `BUILD = '0.4.0'`): do it in R1, with the change to pins and the daily round, and say in the CHANGELOG that old share links and the daily seed change. Never leave a `file:` engine dependency. Installing the engine from git needs `npm install --allow-git=all`. `LICENSE` is all rights reserved. Only CC0 assets. Do not edit files while a browser tool runs against the dev server.

## Test setup for browser tools
Chromium flags `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`; seed `localStorage` `golf-settings` with `{"tut":true}` to skip the tutorial; dev server `npm run dev -- --port 5199`, stopped when done.

## Open items
Hand play of v0.16.0 to v0.20.0 (`docs/HANDPLAY_v0.20.md`), ideally on a real phone; a clearer CC0 sky; the splash's brief pause every 26 s; Sea Cliffs as the ocean tournament needs a season version bump (frozen).

## After the freeze: tennis
Open: the figure-size cap in the three `test/figuresize.test.js` files; cricket-extraction decisions for engine phase 2; sharing the season code with tennis through the engine. Ask Sego for tennis goals first; use golf's steps (confidence and phones, CI, visual polish) as the template.
