// Golfer cards: a portrait of each golfer (drawn by golfer.js into a small canvas of its own) and the card's words. View only.
import * as THREE from 'three';
import { createGolfer } from './golfer.js';
import { strengths } from './pick.js';

const W = 300, H = 400;

/** `portrait(golfer, outfit)` gives a picture as a data URL, or '' where a second WebGL context cannot be had. */
export function makePortraits({ detail = true } = {}) {
  const made = new Map();
  let rig = null;
  function setUp() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(W, H, false);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xdfeeff, 0x55704a, 1.8));
    const sun = new THREE.DirectionalLight(0xfff2d8, 1.9); sun.position.set(2, 4, 4); scene.add(sun);
    // head to foot, about as far off as the game shows a golfer (Sego, Dec 30: no close-ups)
    const camera = new THREE.PerspectiveCamera(25, W / H, 0.1, 30); camera.position.set(0.8, 1.5, 4.55); camera.lookAt(0, 0.93, 0);
    return { renderer, scene, camera, golfer: createGolfer(scene, { detail }) };
  }
  return function portrait(who, outfit = null) {
    const key = `${who.id}:${outfit ? outfit.id : ''}`;
    if (made.has(key)) return made.get(key);
    let url = '';
    try {
      rig = rig || setUp();
      const { renderer, scene, camera, golfer } = rig, lefty = who.hand === 'left';
      golfer.dress(who, outfit);
      camera.position.x = lefty ? -0.8 : 0.8; camera.lookAt(0, 0.93, 0); // from the side away from the club, so it stays in the frame
      golfer.stand(0, 0, 0, 0, lefty);
      for (let k = 0; k < 40; k++) golfer.react('stand', 1 / 30); // long enough for the pose and the eyes to settle
      renderer.render(scene, camera);
      url = renderer.domElement.toDataURL('image/png');
    } catch { /* no picture: the card still reads */ }
    made.set(key, url); return url;
  };
}

/** The inside of a golfer's card; `url` is their portrait. Everything in it comes from field.js. */
export function cardHtml(who, url) {
  const { good, bad } = strengths(who);
  return `${url ? `<img alt="" src="${url}" width="90" height="120">` : ''}<span class="gt"><b>${who.name}</b><small>${who.style}${who.hand === 'left' ? ' · left-handed' : ''}</small>${good.map((t) => `<span class="up">▲ ${t}</span>`).join('')}${bad.map((t) => `<span class="down">▼ ${t}</span>`).join('')}</span>`;
}
