// Display units. The sim, courses, saved records and challenge scores all stay in metres; only what is shown changes.
let yards = false;
export const YD = 1.0936133, MPH = 2.2369363;
export const setYards = (on) => { yards = !!on; };
export const isYards = () => yards;
/** A distance in metres as text: "120 m" or "131 yd". `dp` decimals (default 0). */
export const dist = (m, dp = 0) => `${(yards ? m * YD : m).toFixed(dp)} ${yards ? 'yd' : 'm'}`;
/** The number alone, rounded to `dp` decimals. */
export const distNum = (m, dp = 0) => +(yards ? m * YD : m).toFixed(dp);
export const unitName = () => (yards ? 'yd' : 'm');
/** Wind speed in metres per second as "3.2 m/s" or "7.1 mph". */
export const speed = (ms) => (yards ? `${(ms * MPH).toFixed(1)} mph` : `${ms.toFixed(1)} m/s`);
