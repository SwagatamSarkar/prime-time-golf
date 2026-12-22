// A photographed sky (CC0 HDRI from Poly Haven, see public/assets/CREDITS.md) used as the scene background.
// Also reads it for where the sun is and what colour the horizon is, so shadows and fog agree with the picture.
import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { assetUrl } from './surface.js';
import { skyStats } from './skyimage.js';

const cache = new Map();
/** Load `sky/<name>.hdr` once. Resolves { texture, sun, elevation, fog (THREE.Color), intensity (exposure so every sky has a similar brightness) }. */
export function loadSkyImage(name) {
  if (!cache.has(name)) cache.set(name, new Promise((resolve, reject) => {
    new HDRLoader().load(assetUrl(`sky/${name}.hdr`), (tex) => {
      // the texture stays half-float (filterable on phones); a float copy is read for the sun and the horizon
      const { width: w, height: h, data: half } = tex.image, data = new Float32Array(half.length);
      for (let i = 0; i < half.length; i++) data[i] = THREE.DataUtils.fromHalfFloat(half[i]);
      const st = skyStats(data, w, h, 4), k = Math.max(0.25, Math.min(1, 0.5 / st.mean));
      tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.LinearSRGBColorSpace;
      tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      // fog is the horizon colour, a little lifted so the far hills fade into the sky rather than past it
      const fog = new THREE.Color(Math.min(1, st.horizon[0] * k), Math.min(1, st.horizon[1] * k), Math.min(1, st.horizon[2] * k)).lerp(new THREE.Color(1, 1, 1), 0.1);
      resolve({ texture: tex, sun: st.sun, elevation: st.elevation, fog, intensity: k });
    }, undefined, reject);
  }));
  return cache.get(name);
}
