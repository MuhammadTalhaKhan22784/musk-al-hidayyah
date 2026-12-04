// Renders every bottle from the 3D models to a transparent WebP, all at the
// same scale and from the same angle, so the shop, cart and drawings match the
// 3D page. Run with `npm run render:bottles` (needs the dev server and Playwright).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import '@fontsource/rozha-one/latin-400.css';
import '@fontsource/readex-pro/latin-400.css';
import '@fontsource/aref-ruqaa/arabic-700.css';
import '@fontsource/oswald/latin-500.css';
import '@fontsource/oswald/latin-600.css';
import { PRODUCTS } from '../src/data/store.js';
import { createBottle } from '../src/three/bottles.js';

const W = 600;
const H = 900;
const WORLD_H = 3.3; // world units shown top to bottom: every bottle at one scale

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight('#5a4630', '#000', 0.8));
const key = new THREE.DirectionalLight('#FFE6BC', 2.1);
key.position.set(-3, 5, 4);
const rimA = new THREE.PointLight('#E3B35C', 22, 0, 2);
rimA.position.set(2.6, 1.6, -2.2);
const rimB = new THREE.PointLight('#C9A45C', 14, 0, 2);
rimB.position.set(-2.4, 2.2, -2.4);
scene.add(key, rimA, rimB);

const dist = 12;
const camera = new THREE.PerspectiveCamera(2 * THREE.MathUtils.radToDeg(Math.atan(WORLD_H / 2 / dist)), W / H, 0.1, 100);
camera.position.set(0, WORLD_H / 2 - 0.12, dist);
camera.lookAt(0, WORLD_H / 2 - 0.12, 0);

const gl = renderer.getContext();
const read = () => {
  const px = new Uint8Array(W * H * 4);
  gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return px;
};

// Two renders over two flat greys give exact alpha (difference matting).
// Glass that only adds light becomes a soft, partly transparent highlight.
function renderMatted(obj) {
  scene.add(obj);
  const shots = [0.2, 0.8].map((g) => {
    renderer.setClearColor(new THREE.Color(g, g, g), 1);
    renderer.render(scene, camera);
    return read();
  });
  scene.remove(obj);
  const [a, b] = shots;
  const bgA = [a[0], a[1], a[2]];
  const bgB = [b[0], b[1], b[2]];
  const out = new ImageData(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = ((H - 1 - y) * W + x) * 4;
      const o = (y * W + x) * 4;
      let alpha = 0;
      for (let c = 0; c < 3; c++) alpha += 1 - (b[i + c] - a[i + c]) / Math.max(1, bgB[c] - bgA[c]);
      alpha = Math.min(1, Math.max(0, alpha / 3));
      const pre = [0, 1, 2].map((c) => Math.max(0, a[i + c] - bgA[c] * (1 - alpha)));
      const glow = Math.max(...pre) / 255;
      const outA = Math.min(1, Math.max(alpha, glow * 0.9));
      for (let c = 0; c < 3; c++) out.data[o + c] = outA > 0 ? Math.min(255, pre[c] / outA) : 0;
      out.data[o + 3] = Math.round(outA * 255);
    }
  }
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  c.getContext('2d').putImageData(out, 0, 0);
  return c.toDataURL('image/webp', 0.88);
}

async function ready() {
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('700 60px "Aref Ruqaa"', 'مسک'),
    document.fonts.load('600 60px "Oswald"', 'A'),
    document.fonts.load('400 60px "Rozha One"', 'A'),
    document.fonts.load('400 20px "Readex Pro"', 'A'),
  ]);
  await new Promise((r) => setTimeout(r, 300));
}

window.renderBottle = async (id) => {
  const p = PRODUCTS.find((x) => x.id === id);
  const b = createBottle(p, { segments: 128 });
  b.rotation.y = p.shape === 'attar' ? 0 : -0.32;
  await new Promise((r) => setTimeout(r, 60));
  return renderMatted(b);
};
window.productIds = PRODUCTS.map((p) => p.id);

ready().then(() => {
  // A first throwaway render so canvas labels are drawn with the loaded fonts.
  const warm = createBottle(PRODUCTS[0], { segments: 32 });
  scene.add(warm);
  renderer.render(scene, camera);
  scene.remove(warm);
  window.rendererReady = true;
  document.getElementById('status').textContent = 'Ready';
});
