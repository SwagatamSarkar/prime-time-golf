# Asset manifest

Every file that ships in `public/` (and so in the build) must have a row here. A test (`test/assets.test.js`) fails if a file in `public/` is
missing from this list or a row points at a file that is not there. Only CC0 third-party assets are allowed; each is also credited in
`public/assets/CREDITS.md` with its source asset. Everything else is drawn or synthesised in code.

| File | What it is | Source | Licence | Used by |
|---|---|---|---|---|
| `public/assets/CREDITS.md` | Credits for the files below | Own work | n/a | people |
| `public/assets/tex/grass-links.jpg` | Links grass colour map, 512 px | ambientCG Grass004 | CC0 | `src/view.js` (links) |
| `public/assets/tex/grass-parkland.jpg` | Parkland grass colour map | ambientCG Grass001 | CC0 | `src/view.js` |
| `public/assets/tex/grass-fairway.jpg` | Fairway grass colour map | ambientCG Grass005 | CC0 | `src/view.js` |
| `public/assets/tex/earth-desert.jpg` | Desert ground colour map | ambientCG Ground054 | CC0 | `src/view.js` |
| `public/assets/tex/sand.jpg` | Bunker sand colour map | ambientCG Ground093A | CC0 | `src/view.js` |
| `public/assets/sky/links.hdr` | 1K sky HDRI | Poly Haven kloofendal_48d_partly_cloudy_puresky | CC0 | `src/skybox.js` |
| `public/assets/sky/parkland.hdr` | 1K sky HDRI | Poly Haven farm_field_puresky | CC0 | `src/skybox.js` |
| `public/assets/sky/desert.hdr` | 1K sky HDRI | Poly Haven kloppenheim_05_puresky | CC0 | `src/skybox.js` |
| `public/menu/round.jpg` | Home screen tile, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `index.html` |
| `public/menu/daily.jpg` | Home screen tile, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `index.html` |
| `public/menu/majors.jpg` | Home screen tile, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `index.html` |
| `public/menu/challenges.jpg` | Home screen tile, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `index.html` |
| `public/courses/links.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/parkland.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/desert.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/magnolia.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/cliffs.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/alpine.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/cove.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/hollow.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/metro.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/courses/oldtown.jpg` | Course picker card, 480x270, made by `tools/menushots.cjs` | Own work | n/a | `src/main.js` |
| `public/og.jpg` | Link-preview banner, made by `tools/shots.cjs` (`OG=1`; added Dec 23, 2026, in R2) | Own work | n/a | page `<meta>` |

## Bundled libraries
Three.js (MIT) and the Prime Time engine (own work, all rights reserved) are bundled into the JavaScript.

## Not assets (generated at runtime)
Courses, terrain, trees (`src/trees.js`), backdrops (the engine's `scenery/terrain.js` shapes plus drawn landmarks in `src/backdrop.js`), golfer, sounds (synthesised in `src/audio.js`), splash and UI are produced by code in `src/`.
| `public/icon.svg` | Tab icon: a ball on a green | Own work | n/a | `index.html` |
| `public/apple-touch-icon.png` | Home-screen icon, 180 px, the same drawing | Own work | n/a | `index.html` |
