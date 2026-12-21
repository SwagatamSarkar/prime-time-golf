# Prime Time Golf

Three courses of six holes, with real terrain, trees, water, wind and a caddie. Built on `@prime-time/engine`; no image or model files, everything is drawn in code.

Run it from the repo root: `npm run dev

## Courses
| Course | Setting | Wind | Par |
|---|---|---|---|
| Meridian Links | links: dunes, pot bunkers, a creek | strong | 23 |
| Cedar Ridge | parkland: oaks and pines, lakes, an island green | light | 23 |
| Mesa Verde | desert: cacti, rock, big drops, an oasis carry | medium | 23 |

## Code map (`src/`)
- `geom.js`: paths, ribbons, blobs, polygons.
- `terrain.js`: the height function (fall, rolling hills, mounds, bunker bowls, lakes, green tilt).
- `design.js`: turns a short hole spec into shapes, a surface grid, trees and a validator.
- `themes.js`, `courses.js`: looks, tree kinds, wind, and the 18 hole specs. To add a hole, add a spec; the validator tells you if slopes or surfaces are off.
- `sim.js`: pure, tested physics and rules (flight with drag and wind, slope rolling, trees, scoring, predicted shots, the caddie).
- `view.js`: 3D terrain mesh, painted ground texture, trees, water, sky.
- `main.js`, `index.html`: input, HUD, minimap, menu. `shareplay.js`: seeds, daily round, share links (they carry the course).
- `test/figuresize.test.js` prints how tall a golfer appears (px at 1080p, 16:9 and portrait) for each camera framing against cricket's Broadcast figure (110 to 130 px). Report only until the cap is set; needs engine 0.9.0.

The sim is deterministic: the same seed and the same shots give the same round.

## Not yet checked
The 3D look and the feel of the controls have not been verified in a real browser.

## Repo
This game lives in its own repo and uses the shared engine, pinned to a tagged release in `package.json` (`@prime-time/engine`, repo [prime-time-engine](https://github.com/SwagatamSarkar/prime-time-engine)). Live site: https://swagatamsarkar.github.io/prime-time-golf/. See `DEPLOY.md`, and `docs/` for the work plan. History before 0.8.0 is in the monorepo changelog copied below.
