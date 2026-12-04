import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { attarLabel, bandLabel, engravingTexture, frontLabel, liquidTexture, ribTexture } from './labels.js';

// Every bottle is built from code: no model files to download.
// The bottom of each bottle sits at y = 0 inside its group.

const mats = new Map();
function shared(key, make) {
  if (!mats.has(key)) mats.set(key, make());
  return mats.get(key);
}

// Clear glass on a dark page: it should only add reflections, never grey haze,
// so it is drawn additively with a black body.
const glass = () => shared('glass', () => new THREE.MeshPhysicalMaterial({
  color: 0x000000, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02,
  envMapIntensity: 2.6, specularIntensity: 1, transparent: true, depthWrite: false,
  blending: THREE.AdditiveBlending,
}));
const glassBack = () => shared('glassBack', () => new THREE.MeshPhysicalMaterial({
  color: 0x000000, roughness: 0.08, side: THREE.BackSide, envMapIntensity: 1.1,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
}));
const gold = () => shared('gold', () => new THREE.MeshStandardMaterial({ color: '#D2AE62', metalness: 1, roughness: 0.2, envMapIntensity: 1.4 }));
const blackCap = (ribbed) => shared('cap' + ribbed, () => new THREE.MeshStandardMaterial({
  color: '#0E0D0C', metalness: 0.35, roughness: 0.36, envMapIntensity: 1.1,
  ...(ribbed ? { bumpMap: ribTexture(), bumpScale: 1.4 } : {}),
}));
// Liquid seen through glass: bright where you look straight in, darker toward
// the edges where light travels through more of it (a cheap stand-in for depth).
const liquid = (hex) => shared('liq' + hex, () => {
  const map = liquidTexture(hex);
  const m = new THREE.MeshStandardMaterial({
    map, color: '#8c8c8c', emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.22,
    roughness: 0.45, metalness: 0, envMapIntensity: 0.2,
  });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float edge = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.6);
        diffuseColor.rgb *= mix(1.0, 0.18, edge);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance *= mix(1.15, 0.1, edge);`);
  };
  return m;
});
const labelMat = (tex, matte = false) => new THREE.MeshStandardMaterial({
  map: tex, roughness: matte ? 0.85 : 0.5, metalness: 0.05, envMapIntensity: matte ? 0.15 : 0.6,
});

let shadowTex = null;
function contactShadow(width) {
  if (!shadowTex) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,0.75)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.7, width * 0.55),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.002;
  m.renderOrder = -1;
  return m;
}

function glassPair(geo) {
  const front = new THREE.Mesh(geo, glass());
  const back = new THREE.Mesh(geo, glassBack());
  front.renderOrder = 2;
  back.renderOrder = 1;
  return [back, front];
}

function round(p, seg) {
  const g = new THREE.Group();
  const outer = [[0.001, 0], [0.64, 0], [0.71, 0.03], [0.74, 0.1], [0.745, 0.25], [0.745, 1.45], [0.73, 1.58], [0.66, 1.7], [0.52, 1.8], [0.34, 1.87], [0.24, 1.91], [0.22, 1.95], [0.22, 2.03]];
  const inner = [[0.001, 0.05], [0.62, 0.05], [0.69, 0.09], [0.705, 0.2], [0.705, 1.44], [0.69, 1.56], [0.62, 1.67], [0.49, 1.76], [0.32, 1.83], [0.2, 1.88], [0.001, 1.88]];
  const v = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
  const juice = new THREE.Mesh(new THREE.LatheGeometry(v(inner), seg), liquid(p.liquid));
  g.add(juice);
  g.userData.juice = juice;
  g.add(...glassPair(new THREE.LatheGeometry(v(outer), seg)));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.752, 0.752, 0.72, seg, 1, true, -Math.PI, Math.PI * 2), labelMat(bandLabel(p)));
  band.position.y = 0.95;
  g.add(band);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.13, seg), gold());
  collar.position.y = 2.07;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.8, seg), blackCap(true));
  cap.position.y = 2.53;
  g.add(collar, cap, contactShadow(1.5));
  g.userData.height = 2.93;
  return g;
}

function box(p, seg, luxe) {
  const g = new THREE.Group();
  const s = luxe ? { w: 1.32, h: 1.72, d: 0.74, r: 0.16, capR: 0.27, capH: 0.62, lw: 0.86, lh: 0.98, ly: 0.84 }
    : { w: 1.5, h: 1.95, d: 0.86, r: 0.12, capR: 0.33, capH: 0.8, lw: 1.06, lh: 1.18, ly: 0.92 };
  const segs = luxe ? 2 : 4;
  const liq = new THREE.Mesh(new RoundedBoxGeometry(s.w - 0.07, s.h - 0.12, s.d - 0.07, segs, s.r * 0.8), liquid(p.liquid));
  liq.position.y = s.h / 2 - 0.01;
  g.add(liq);
  const shell = glassPair(new RoundedBoxGeometry(s.w, s.h, s.d, segs, s.r));
  shell.forEach((m) => { m.position.y = s.h / 2; });
  g.add(...shell);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(s.lw, s.lh), labelMat(frontLabel(p)));
  label.position.set(0, s.ly, s.d / 2 + 0.004);
  g.add(label);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(s.capR * 0.62, s.capR * 0.62, 0.12, 24), glass());
  neck.position.y = s.h + 0.06;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(s.capR, s.capR, s.capH, seg), blackCap(false));
  cap.position.y = s.h + 0.1 + s.capH / 2;
  g.add(neck, cap, contactShadow(s.w));
  g.userData.height = s.h + 0.1 + s.capH;
  return g;
}

const engravedGold = () => shared('engravedGold', () => new THREE.MeshStandardMaterial({
  color: '#D8B466', metalness: 1, roughness: 0.24, envMapIntensity: 1.5,
  bumpMap: engravingTexture(), bumpScale: 2.2,
}));
const oil = (hex) => shared('oil' + hex, () => {
  // Attar oil is clear and golden: lit from inside, darker at the rim.
  const m = new THREE.MeshStandardMaterial({
    color: hex, emissive: hex, emissiveIntensity: 0.32, roughness: 0.2, metalness: 0,
    transparent: true, opacity: 0.92, envMapIntensity: 0.4,
  });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.4);
      totalEmissiveRadiance *= mix(1.25, 0.15, rim);
      diffuseColor.rgb *= mix(1.0, 0.45, rim);`);
  };
  return m;
});

// Shaped after the real vials: a slim clear cylinder of golden oil, a black
// strip label, a short gold collar and an engraved gold dome with a ball on top.
function attar(p, seg) {
  const g = new THREE.Group();
  const H = 1.5;
  const R = 0.28;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.98, R * 0.98, 0.1, seg), glass());
  base.position.y = 0.05;
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.86, H - 0.22, seg), oil(p.liquid));
  liq.position.y = 0.1 + (H - 0.22) / 2;
  g.add(base, liq);
  const shell = glassPair(new THREE.CylinderGeometry(R, R, H, seg));
  shell.forEach((m) => { m.position.y = H / 2; });
  g.add(...shell);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, H * 0.8, 24, 1, true, -0.36, 0.72), labelMat(attarLabel(p), true));
  label.position.y = H / 2 + 0.02;
  g.add(label);

  // The cap lifts off with its glass rod; the scroll animation moves this group.
  const cap = new THREE.Group();
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.22, seg), gold());
  collar.position.y = 0.11;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R + 0.03, 0.025, 10, seg), gold());
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 0.23;
  const domeProfile = [[R + 0.04, 0], [R + 0.05, 0.06], [R + 0.03, 0.16], [R - 0.03, 0.26], [R * 0.62, 0.34], [R * 0.32, 0.39], [0.001, 0.41]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domeProfile, seg), engravedGold());
  dome.position.y = 0.24;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.06, 16), gold());
  neck.position.y = 0.67;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 14), gold());
  finial.position.y = 0.74;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.011, 1.1, 12), shared('rod', () => new THREE.MeshPhysicalMaterial({
    color: '#fff6dd', roughness: 0.05, transparent: true, opacity: 0.55, envMapIntensity: 2, depthWrite: false,
  })));
  rod.position.y = -0.55;
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), oil(p.liquid));
  drop.scale.y = 1.35;
  drop.position.y = -1.12;
  drop.visible = false;
  cap.add(collar, lip, dome, neck, finial, rod, drop);
  cap.position.y = H;
  g.add(cap, contactShadow(0.6));
  g.userData.cap = cap;
  g.userData.capY = H;
  g.userData.drop = drop;
  g.userData.height = H + 0.8;
  return g;
}

export function createBottle(p, quality) {
  const seg = quality?.segments || 64;
  const group = p.shape === 'round' ? round(p, seg)
    : p.shape === 'attar' ? attar(p, seg)
      : box(p, seg, p.shape === 'luxe');
  group.name = p.id;
  return group;
}

export function disposeAll() {
  mats.forEach((m) => {
    m.map?.dispose();
    m.dispose();
  });
  mats.clear();
}
