import * as THREE from 'three';

// Soft rising particles; the shader moves them, so the CPU does nothing per frame.
// Used twice: faint smoke behind the hero, and gold dust around the attars.
// Point size is capped: on real GPUs uncapped sprites grow huge and the
// additive blend turns the whole hero into a yellow glare.

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  uniform float uStrength;
  uniform float uSize;
  uniform float uGrow;
  uniform float uMax;
  uniform float uRise;
  attribute float aSeed;
  attribute float aSpeed;
  varying float vLife;
  void main() {
    float life = fract(uTime * aSpeed * 0.06 + aSeed);
    vec3 p = position;
    p.y += life * uRise;
    p.x += sin(life * 6.2831 + aSeed * 40.0) * 0.35 * life;
    p.z += cos(life * 5.0 + aSeed * 30.0) * 0.25 * life;
    vLife = life;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = min((uSize + uGrow * life) * uPixel * uStrength / -mv.z, uMax);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uHard;
  varying float vLife;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float soft = smoothstep(0.5, uHard, d);
    float fade = smoothstep(0.0, 0.18, vLife) * (1.0 - smoothstep(0.55, 1.0, vLife));
    gl_FragColor = vec4(uColor, soft * fade * uOpacity);
  }
`;

export function createSmoke(count, pixelRatio, opts = {}) {
  const o = { spread: 0.9, size: 90, grow: 220, max: 150, rise: 3.4, color: '#BFB2A0', opacity: 0.02, hard: 0.0, ...opts };
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const speed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * o.spread;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = -0.4 + Math.random() * 0.4;
    pos[i * 3 + 2] = Math.sin(a) * r * 0.6;
    seed[i] = Math.random();
    speed[i] = 0.6 + Math.random() * 0.8;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixel: { value: pixelRatio },
      uStrength: { value: 1 },
      uSize: { value: o.size },
      uGrow: { value: o.grow },
      uMax: { value: o.max },
      uRise: { value: o.rise },
      uHard: { value: o.hard },
      uColor: { value: new THREE.Color(o.color) },
      uOpacity: { value: o.opacity },
    },
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  points.renderOrder = 0;
  points.userData.baseOpacity = o.opacity;
  return points;
}
