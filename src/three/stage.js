import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createBottle } from './bottles.js';
import { createDrip } from './drop.js';
import { createSmoke } from './smoke.js';

// The landing page's 3D stage. It knows nothing about React or GSAP:
// the page tells it which chapter is on screen and how far through it the
// visitor has scrolled, and the stage eases every bottle toward that pose.
//
//   const stage = createStage(div, { products, heroIds, quality });
//   stage.setPick(1, +1);        // hero slider: show the second perfume, coming from the right
//   stage.chapter('notes', 0.4);
//   stage.dispose();

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));

export function createStage(container, { products, heroIds, quality }) {
  const renderer = new THREE.WebGLRenderer({ antialias: quality.antialias, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(quality.dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 0, 9.6);

  scene.add(new THREE.HemisphereLight('#4a3622', '#000000', 0.7));
  const key = new THREE.DirectionalLight('#FFE2B0', 2.0);
  key.position.set(-3, 5, 4);
  scene.add(key);
  const rimA = new THREE.PointLight('#E3B35C', 26, 0, 2);
  rimA.position.set(2.6, 1.6, -2.2);
  const rimB = new THREE.PointLight('#C9A45C', 18, 0, 2);
  rimB.position.set(-2.4, 2.2, -2.4);
  scene.add(rimA, rimB);

  const byId = Object.fromEntries(products.map((p) => [p.id, p]));

  // Hero slider: one pivot per perfume, centred on its own middle. Only the
  // chosen one is on show; the others wait just off to the side.
  const heroGroup = new THREE.Group();
  const heroes = heroIds.filter((id) => byId[id]).map((id, i) => {
    const pivot = new THREE.Group();
    const b = createBottle(byId[id], quality);
    b.position.y = -b.userData.height / 2;
    pivot.add(b);
    pivot.userData = { slide: i === 0 ? 0 : 1, target: i === 0 ? 0 : 1, scale: 2.93 / b.userData.height };
    heroGroup.add(pivot);
    return pivot;
  });
  scene.add(heroGroup);
  let pick = 0;

  // Smoke drifting up around the hero
  const smoke = quality.smoke ? createSmoke(Math.round(quality.smoke * 0.55), quality.dpr * window.innerHeight * 0.5, { max: 140 * quality.dpr }) : null;
  if (smoke) {
    smoke.position.y = -1.9;
    scene.add(smoke);
  }

  // Attars: four vials; each in turn lifts its rod and lets oil drip.
  const attarIds = ['white-musk', 'dirham', 'bomb-shell', 'one-men-show'].filter((id) => byId[id]);
  const attars = new THREE.Group();
  const attarItems = attarIds.map((id, i) => {
    const b = createBottle(byId[id], quality);
    b.position.x = (i - (attarIds.length - 1) / 2) * 0.9;
    b.userData.spin = (i % 2 ? -1 : 1) * 0.25;
    b.userData.drips = [createDrip(byId[id].liquid), createDrip(byId[id].liquid)];
    b.userData.drips.forEach((d) => b.add(d.group));
    attars.add(b);
    return b;
  });
  const dust = quality.smoke ? createSmoke(quality.tier === 'high' ? 160 : 60, quality.dpr * window.innerHeight * 0.5, {
    spread: 2.2, size: 6, grow: 10, max: 9 * quality.dpr, rise: 3, color: '#FFE3A0', opacity: 0.55, hard: 0.2,
  }) : null;
  if (dust) {
    dust.position.y = -0.3;
    attars.add(dust);
  }
  scene.add(attars);

  // State the page drives, and the eased values the frame loop uses.
  const state = { name: 'hero', p: 0 };
  let intro = false;
  const now = {
    hero: 0, heroX: 0, heroY: -0.6, heroRot: -0.8, heroScale: 1,
    cam: 9.6, smoke: 1,
    attars: 0,
  };
  // DOM elements that some groups follow, so 3D bottles scroll with their
  // section instead of floating over the next one.
  const anchors = {};
  let pointerX = 0;
  let pointerY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let wide = true;

  const rectOf = (name) => {
    const el = anchors[name];
    if (!el || !el.isConnected) return null;
    const r = el.getBoundingClientRect();
    return r.width || r.height ? r : null;
  };
  const viewHeightAt = (z) => 2 * z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  function targets(t) {
    const { name, p } = state;
    // Anything leaving the stage shrinks where it stands instead of flying across.
    const tg = {
      hero: 0, heroX: now.heroX, heroY: now.heroY, heroRot: now.heroRot, heroScale: now.heroScale,
      cam: wide ? 9.6 : 12.5, smoke: 0,
      attars: 0,
    };
    // A gentle sway around the front, never a full turn: square bottles carry
    // their label on the front only, so every perfume always shows its face.
    const idle = quality.reduced ? 0 : Math.sin(t * 0.45) * 0.32;
    // Beside the notes the bottle rides with the section until it is pinned,
    // so it never sits over the heading while the section scrolls in or out.
    const notesCam = wide ? 8.2 : 12.5;
    const nr = rectOf('notes');
    const Hpx = container.clientHeight || window.innerHeight;
    const off = nr ? Math.max(-9, Math.min(9, (-nr.top * viewHeightAt(notesCam)) / Hpx)) : 0;
    if (intro) {
      Object.assign(tg, { smoke: 1, heroY: -0.6, heroRot: -0.5 });
    } else if (name === 'hero') {
      const W = container.clientWidth || window.innerWidth;
      Object.assign(tg, { hero: 1, heroX: 0, heroY: wide ? -0.08 : 0.45, heroScale: wide ? (W < 1180 ? 0.82 : 1) : 0.92, heroRot: idle + p * 0.45, smoke: 1 - p * 0.5 });
    } else if (name === 'notes') {
      Object.assign(tg, {
        hero: 1,
        heroX: wide ? -1.55 : 0,
        heroY: (wide ? -0.22 : 0.85) + off,
        // A slow sway rather than a full turn: square bottles carry their label on the front only.
        heroRot: 0.25 + Math.sin(p * Math.PI * 3) * 0.55,
        heroScale: wide ? 0.96 : 0.78,
        cam: notesCam,
        smoke: 0.35,
      });
    } else if (name === 'attars') {
      Object.assign(tg, { attars: 1 });
    }
    return tg;
  }

  function layout() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    wide = camera.aspect > 1.05;
    camera.updateProjectionMatrix();
    if (smoke) smoke.material.uniforms.uPixel.value = quality.dpr * h * 0.5;
  }
  const ro = new ResizeObserver(layout);
  ro.observe(container);
  layout();

  const onPointer = (e) => {
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (!quality.reduced) window.addEventListener('pointermove', onPointer, { passive: true });

  // Entering and leaving: the group grows from, or shrinks to, its own centre
  // and sinks a little. It never slides across other sections.
  const show = (obj, v, base = 1, drop = 0.5) => {
    obj.visible = v > 0.02;
    const e = 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
    obj.scale.setScalar(base * (0.2 + 0.8 * e));
    return (1 - e) * -drop;
  };
  // Screen pixels to world units on the z = 0 plane (the camera looks at the origin).
  const toWorld = (px, py) => {
    const vh = viewHeightAt(camera.position.z);
    const W = container.clientWidth || window.innerWidth;
    const Hh = container.clientHeight || window.innerHeight;
    return { x: (px / W - 0.5) * vh * camera.aspect, y: (0.5 - py / Hh) * vh, unit: vh / Hh };
  };

  const clock = new THREE.Timer();
  const tip = { y: 0, z: 0 };
  let t = 0;
  let idleFrames = 0;
  function frame() {
    clock.update();
    const dt = Math.min(clock.getDelta(), 0.1);
    t += dt;
    const tg = targets(t);
    const k = quality.reduced ? 30 : 5;
    for (const key of Object.keys(now)) {
      const hiding = (key === 'hero' || key === 'attars') && tg[key] < now[key];
      const lambda = key === 'heroRot' ? 3 : hiding ? k * 2 : key === 'attars' ? 1.4 : k;
      now[key] = damp(now[key], tg[key], lambda, dt);
    }

    tiltX = damp(tiltX, pointerY * 0.06, 3, dt);
    tiltY = damp(tiltY, pointerX * 0.12, 3, dt);

    // Hero slider: the chosen bottle stands in the middle; the one leaving
    // swings out to one side as the new one swings in from the other.
    const heroDrop = show(heroGroup, now.hero, now.heroScale);
    heroGroup.position.set(now.heroX, now.heroY + heroDrop, 0);
    heroGroup.rotation.x = tiltX;
    const slideW = wide ? 3.4 : 2.6;
    heroes.forEach((pv) => {
      const u = pv.userData;
      u.slide = damp(u.slide, u.target, quality.reduced ? 30 : 4.2, dt);
      const a = Math.abs(u.slide);
      pv.visible = a < 0.6;
      pv.position.set(u.slide * slideW * 0.55, -a * 0.3, -a * 4);
      pv.rotation.y = now.heroRot + tiltY + u.slide * 0.5;
      pv.scale.setScalar(u.scale * (1 - a * 0.55));
    });

    // Smoke
    if (smoke) {
      smoke.visible = now.smoke > 0.01;
      smoke.material.uniforms.uTime.value = t;
      smoke.material.uniforms.uStrength.value = 0.6 + 0.4 * now.smoke;
      smoke.material.uniforms.uOpacity.value = smoke.userData.baseOpacity * now.smoke;
      smoke.position.x = now.heroX;
    }

    // Attars
    attars.visible = now.attars > 0.02;
    const ar = rectOf('attars');
    // Leaving: once the box starts to scroll away, the vials tip over and
    // drop out of sight one after another, caps closing as they go.
    const H = container.clientHeight || window.innerHeight;
    const sticky = ar && getComputedStyle(anchors.attars).position === 'sticky';
    const out = ar ? (sticky ? smooth(0.8 * H, 0.3 * H, ar.bottom) : smooth(0.5 * H, 0.12 * H, ar.bottom)) : 0;
    if (ar) {
      // Vials stand on the bottom edge of their box and fill its height, cap lifted included.
      const base = toWorld(ar.left + ar.width / 2, ar.bottom);
      const byHeight = (ar.height * base.unit) / 3.6;
      const byWidth = (ar.width * base.unit) / 4.1;
      attars.scale.setScalar(Math.min(byHeight, byWidth));
      attars.position.set(base.x, base.y, 0);
    } else {
      attars.scale.setScalar(wide ? 1.05 : 0.78);
      attars.position.set(wide ? 1.5 : 0, wide ? -1.05 : -2.15, 0);
    }
    attars.rotation.y = tiltY * 2;
    const settled = smooth(0.85, 0.98, now.attars) * (1 - smooth(0, 0.25, out));
    attarItems.forEach((b, i) => {
      // Each vial rises in turn as the section arrives, then turns slowly.
      const rise = smooth(i * 0.1, i * 0.1 + 0.5, now.attars);
      const fall = smooth(0.08 + i * 0.16, 0.5 + i * 0.16, out);
      b.position.y = (1 - rise) * -3.2 - fall * fall * 7;
      b.position.z = fall * 0.6;
      b.rotation.z = fall * (i % 2 ? 0.9 : -0.9);
      b.scale.setScalar(0.6 + 0.4 * rise);
      b.rotation.y = quality.reduced ? 0 : Math.sin(t * 0.5 + i) * 0.35 * b.userData.spin * 4;

      // In turn, each vial lifts its rod forward; two drops fall and splash.
      const period = 6;
      const c = quality.reduced ? 0.3 : ((t + i * 1.5) % period) / period;
      const lift = smooth(0, 0.07, c) * (1 - smooth(0.5, 0.6, c)) * settled;
      const cap = b.userData.cap;
      const th = lift * 0.42;
      cap.position.set(0, b.userData.capY + lift * 1.15, lift * 0.32);
      cap.rotation.set(-th, 0, 0);
      tip.y = cap.position.y - 1.12 * Math.cos(th);
      tip.z = cap.position.z + 1.12 * Math.sin(th);
      b.userData.drop.visible = false;
      b.userData.drips.forEach((d, j) => {
        const start = 0.08 + j * 0.16;
        d.update(settled > 0.5 ? (c - start) / 0.3 : 0, tip);
      });
    });
    if (dust) {
      dust.material.uniforms.uTime.value = t;
      dust.material.uniforms.uOpacity.value = 0.55 * now.attars * (1 - out);
    }

    camera.position.z = damp(camera.position.z, tg.cam, 3, dt);
    camera.lookAt(0, 0, 0);

    const anything = heroGroup.visible || attars.visible || (smoke && smoke.visible);
    if (anything) {
      idleFrames = 0;
      renderer.render(scene, camera);
    } else if (idleFrames++ < 2) {
      renderer.clear();
    }
  }
  renderer.setAnimationLoop(frame);

  const visibility = () => renderer.setAnimationLoop(document.hidden ? null : frame);
  document.addEventListener('visibilitychange', visibility);

  return {
    state,
    debug: () => ({ ...now, name: state.name, p: state.p, pick, heroVisible: heroGroup.visible }),
    chapter(name, p) {
      state.name = name;
      state.p = p;
    },
    // dir +1: the new bottle comes in from the right; -1: from the left.
    setPick(i, dir = 1) {
      if (i === pick || !heroes[i]) return;
      heroes[pick].userData.target = -dir;
      const next = heroes[i].userData;
      next.slide = dir;
      next.target = 0;
      pick = i;
    },
    setIntro(on) {
      intro = on;
    },
    anchor(name, el) {
      if (el) anchors[name] = el;
      else delete anchors[name];
    },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', visibility);
      scene.traverse((o) => o.geometry?.dispose());
      scene.environment?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
