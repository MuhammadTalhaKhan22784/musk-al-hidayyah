// Picks how much the 3D scene may spend, from what the device tells us.
// tier 'high': desktop-class GPU. 'low': phones and weak laptops.
// null: no WebGL at all, the site falls back to drawn bottles.

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function detectQuality() {
  if (typeof window === 'undefined' || !webglAvailable()) return null;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.innerWidth < 760;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const low = coarse || narrow || cores <= 4 || memory < 4;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    tier: low ? 'low' : 'high',
    dpr: Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2),
    antialias: !low,
    smoke: reduced ? 0 : low ? 70 : 220,
    segments: low ? 48 : 96,
    reduced,
  };
}
