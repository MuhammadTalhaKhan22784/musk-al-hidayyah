import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { HERO } from '../data/store.js';
import { prefersReducedMotion } from '../lib/format.js';
import { useStage } from './useChapter.js';

// The loader: an outline of Majestic slowly fills with oud while the page
// really loads (fonts, the 3D stage, the hero bottle images). Drops keep
// falling into it. When everything is in, the bottle tops up, glows, and the
// curtain lifts; the hero then builds itself (Hero.jsx listens for
// 'mah:intro-done'). No numbers: the fill level is the progress.
const MIN_TIME = 1.4; // seconds, so a fast load still reads as a moment
const MAX_TIME = 5;
// Once per page load: moving between pages inside the site skips it.
let shown = false;

const preload = (src) => new Promise((res) => {
  const img = new Image();
  img.onload = res;
  img.onerror = res;
  img.src = src;
});

export default function Intro({ ready }) {
  const stage = useStage();
  const root = useRef(null);
  const [gone, setGone] = useState(() => shown || prefersReducedMotion());
  const progress = useRef({ done: 0, total: 3 });

  // Count the real work as it finishes; the fill follows.
  useEffect(() => {
    if (gone) return undefined;
    document.documentElement.classList.add('is-intro');
    // Hold the page still while loading without hiding the scrollbar, so
    // nothing jumps sideways when the loader lifts.
    const block = (e) => {
      if (e.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const opts = { capture: true, passive: false };
    ['wheel', 'touchmove', 'keydown'].forEach((t) => window.addEventListener(t, block, opts));
    let alive = true;
    const step = () => { if (alive) progress.current.done += 1; };
    document.fonts?.ready.then(step) ?? step();
    Promise.all(HERO.map((h) => preload(`/bottles/${h.id}.webp`))).then(step);
    return () => {
      alive = false;
      ['wheel', 'touchmove', 'keydown'].forEach((t) => window.removeEventListener(t, block, opts));
    };
  }, [gone]);
  const readyCounted = useRef(false);
  useEffect(() => {
    if (ready && !readyCounted.current) {
      readyCounted.current = true;
      progress.current.done += 1;
    }
  }, [ready]);

  useEffect(() => {
    if (gone) {
      stage?.setIntro(false);
      window.__mahLoaded = true;
      window.dispatchEvent(new Event('mah:intro-done'));
      return undefined;
    }
    stage?.setIntro(true);
    const el = root.current;
    const liquid = el.querySelector('.loader__liquid');
    const level = { v: 0 };
    // The liquid rises inside the glass: 0 is empty, 1 is up to the shoulder.
    const fill = (v) => liquid.setAttribute('transform', `translate(0 ${(1 - v) * 118})`);
    fill(0);
    const t0 = performance.now();
    let leaving = false;

    // The fill eases toward the share of work done (time-based, so a slow
    // frame rate never stalls it), never past 85% until everything is in.
    let shownDone = -1;
    const timers = [];
    const check = setInterval(() => {
      const { done, total } = progress.current;
      if (done !== shownDone) {
        shownDone = done;
        gsap.to(level, { v: Math.min(0.85, 0.12 + (done / total) * 0.73), duration: 0.9, ease: 'power2.out', overwrite: true, onUpdate: () => fill(level.v) });
      }
      const elapsed = (performance.now() - t0) / 1000;
      // Never hold the visitor longer than MAX_TIME: the 3D joins in when it is ready.
      if (!leaving && ((done >= total && elapsed > MIN_TIME) || elapsed > MAX_TIME)) leave();
    }, 100);

    function leave() {
      leaving = true;
      clearInterval(check);
      const tl = gsap.timeline({ onComplete: finish });
      timers.push(setTimeout(reveal, 1200), setTimeout(finish, 2600));
      tl.to(level, { v: 1, duration: 0.6, ease: 'power2.out', overwrite: true, onUpdate: () => fill(level.v) })
        .to(el.querySelector('.loader__glow'), { opacity: 1, scale: 1.25, duration: 0.6, ease: 'power2.out' }, 0.35)
        .to(el.querySelectorAll('.loader__brand > *'), { y: -16, opacity: 0, duration: 0.45, stagger: 0.05, ease: 'power2.in' }, 0.55)
        .to(el.querySelector('.loader__bottle'), { scale: 1.12, y: -20, opacity: 0, filter: 'blur(6px)', duration: 0.6, ease: 'power2.in' }, 0.7)
        .add(reveal, 0.95)
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.0, ease: 'expo.inOut' }, 0.9);
    }
    // Also on timers, so a very slow device (where GSAP slows its clock) still gets in.
    let revealed = false;
    function reveal() {
      if (revealed) return;
      revealed = true;
      stage?.setIntro(false);
      window.__mahLoaded = true;
      window.dispatchEvent(new Event('mah:intro-done'));
    }
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      reveal();
      shown = true;
      document.documentElement.classList.remove('is-intro');
      setGone(true);
    }
    return () => {
      clearInterval(check);
      timers.forEach(clearTimeout);
      document.documentElement.classList.remove('is-intro');
    };
  }, [gone, stage]);

  if (gone) return null;
  return (
    <div className="loader" ref={root} role="status" aria-label="Loading Musk Al Hidayah">
      <div className="loader__stage">
        <span className="loader__glow" aria-hidden="true" />
        <svg className="loader__bottle" viewBox="0 0 120 210" aria-hidden="true">
          <defs>
            <clipPath id="loaderBody">
              <path d="M32 96c-10 6-16 14-16 28v62c0 9 6 14 14 14h60c8 0 14-5 14-14v-62c0-14-6-22-16-28-6-4-10-6-14-8h-28c-4 2-8 4-14 8Z" />
            </clipPath>
            <linearGradient id="loaderOud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#D9A04A" />
              <stop offset="1" stopColor="#6E3410" />
            </linearGradient>
          </defs>
          <g clipPath="url(#loaderBody)">
            <g className="loader__liquid">
              <path className="loader__wave" d="M-120 92q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0V230H-120Z" fill="url(#loaderOud)" />
            </g>
          </g>
          <path className="loader__glass" d="M32 96c-10 6-16 14-16 28v62c0 9 6 14 14 14h60c8 0 14-5 14-14v-62c0-14-6-22-16-28-6-4-10-6-14-8h-28c-4 2-8 4-14 8Z" />
          <path className="loader__glass" d="M46 88V70M74 88V70" />
          <rect className="loader__collar" x="44" y="64" width="32" height="7" rx="1" />
          <path className="loader__drop" d="M60 4c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12Z" />
        </svg>
      </div>
      <div className="loader__brand">
        <p className="loader__ar" lang="ur" dir="rtl">مسک ال ہدایہ</p>
        <p className="loader__en">Musk Al-Hidayah</p>
        <p className="loader__line"><span>Perfumes</span><span>Attars</span><span>Karachi</span></p>
      </div>
    </div>
  );
}
