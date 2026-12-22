// How a course looks and plays: colours, sky, light, which trees grow there, how hard the wind blows. Data only.
// Nothing here is a file; the view paints and builds everything from these numbers.

/** Tree and rock kinds. r is the canopy radius, h the height (metres), trunk the trunk radius, base the share of the
 * height where the canopy starts (the ball passes under it). cone = the canopy narrows to the top. solid = the ball hits it. */
export const TREE_KINDS = {
  pine:   { r: 2.8, h: 12, trunk: 0.4, base: 0.22, cone: true,  solid: true },
  oak:    { r: 4.6, h: 10, trunk: 0.55, base: 0.38, cone: false, solid: true },
  palm:   { r: 2.6, h: 10, trunk: 0.3, base: 0.72, cone: false, solid: true },
  cactus: { r: 0.8, h: 3.8, trunk: 0.7, base: 0,   cone: false, solid: true },
  rock:   { r: 1.5, h: 1.6, trunk: 1.5, base: 1,   cone: false, solid: true },
  shrub:  { r: 1.5, h: 1.3, trunk: 1.5, base: 1,   cone: false, solid: false },
  azalea: { r: 1.7, h: 1.5, trunk: 1.7, base: 1,   cone: false, solid: false },
};

export const THEMES = {
  links: {
    id: 'links', detail: 'grass-links', skyImage: 'links', label: 'Links', blurb: 'Windy coastal dunes, pot bunkers, firm ground.',
    palette: { deep: '#a0a05a', deepAlt: '#8e9450', cut: '#92aa5c', fairway: '#82b05a', fairwayAlt: '#78a652', fringe: '#7db35a', green: '#6dc060', tee: '#6fb55c', sand: '#ecdfb2', sandEdge: '#c9b988', water: '#3a78a6', waterShallow: '#79b3c4', outer: '#8d8f50' },
    sky: { top: '#5f9fdc', horizon: '#dcebf2', fog: '#d3e4ec', fogNear: 220, fogFar: 760 },
    sun: { color: '#fff1d2', intensity: 1.6, dir: [-70, 110, -50] }, hemi: { sky: '#d8ecff', ground: '#8a8a52', intensity: 1.0 },
    trees: { kinds: ['shrub', 'shrub', 'shrub', 'pine'], density: 0.22, edge: 0.35 },
    fw: 17, wind: 7, clouds: 14,
  },
  parkland: {
    id: 'parkland', detail: 'grass-parkland', skyImage: 'parkland', label: 'Parkland', blurb: 'Tree-lined and lush, with lakes and rolling hills.',
    palette: { deep: '#3b7a3a', deepAlt: '#336e34', cut: '#4a9145', fairway: '#58a64b', fairwayAlt: '#4f9c45', fringe: '#5dae52', green: '#6fcf6a', tee: '#5fb255', sand: '#eee0b0', sandEdge: '#cdbd88', water: '#2f7fb0', waterShallow: '#6aa9b8', outer: '#2d6a32' },
    sky: { top: '#6aa9e6', horizon: '#e6f0f6', fog: '#dce9f0', fogNear: 170, fogFar: 600 },
    sun: { color: '#fff4d8', intensity: 1.5, dir: [-60, 120, -40] }, hemi: { sky: '#dff2ff', ground: '#3d6a3a', intensity: 1.05 },
    trees: { kinds: ['oak', 'oak', 'pine', 'pine', 'oak'], density: 0.8, edge: 1 },
    fw: 15, wind: 4, clouds: 9,
  },
  magnolia: {
    id: 'magnolia', detail: 'grass-parkland', skyImage: 'parkland', label: 'Championship', blurb: 'Manicured and quick: tall pines, azaleas, white sand and water at every green.',
    palette: { deep: '#46963f', deepAlt: '#3e8a3a', cut: '#5cb04f', fairway: '#6cc25a', fairwayAlt: '#62b852', fringe: '#72c860', green: '#86e278', tee: '#6cc05c', sand: '#fbf7ec', sandEdge: '#e2dac6', water: '#2f88ba', waterShallow: '#76b8c4', outer: '#2f7a35' },
    sky: { top: '#5fa6ec', horizon: '#e9f3f8', fog: '#dfecf2', fogNear: 190, fogFar: 640 },
    sun: { color: '#fff6dc', intensity: 1.55, dir: [-60, 120, -40] }, hemi: { sky: '#e2f4ff', ground: '#4a8a44', intensity: 1.08 },
    trees: { kinds: ['pine', 'pine', 'pine', 'oak', 'azalea', 'azalea', 'azalea'], density: 0.85, edge: 1 },
    fw: 16, wind: 3.5, clouds: 7,
  },
  desert: {
    id: 'desert', detail: 'earth-desert', skyImage: 'desert', label: 'Desert', blurb: 'Green ribbons in the sand, cacti, rock and big drops.',
    palette: { deep: '#cdaa72', deepAlt: '#c19b63', cut: '#b8a35c', fairway: '#5fae4c', fairwayAlt: '#55a246', fringe: '#63b24f', green: '#72cf66', tee: '#66b052', sand: '#f1deaa', sandEdge: '#d2bc86', water: '#2d84b0', waterShallow: '#6fb7bf', outer: '#bf9b66' },
    sky: { top: '#4f94dc', horizon: '#f3e6c8', fog: '#ecd9b4', fogNear: 190, fogFar: 700 },
    sun: { color: '#ffe9bd', intensity: 1.85, dir: [-80, 100, -30] }, hemi: { sky: '#f0e2c0', ground: '#b4915c', intensity: 0.95 },
    trees: { kinds: ['cactus', 'rock', 'cactus', 'palm', 'rock', 'shrub'], density: 0.3, edge: 0.4 },
    fw: 14, wind: 5, clouds: 4,
  },
};
export const THEME_IDS = Object.keys(THEMES);
