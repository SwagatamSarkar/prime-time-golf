# Prime Time Golf: notes for Claude Code
A game on the shared engine (`@prime-time/engine`, repo prime-time-engine, pinned by tag in `package.json`). Read `README.md`, then `CHANGELOG.md`, then `docs/Golf roadmap.md` (current steps: "Release 4 onward") and `docs/Prime Time finer output plan.md` (engine and camera rules). One step per session.

## Hard rules
1. Import the engine by package name; never copy engine files in. If the engine needs a change, make it in the engine repo, tag a release, then bump the pin here.
2. Sims are pure (no three.js, no DOM), fixed-step and seeded through the engine's `core/rng.js`: the same seed and inputs give the same match.
3. Third-party assets only if CC0 (public domain), checked against the source's own licence page, kept small, and listed in `public/assets/CREDITS.md`. Everything else is drawn or synthesised in code.
4. localStorage keys are prefixed `golf-`.
5. `base: './'` in `vite.config.js`; the build is published to GitHub Pages from `dist/`.
6. Generic names and no real logos for clubs, venues and players.
7. Never push a `file:` engine dependency (it is only for trying an engine change locally with `npm install ../prime-time-engine`; switch back to a tag before pushing).
8. The cricket repo (`prime-time-cricket`) is never touched from here.

## Commands
```
npm install   npm run dev   npm test   npm run build
```

## Working style
- Run `npm test` and `npm run build` before finishing. Say plainly what could not be verified (audio, real-GPU speed, touch, how motion looks). Add a CHANGELOG entry per change with a "Not verified" line.
