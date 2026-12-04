import * as THREE from 'three';

// Labels are drawn on a canvas, so they stay sharp and need no image files.
// They are redrawn once the web fonts arrive.

const ARABIC = 'مسک ال ہدایہ';
const GOLD = ['#F3D58E', '#C9A45C', '#8C6B32'];
let fontsReady = null;
const pending = new Set();

function ensureFonts() {
  if (fontsReady) return fontsReady;
  if (!document.fonts?.load) return (fontsReady = Promise.resolve());
  fontsReady = Promise.all([
    document.fonts.load('700 100px "Aref Ruqaa"', ARABIC),
    document.fonts.load('600 100px "Oswald"', 'MAJESTIC'),
    document.fonts.load('400 40px "Readex Pro"', 'MUSK'),
    document.fonts.load('400 50px "Rozha One"', 'DIRHAM'),
  ]).catch(() => {}).then(() => {
    pending.forEach((fn) => fn());
    pending.clear();
  });
  return fontsReady;
}

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const redraw = () => {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
    tex.needsUpdate = true;
  };
  redraw();
  ensureFonts();
  pending.add(redraw);
  return tex;
}

function goldFill(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, GOLD[0]);
  g.addColorStop(0.55, GOLD[1]);
  g.addColorStop(1, GOLD[2]);
  return g;
}

function quill(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.bezierCurveTo(4, 36, 14, 14, 36, 0);
  ctx.bezierCurveTo(32, 18, 24, 36, 10, 56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, 70);
  ctx.bezierCurveTo(2, 46, 16, 22, 36, 0);
  ctx.stroke();
  ctx.restore();
}

function spaced(ctx, text, x, y, spacing) {
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = spacing + 'px';
    ctx.fillText(text, x, y);
    ctx.letterSpacing = '0px';
  } else {
    ctx.fillText(text, x, y);
  }
}

// Majestic: a black band right round the bottle, the face centred at the front.
export function bandLabel(p) {
  return canvasTexture(2048, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#050505');
    g.addColorStop(0.5, '#141210');
    g.addColorStop(1, '#050505');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // The face sits at the front (centre) and again at the back (both edges,
    // which meet behind the bottle), so a turning bottle never shows a blank band.
    const face = (cx) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#F2EBDD';
      ctx.font = '700 66px "Aref Ruqaa", serif';
      ctx.direction = 'rtl';
      ctx.fillText(ARABIC, cx - 10, 92);
      ctx.direction = 'ltr';
      quill(ctx, cx + 120, 34, 0.95, '#F2EBDD');
      ctx.fillStyle = '#CFC5B3';
      ctx.font = '400 16px "Readex Pro", sans-serif';
      spaced(ctx, 'MUSK AL-HIDAYAH', cx - 10, 124, 4);
      ctx.fillStyle = goldFill(ctx, 150, 250);
      ctx.font = '600 104px "Oswald", sans-serif';
      spaced(ctx, p.name.toUpperCase(), cx, 248, 3);
      ctx.fillStyle = '#CFC5B3';
      ctx.font = '400 17px "Readex Pro", sans-serif';
      spaced(ctx, ['EAU DE PARFUM', (p.size || '').toUpperCase()].filter(Boolean).join('  |  '), cx, 292, 4);
    };
    face(w / 2);
    face(0);
    face(w);
  });
}

// 50 ml and Luxe: a flat label on the front face.
export function frontLabel(p) {
  const style = p.shape === 'luxe' ? (p.label || 'framed') : 'black';
  return canvasTexture(512, 576, (ctx, w, h) => {
    const bg = style === 'kraft' ? '#5A4430' : style === 'framed' ? '#15110D' : '#0A0A0A';
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = style === 'black' ? '#F2EBDD' : style === 'kraft' ? '#E3C27A' : '#C9A45C';
    ctx.lineWidth = style === 'black' ? 3 : 4;
    const inset = style === 'black' ? 6 : 22;
    ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F2EBDD';
    ctx.font = '700 64px "Aref Ruqaa", serif';
    ctx.direction = 'rtl';
    ctx.fillText(ARABIC, w / 2 - 14, 130);
    ctx.direction = 'ltr';
    quill(ctx, w / 2 + 128, 74, 0.9, '#F2EBDD');
    ctx.fillStyle = '#CFC5B3';
    ctx.font = '400 15px "Readex Pro", sans-serif';
    spaced(ctx, 'MUSK AL-HIDAYAH', w / 2, 168, 3);
    const name = p.name.toUpperCase();
    const size = name.length > 9 ? 70 : 88;
    ctx.fillStyle = style === 'kraft' ? '#F2EBDD' : goldFill(ctx, 250, 350);
    ctx.font = `600 ${size}px "Oswald", sans-serif`;
    spaced(ctx, name, w / 2, 340, 2);
    ctx.fillStyle = '#CFC5B3';
    ctx.font = '400 17px "Readex Pro", sans-serif';
    spaced(ctx, ['EAU DE PARFUM', (p.size || '').toUpperCase()].filter(Boolean).join('  |  '), w / 2, 470, 3);
  });
}

// Attar: a narrow black strip, the name in a white serif running top to bottom,
// like the printed strips on the real vials.
export function attarLabel(p) {
  return canvasTexture(128, 768, (ctx, w, h) => {
    ctx.fillStyle = '#050403';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(242,235,221,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 10, w - 16, h - 20);
    ctx.save();
    ctx.translate(w / 2 + 16, h / 2);
    ctx.rotate(Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F7F1E6';
    ctx.font = `400 ${p.name.length > 10 ? 46 : 54}px "Rozha One", serif`;
    spaced(ctx, p.name.toUpperCase(), 0, 0, 5);
    ctx.restore();
  });
}

// Engraved rings and flutes for the gold attar domes (bump map).
let engraving = null;
export function engravingTexture() {
  if (engraving) return engraving;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 32) {
    const g = ctx.createLinearGradient(x, 0, x + 32, 0);
    g.addColorStop(0, '#5a5a5a');
    g.addColorStop(0.5, '#d0d0d0');
    g.addColorStop(1, '#5a5a5a');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 32, 150);
  }
  ctx.fillStyle = '#e8e8e8';
  [150, 176, 210].forEach((y) => ctx.fillRect(0, y, 512, 6));
  ctx.fillStyle = '#404040';
  [158, 184, 218].forEach((y) => ctx.fillRect(0, y, 512, 3));
  engraving = new THREE.CanvasTexture(c);
  engraving.wrapS = THREE.RepeatWrapping;
  return engraving;
}

// Fine vertical ribs for the black caps, used as a bump map.
let ribs = null;
export function ribTexture() {
  if (ribs) return ribs;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 8;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 256; x += 8) {
    const g = ctx.createLinearGradient(x, 0, x + 8, 0);
    g.addColorStop(0, '#000');
    g.addColorStop(0.5, '#fff');
    g.addColorStop(1, '#000');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 8, 8);
  }
  ribs = new THREE.CanvasTexture(c);
  ribs.wrapS = THREE.RepeatWrapping;
  ribs.repeat.set(6, 1);
  return ribs;
}

// A soft vertical gradient so the liquid glows at the top and deepens below.
export function liquidTexture(hex) {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d');
  const base = new THREE.Color(hex);
  const top = base.clone().lerp(new THREE.Color('#FFD89A'), 0.18);
  const bottom = base.clone().multiplyScalar(0.32);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#' + top.getHexString());
  g.addColorStop(0.45, '#' + base.getHexString());
  g.addColorStop(1, '#' + bottom.getHexString());
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
