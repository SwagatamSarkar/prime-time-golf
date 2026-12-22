// Reading an equirectangular sky image (linear RGB floats, `rows` top row first): where the sun is and what colour the horizon is.
// Pure maths, no three.js, so it can be tested. Directions follow three.js's equirect lookup: u = atan2(z, x) / 2pi + 0.5, v = elevation / pi + 0.5.

const lum = (d, o) => 0.2126 * d[o] + 0.7152 * d[o + 1] + 0.0722 * d[o + 2];

/** Unit direction of the pixel at column i, row j (row 0 is the top of the sky). */
export function pixelDir(i, j, w, h) {
  const phi = ((i + 0.5) / w - 0.5) * 2 * Math.PI, el = (0.5 - (j + 0.5) / h) * Math.PI, c = Math.cos(el);
  return { x: c * Math.cos(phi), y: Math.sin(el), z: c * Math.sin(phi) };
}

/** The sun's direction (centroid of the bright core), its elevation in radians, and the average colour of the horizon band. */
export function skyStats(data, w, h, stride = 4) {
  let best = 0, bi = 0, bj = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const l = lum(data, (j * w + i) * stride); if (l > best) { best = l; bi = i; bj = j; } }
  let sx = 0, sy = 0, sz = 0, sw = 0; const R = Math.max(3, Math.round(w / 64));
  for (let j = Math.max(0, bj - R); j <= Math.min(h - 1, bj + R); j++) for (let di = -R; di <= R; di++) {
    const i = (bi + di + w) % w, l = lum(data, (j * w + i) * stride);
    if (l < best * 0.5) continue;
    const d = pixelDir(i, j, w, h); sx += d.x * l; sy += d.y * l; sz += d.z * l; sw += l;
  }
  const n = Math.hypot(sx, sy, sz) || 1, sun = { x: sx / n, y: sy / n, z: sz / n };
  // horizon band: elevation 2 to 12 degrees above the horizon, all the way round, away from the sun's glare (clamped per pixel)
  const rows = [], lo = 2 * Math.PI / 180, hi = 12 * Math.PI / 180;
  for (let j = 0; j < h; j++) { const el = (0.5 - (j + 0.5) / h) * Math.PI; if (el >= lo && el <= hi) rows.push(j); }
  let r = 0, g = 0, b = 0, k = 0;
  for (const j of rows) for (let i = 0; i < w; i += 2) { const o = (j * w + i) * stride; r += Math.min(data[o], 1.5); g += Math.min(data[o + 1], 1.5); b += Math.min(data[o + 2], 1.5); k++; }
  // average brightness of the whole sky above the horizon (each pixel capped, so the sun does not dominate)
  let m = 0, mk = 0;
  for (let j = 0; j < h / 2; j += 2) for (let i = 0; i < w; i += 2) { m += Math.min(lum(data, (j * w + i) * stride), 1.5); mk++; }
  return { mean: m / Math.max(1, mk), sun, elevation: Math.asin(Math.max(-1, Math.min(1, sun.y))), peak: best, horizon: k ? [r / k, g / k, b / k] : [0.6, 0.7, 0.8] };
}
