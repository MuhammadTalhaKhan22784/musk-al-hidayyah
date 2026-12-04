import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './format.js';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

// Smooth scrolling that ScrollTrigger can read. Skipped for people who ask
// their device for less motion, and on touch screens where native momentum
// scrolling already feels right.
export function startSmoothScroll() {
  if (lenis || prefersReducedMotion()) return null;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  if (coarse) return null;
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

function tick(time) {
  lenis?.raf(time * 1000);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true });
  else window.scrollTo(0, 0);
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -20 });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function pauseScroll(paused) {
  if (!lenis) return;
  if (paused) lenis.stop(); else lenis.start();
}
