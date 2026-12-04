import * as THREE from 'three';

// Oil drops for the attars: a drop gathers on the tip of a lifted rod, falls,
// and splashes on the floor with a small ring and a few droplets.

let dropGeo = null;
function teardrop() {
  if (dropGeo) return dropGeo;
  // r = sin(a) * sin(a/2)^1.25: a round bottom and a soft point on top.
  const pts = [];
  const n = 32;
  for (let i = n; i >= 0; i--) {
    const a = (i / n) * Math.PI;
    const r = Math.sin(a) * Math.pow(Math.sin(a / 2), 1.25);
    pts.push(new THREE.Vector2(Math.max(r, 0.0001) * 0.78, Math.cos(a)));
  }
  dropGeo = new THREE.LatheGeometry(pts, 24);
  return dropGeo;
}

const oilMats = new Map();
function oilMat(hex) {
  if (!oilMats.has(hex)) {
    oilMats.set(hex, new THREE.MeshPhysicalMaterial({
      color: hex, emissive: hex, emissiveIntensity: 0.35, roughness: 0.06, clearcoat: 1,
      clearcoatRoughness: 0.03, envMapIntensity: 1.6, transparent: true, opacity: 0.95,
    }));
  }
  return oilMats.get(hex);
}

const ringGeo = new THREE.TorusGeometry(1, 0.06, 6, 40);
const bitGeo = new THREE.SphereGeometry(1, 10, 8);

// One dripping set per vial; everything is in the vial's own space.
export function createDrip(hex) {
  const group = new THREE.Group();
  const drop = new THREE.Mesh(teardrop(), oilMat(hex));
  const ringMat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0, depthWrite: false });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  const bits = [0, 1, 2, 3].map((i) => {
    const m = new THREE.Mesh(bitGeo, oilMat(hex));
    m.userData.a = (i / 4) * Math.PI * 2 + 0.4;
    group.add(m);
    return m;
  });
  group.add(drop, ring);
  group.visible = false;

  return {
    group,
    // u: 0..1 through one drop's life. tip: where the rod ends.
    update(u, tip) {
      group.visible = u > 0 && u < 1;
      if (!group.visible) return;
      const size = 0.085;
      // 0 to 0.45: the drop swells on the tip
      // 0.45 to 0.72: it falls, stretching as it speeds up
      // 0.72 to 1: it splashes
      if (u < 0.72) {
        drop.visible = true;
        const grow = Math.min(1, u / 0.45);
        const f = Math.max(0, (u - 0.45) / 0.27);
        const y = tip.y - size * 0.9 - f * f * (tip.y - size);
        drop.position.set(0, y, tip.z);
        // The point of a teardrop is up; a falling drop stretches along y.
        drop.scale.set(size * grow, size * grow * (1 + f * 0.8), size * grow);
      } else {
        drop.visible = false;
      }
      const s = Math.max(0, (u - 0.72) / 0.28);
      ring.visible = s > 0;
      ring.position.set(0, 0.006, tip.z);
      ring.scale.setScalar(0.04 + s * 0.3);
      ring.scale.z = 0.04 + s * 0.3;
      ringMat.opacity = (1 - s) * 0.85;
      bits.forEach((b) => {
        b.visible = s > 0 && s < 0.9;
        const r = s * 0.22;
        b.position.set(Math.cos(b.userData.a) * r, 4 * s * (1 - s) * 0.16, tip.z + Math.sin(b.userData.a) * r * 0.6);
        b.scale.setScalar(0.016 * (1 - s));
      });
    },
  };
}
