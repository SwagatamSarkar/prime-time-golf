// Weather for a round: how it changes the light and the haze, and whether it rains. View only: the sim never reads it, so a
// round plays the same ball in any weather (rain does not yet make the grass slower). Pure: no three.js.
export const WEATHER = {
  clear:    { id: 'clear',    label: 'Clear',          sun: 1,    ambient: 1,    fogK: 1,    grey: 0,    fogTo: [0.62, 0.66, 0.70], tint: [1, 1, 1],          rain: 0, sky: true },
  overcast: { id: 'overcast', label: 'Overcast',       sun: 0.42, ambient: 1.1,  fogK: 0.8,  grey: 0.7,  fogTo: [0.66, 0.70, 0.74], tint: [0.9, 0.93, 0.98],  rain: 0, sky: false },
  mist:     { id: 'mist',     label: 'Misty morning',  sun: 0.62, ambient: 1.08, fogK: 0.3,  grey: 0.55, fogTo: [0.84, 0.88, 0.9],  tint: [0.96, 0.98, 1],    rain: 0, sky: false },
  rain:     { id: 'rain',     label: 'Rain',           sun: 0.26, ambient: 0.98, fogK: 0.42, grey: 0.85, fogTo: [0.46, 0.5, 0.55],  tint: [0.76, 0.8, 0.87],  rain: 1, sky: false },
};
export const WEATHER_IDS = Object.keys(WEATHER);
export const SETTINGS = ['auto', ...WEATHER_IDS];

const unit = (seed) => (Math.imul((seed >>> 0) ^ 0x9e3779b9, 2246822519) >>> 0) / 4294967296;
/** The weather for a round: the player's setting, or (on Auto) drawn from the round's seed: mostly clear, sometimes rain. */
export function weatherFor(seed, setting = 'auto') {
  if (WEATHER[setting]) return WEATHER[setting];
  const u = unit(seed);
  return u < 0.55 ? WEATHER.clear : u < 0.75 ? WEATHER.overcast : u < 0.88 ? WEATHER.mist : WEATHER.rain;
}
/** The time-of-day light (from daylight.js) as changed by the weather. */
export function withWeather(light, w) {
  return { ...light, tint: light.tint.map((v, i) => v * w.tint[i]), sun: light.sun * w.sun, ambient: light.ambient * w.ambient };
}
/** Fog distances scaled by the weather; near never goes below 12 m. */
export const fogRange = (near, far, w) => [Math.max(12, near * w.fogK), Math.max(80, far * w.fogK)];
/** Rain streaks that fall in a box around the camera and wrap round. Positions only; view.js draws them. */
export function rainStep(drops, dt, { speed = 26, slant = 0.12, w = 70, h = 40, d = 70 } = {}) {
  for (const p of drops) {
    p.y -= speed * dt; p.x += speed * slant * dt;
    if (p.y < 0) { p.y += h; }
    if (p.x > w / 2) p.x -= w; else if (p.x < -w / 2) p.x += w;
    if (p.z > d / 2) p.z -= d; else if (p.z < -d / 2) p.z += d;
  }
}
export function makeRain(n = 700, { w = 70, h = 40, d = 70 } = {}) {
  let a = 12345; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  return Array.from({ length: n }, () => ({ x: (r() - 0.5) * w, y: r() * h, z: (r() - 0.5) * d }));
}
