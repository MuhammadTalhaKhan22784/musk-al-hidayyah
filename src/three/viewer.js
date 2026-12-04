import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createBottle } from './bottles.js';

// One bottle the visitor can turn by dragging. Used on product pages.
//   const v = createViewer(div, product, quality);
//   v.view('cap');  v.dispose();

const VIEWS = { front: { rot: 0, y: -0.12, z: 8.8 }, side: { rot: Math.PI / 2, y: -0.12, z: 8.8 }, cap: { rot: 0.4, y: 0.9, z: 4.8 } };

export function createViewer(container, product, quality) {
  const renderer = new THREE.WebGLRenderer({ antialias: quality.antialias, alpha: true });
  renderer.setPixelRatio(quality.dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.touchAction = 'pan-y';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#4a3622', '#000', 0.7));
  const key = new THREE.DirectionalLight('#FFE2B0', 2.4);
  key.position.set(-3, 5, 4);
  const rim = new THREE.PointLight('#E3B35C', 24, 0, 2);
  rim.position.set(2.4, 1.5, -2.2);
  scene.add(key, rim);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const bottle = createBottle(product, quality);
  const pivot = new THREE.Group();
  bottle.position.y = -bottle.userData.height / 2;
  pivot.add(bottle);
  scene.add(pivot);

  let rot = 0.25;
  let vel = 0;
  let target = null;
  let cam = { ...VIEWS.front };
  let goal = VIEWS.front;
  let dragging = false;
  let lastX = 0;

  const down = (e) => { dragging = true; lastX = e.clientX; target = null; };
  const move = (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    vel = dx * 0.012;
    rot += vel;
  };
  const up = () => { dragging = false; };
  renderer.domElement.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const clock = new THREE.Timer();
  renderer.setAnimationLoop(() => {
    clock.update();
    const dt = Math.min(clock.getDelta(), 0.05);
    if (target != null) {
      rot += (target - rot) * (1 - Math.exp(-5 * dt));
    } else if (!dragging) {
      vel *= Math.exp(-3 * dt);
      rot += vel;
      // Once the spin dies down the bottle sways back to its front, so the
      // label is what people see (square bottles have no label on the back).
      if (Math.abs(vel) < 0.002) {
        const home = Math.round(rot / (Math.PI * 2)) * Math.PI * 2 + (quality.reduced ? 0 : Math.sin(clock.getElapsed() * 0.5) * 0.35);
        rot += (home - rot) * (1 - Math.exp(-1.2 * dt));
      }
    }
    const f = 1 - Math.exp(-4 * dt);
    cam.y += (goal.y - cam.y) * f;
    cam.z += (goal.z - cam.z) * f;
    pivot.rotation.y = rot;
    camera.position.set(0, cam.y + 0.2, cam.z);
    camera.lookAt(0, cam.y * 0.9, 0);
    renderer.render(scene, camera);
  });

  return {
    view(name) {
      goal = VIEWS[name] || VIEWS.front;
      const turns = Math.round(rot / (Math.PI * 2));
      target = turns * Math.PI * 2 + goal.rot;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      scene.traverse((o) => o.geometry?.dispose());
      scene.environment?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
