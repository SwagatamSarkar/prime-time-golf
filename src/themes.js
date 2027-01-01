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
  maple:  { r: 4.2, h: 9, trunk: 0.5, base: 0.38, cone: false, solid: true },
  azalea: { r: 1.7, h: 1.5, trunk: 1.7, base: 1,   cone: false, solid: false },
};

export const THEMES = {
  links: {
    id: 'links', backdrop: 'hills', detail: 'grass-links', skyImage: 'links', label: 'Links', blurb: 'Windy coastal dunes, pot bunkers, firm ground.',
    palette: { deep: '#8f8c40', deepAlt: '#747636', cut: '#87a446', fairway: '#72bd52', fairwayAlt: '#5fa844', fringe: '#6fb550', green: '#66c65a', tee: '#64b752', sand: '#ecdfb2', sandEdge: '#c9b988', water: '#3a78a6', waterShallow: '#79b3c4', outer: '#7e7f3c' },
    // soft: rounded, clumped trees and bushes, and a little more variety in the turf (view only)
    soft: true,
    sky: { top: '#2f7fe0', horizon: '#bfe0fa', fog: '#c3dcf2', fogNear: 150, fogFar: 800 },
    sun: { color: '#fff1d2', intensity: 1.6, dir: [-70, 110, -50] }, hemi: { sky: '#d8ecff', ground: '#8a8a52', intensity: 1.0 },
    trees: { kinds: ['shrub', 'shrub', 'shrub', 'pine'], density: 0.22, edge: 0.35 },
    fw: 17, wind: 7, clouds: 14,
  },
  parkland: {
    id: 'parkland', backdrop: 'hills', detail: 'grass-parkland', skyImage: 'parkland', label: 'Parkland', blurb: 'Tree-lined and lush, with lakes and rolling hills.',
    palette: { deep: '#3b7a3a', deepAlt: '#336e34', cut: '#4a9145', fairway: '#58a64b', fairwayAlt: '#4f9c45', fringe: '#5dae52', green: '#6fcf6a', tee: '#5fb255', sand: '#eee0b0', sandEdge: '#cdbd88', water: '#2f7fb0', waterShallow: '#6aa9b8', outer: '#2d6a32' },
    sky: { top: '#3286ea', horizon: '#c6e4fb', fog: '#dce9f0', fogNear: 170, fogFar: 600 },
    sun: { color: '#fff4d8', intensity: 1.5, dir: [-60, 120, -40] }, hemi: { sky: '#dff2ff', ground: '#3d6a3a', intensity: 1.05 },
    trees: { kinds: ['oak', 'oak', 'pine', 'pine', 'oak'], density: 0.8, edge: 1 },
    fw: 15, wind: 4, clouds: 9,
  },
  magnolia: {
    id: 'magnolia', backdrop: 'clubhouse', detail: 'grass-parkland', skyImage: 'parkland', label: 'Championship', blurb: 'Manicured and quick: tall pines, azaleas, white sand and water at every green.',
    palette: { deep: '#46963f', deepAlt: '#3e8a3a', cut: '#5cb04f', fairway: '#6cc25a', fairwayAlt: '#62b852', fringe: '#72c860', green: '#86e278', tee: '#6cc05c', sand: '#fbf7ec', sandEdge: '#e2dac6', water: '#2f88ba', waterShallow: '#76b8c4', outer: '#2f7a35' },
    sky: { top: '#2b84f0', horizon: '#c9e6fc', fog: '#dfecf2', fogNear: 190, fogFar: 640 },
    sun: { color: '#fff6dc', intensity: 1.55, dir: [-60, 120, -40] }, hemi: { sky: '#e2f4ff', ground: '#4a8a44', intensity: 1.08 },
    trees: { kinds: ['pine', 'pine', 'pine', 'oak', 'azalea', 'azalea', 'azalea'], density: 0.85, edge: 1 },
    fw: 16, wind: 3.5, clouds: 7,
  },
  desert: {
    id: 'desert', backdrop: 'mesas', detail: 'earth-desert', skyImage: 'desert', label: 'Desert', blurb: 'Green ribbons in the sand, cacti, rock and big drops.',
    palette: { deep: '#cdaa72', deepAlt: '#c19b63', cut: '#b8a35c', fairway: '#5fae4c', fairwayAlt: '#55a246', fringe: '#63b24f', green: '#72cf66', tee: '#66b052', sand: '#f1deaa', sandEdge: '#d2bc86', water: '#2d84b0', waterShallow: '#6fb7bf', outer: '#bf9b66' },
    sky: { top: '#2a7ad8', horizon: '#cfe4f4', fog: '#ecd9b4', fogNear: 190, fogFar: 700 },
    sun: { color: '#ffe9bd', intensity: 1.85, dir: [-80, 100, -30] }, hemi: { sky: '#f0e2c0', ground: '#b4915c', intensity: 0.95 },
    trees: { kinds: ['cactus', 'rock', 'cactus', 'palm', 'rock', 'shrub'], density: 0.3, edge: 0.4 },
    fw: 14, wind: 5, clouds: 4,
  },
  // sea cliffs: the land beyond the painted ground is the sea (outer is its colour)
  ocean: {
    id: 'ocean', backdrop: 'coast', detail: 'grass-links', skyImage: 'links', label: 'Coastal', blurb: 'Clifftop holes above the sea: carries over inlets and a stiff wind off the water.',
    palette: { deep: '#8da457', deepAlt: '#829a50', cut: '#86ae58', fairway: '#74b650', fairwayAlt: '#6aac49', fringe: '#7cba58', green: '#6fc864', tee: '#6cb858', sand: '#f3e9c9', sandEdge: '#d4c799', water: '#1d6ea3', waterShallow: '#5cbfd0', outer: '#2a78a8' },
    sky: { top: '#2478da', horizon: '#b8ddf8', fog: '#cfe3f0', fogNear: 200, fogFar: 700 },
    sun: { color: '#fff3d8', intensity: 1.65, dir: [-75, 105, -45] }, hemi: { sky: '#d4eaff', ground: '#5d8a8e', intensity: 1.0 },
    trees: { kinds: ['shrub', 'shrub', 'rock', 'shrub', 'pine'], density: 0.18, edge: 0.3 },
    fw: 16, wind: 8, clouds: 10,
  },
  // a mountain valley: cool greens, dark pines and rock, mist in the distance
  alpine: {
    id: 'alpine', backdrop: 'mountains', detail: 'grass-parkland', skyImage: 'parkland', label: 'Mountain', blurb: 'A high valley: big drops, glacier ponds, dark pines and thin air.',
    palette: { deep: '#3f7f47', deepAlt: '#38753f', cut: '#4f9a52', fairway: '#5fb35e', fairwayAlt: '#56a955', fringe: '#66b963', green: '#78d27a', tee: '#5cae5c', sand: '#e8e1d0', sandEdge: '#c9c2b0', water: '#3a92b8', waterShallow: '#8fd2d8', outer: '#47724f' },
    sky: { top: '#1f6fdc', horizon: '#c4e0fa', fog: '#dde9f1', fogNear: 130, fogFar: 520 },
    sun: { color: '#fff7e6', intensity: 1.7, dir: [-50, 100, -60] }, hemi: { sky: '#dcecff', ground: '#4a7550', intensity: 1.0 },
    trees: { kinds: ['pine', 'pine', 'pine', 'rock', 'shrub', 'pine'], density: 0.95, edge: 1 },
    fw: 14, wind: 3, clouds: 6,
  },
  // an island resort: palms, turquoise water, pale sand
  tropical: {
    id: 'tropical', backdrop: 'island', detail: 'grass-links', skyImage: 'desert', label: 'Tropical', blurb: 'Palms, turquoise lagoons and white sand on a warm island.',
    palette: { deep: '#5fa84a', deepAlt: '#559e44', cut: '#6cb852', fairway: '#7bcb5c', fairwayAlt: '#72c254', fringe: '#82d062', green: '#8ae870', tee: '#74c456', sand: '#fdf7de', sandEdge: '#e6dcb8', water: '#10a1c2', waterShallow: '#70e2d8', outer: '#17a0c4' },
    sky: { top: '#1486ea', horizon: '#bfeafa', fog: '#d8eef0', fogNear: 210, fogFar: 720 },
    sun: { color: '#fff0c8', intensity: 1.9, dir: [-65, 115, -35] }, hemi: { sky: '#e0f4ff', ground: '#5aa04e', intensity: 1.05 },
    trees: { kinds: ['palm', 'palm', 'palm', 'shrub', 'palm'], density: 0.42, edge: 0.5 },
    fw: 17, wind: 5, clouds: 8,
  },
  // autumn parkland: gold turf and orange maples
  autumn: {
    id: 'autumn', backdrop: 'hills', detail: 'grass-parkland', skyImage: 'parkland', label: 'Autumn', blurb: 'Golden turf and maples turning, with soft low light.',
    palette: { deep: '#a38a3e', deepAlt: '#977f38', cut: '#a09a46', fairway: '#8fb04e', fairwayAlt: '#85a647', fringe: '#96b653', green: '#7cc45c', tee: '#86ae4e', sand: '#f0e1b8', sandEdge: '#cfbf90', water: '#3b7ea2', waterShallow: '#7db3b8', outer: '#8d7a38' },
    sky: { top: '#4a8cda', horizon: '#dbe8f2', fog: '#eadfc8', fogNear: 160, fogFar: 580 },
    sun: { color: '#ffe3b0', intensity: 1.45, dir: [-85, 85, -40] }, hemi: { sky: '#f0e4cc', ground: '#8a7a3c', intensity: 1.0 },
    trees: { kinds: ['maple', 'maple', 'oak', 'maple', 'pine'], density: 0.8, edge: 1 },
    fw: 15, wind: 4.5, clouds: 8,
  },
  // a US city course: manicured parkland between towers, a hazy sky, grey-green ground beyond
  metro: {
    id: 'metro', backdrop: 'skyline', detail: 'grass-parkland', skyImage: 'parkland', label: 'City', blurb: 'A downtown park course: wide avenues, reservoir lakes and a glass skyline.',
    palette: { deep: '#4a8a47', deepAlt: '#427e41', cut: '#58a050', fairway: '#62b552', fairwayAlt: '#58ab4b', fringe: '#6ac058', green: '#78d86e', tee: '#62b454', sand: '#f2e8c8', sandEdge: '#d4c8a0', water: '#2f7fae', waterShallow: '#72b5c6', outer: '#6c7d72' },
    sky: { top: '#3a86de', horizon: '#c8e0f6', fog: '#d0dce6', fogNear: 170, fogFar: 640 },
    sun: { color: '#fff4dc', intensity: 1.5, dir: [-60, 115, -45] }, hemi: { sky: '#dcecff', ground: '#5a7a58', intensity: 1.02 },
    trees: { kinds: ['oak', 'maple', 'shrub', 'oak', 'pine'], density: 0.5, edge: 0.8 },
    fw: 16, wind: 4, clouds: 7,
  },
  // a European old-town course: narrower, hedged, a canal, church spires and a hill castle beyond
  oldtown: {
    id: 'oldtown', backdrop: 'oldtown', detail: 'grass-parkland', skyImage: 'parkland', label: 'Old Town', blurb: 'Tight and hedged beside a canal, under church spires and a hill castle.',
    palette: { deep: '#55854a', deepAlt: '#4c7b44', cut: '#609a52', fairway: '#6aa854', fairwayAlt: '#60a04d', fringe: '#72b25b', green: '#80cc70', tee: '#68ac56', sand: '#efe2bf', sandEdge: '#cfc298', water: '#3c8296', waterShallow: '#7ab8b6', outer: '#7a8a5c' },
    sky: { top: '#4487d8', horizon: '#d2e5f4', fog: '#e2dccf', fogNear: 150, fogFar: 580 },
    sun: { color: '#ffecc8', intensity: 1.4, dir: [-85, 90, -45] }, hemi: { sky: '#e6ecf4', ground: '#6a7c50', intensity: 1.0 },
    trees: { kinds: ['oak', 'oak', 'shrub', 'shrub', 'pine', 'shrub'], density: 0.7, edge: 1 },
    fw: 12, wind: 3, clouds: 9,
  },
};
export const THEME_IDS = Object.keys(THEMES);
