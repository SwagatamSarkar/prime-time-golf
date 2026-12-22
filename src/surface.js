// Ground detail. The hole is still painted once from above (colours, stripes, shapes); on top of that a tiled photo-texture
// (CC0, see public/assets/CREDITS.md) adds the grain of grass, earth and sand, only where a mask says so: not on the greens.
// Only the brightness of the texture is used, so the painted course colours stay as the theme set them.
import * as THREE from 'three';

/** Where the shipped assets live. Relative to the page, like the rest of the build. */
export const assetUrl = (path) => `${import.meta.env?.BASE_URL ?? './'}assets/${path}`;

const textures = new Map();
/** A tiled texture from public/assets, loaded once. `mean` (linear brightness) is filled in when the image arrives. */
export function detailTexture(name, onLoad) {
  let e = textures.get(name);
  if (!e) {
    e = { tex: null, mean: 0, ready: false, waiting: [] };
    e.tex = new THREE.TextureLoader().load(assetUrl(`tex/${name}.jpg`), (t) => {
      e.mean = meanLuma(t.image); e.ready = true; for (const f of e.waiting) f(e); e.waiting = [];
    });
    e.tex.wrapS = e.tex.wrapT = THREE.RepeatWrapping; e.tex.colorSpace = THREE.SRGBColorSpace; e.tex.anisotropy = 4;
    textures.set(name, e);
  }
  if (onLoad) (e.ready ? onLoad(e) : e.waiting.push(onLoad));
  return e;
}

/** Average linear brightness of an image, from a small copy. */
export function meanLuma(img) {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 32, 32);
  const d = g.getImageData(0, 0, 32, 32).data, lin = (v) => Math.pow(v / 255, 2.2); let s = 0;
  for (let i = 0; i < d.length; i += 4) s += 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
  return Math.max(0.01, s / (d.length / 4));
}

const MASK_PX = 2; // mask pixels per metre
/** Where each detail texture shows, painted like the ground (north up). R = rough, G = fairway, B = sand; 0 to 1. */
export function paintMask(hole) {
  const b = hole.bounds, w = Math.ceil((b.maxX - b.minX) * MASK_PX), h = Math.ceil((b.maxZ - b.minZ) * MASK_PX);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), X = (x) => (x - b.minX) * MASK_PX, Y = (z) => (b.maxZ - z) * MASK_PX;
  const fill = (poly, rgb) => { g.beginPath(); poly.pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.closePath(); g.fillStyle = `rgb(${rgb})`; g.fill(); };
  g.fillStyle = 'rgb(255,0,0)'; g.fillRect(0, 0, w, h);
  for (const c of hole.shapes.cuts) fill(c, '140,115,0');
  for (const f of hole.shapes.fairways) fill(f.poly, '0,200,0');
  for (const wt of hole.shapes.water) fill(wt.poly, '0,0,0');
  fill(hole.shapes.tee, '0,110,0'); fill(hole.shapes.fringe, '0,70,0'); fill(hole.shapes.green, '0,16,0');
  for (const s of hole.shapes.sand) fill(s.poly, '0,0,255');
  return cv;
}

/** Add the detail layers to a Lambert ground material. Strength fades out with distance so far ground does not shimmer. */
export function addDetail(material, hole, { rough, fine = 'grass-fairway', sand = 'sand' }) {
  const mask = new THREE.CanvasTexture(paintMask(hole)); mask.colorSpace = THREE.NoColorSpace; mask.anisotropy = 1;
  const layers = [detailTexture(rough), detailTexture(fine), detailTexture(sand)];
  const u = {
    uMask: { value: mask }, uRough: { value: layers[0].tex }, uFine: { value: layers[1].tex }, uSand: { value: layers[2].tex },
    uMean: { value: new THREE.Vector3(1, 1, 1) }, uOn: { value: new THREE.Vector3(0, 0, 0) }, uScale: { value: new THREE.Vector3(5, 3, 2.2) },
  };
  [rough, fine, sand].forEach((name, i) => detailTexture(name, (l) => { u.uMean.value.setComponent(i, l.mean); u.uOn.value.setComponent(i, 1); }));
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGround; varying float vDist;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xz; vDist = length(mvPosition.xyz);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGround; varying float vDist;\nuniform sampler2D uMask, uRough, uFine, uSand; uniform vec3 uMean, uOn, uScale;\nfloat bright(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }')
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec3 mk = texture2D(uMask, vMapUv).rgb * uOn;
        float fade = 1.0 - smoothstep(70.0, 260.0, vDist);
        float r = bright(texture2D(uRough, vGround / uScale.x).rgb) / uMean.x;
        float f = bright(texture2D(uFine, vGround / uScale.y).rgb) / uMean.y;
        float s = bright(texture2D(uSand, vGround / uScale.z).rgb) / uMean.z;
        float k = 1.15 * fade;
        diffuseColor.rgb *= 1.0 + (r - 1.0) * mk.r * k + (f - 1.0) * mk.g * k + (s - 1.0) * mk.b * k;
      }`);
  };
  material.customProgramCacheKey = () => 'ground-detail';
  return u;
}
