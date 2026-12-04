import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import BottleImg from '../components/BottleImg.jsx';
import { Back, Bag, Chat, Next } from '../components/icons.jsx';
import { byId, HERO } from '../data/store.js';
import { useCart } from '../lib/cart.jsx';
import { describe, prefersReducedMotion, price } from '../lib/format.js';
import { quickOrderLink } from '../lib/whatsapp.js';
import { useChapter, useStage } from './useChapter.js';

gsap.registerPlugin(useGSAP);

const AUTOPLAY = 7; // seconds per perfume

// The hero is a slider of the house's three lead perfumes. The name stands
// huge behind the 3D bottle; swipe, the arrows or the tabs change it, and it
// moves on by itself while nobody is touching it. Whichever is showing when the
// visitor scrolls is the one the notes section below opens on.
export default function Hero({ pick, setPick }) {
  const ref = useRef(null);
  const stage = useStage();
  const { add } = useCart();
  const [hold, setHold] = useState(false);
  const [entered, setEntered] = useState(false);
  const [inView, setInView] = useState(true);
  const lead = HERO[pick];
  const p = byId(lead.id);
  const playing = entered && !hold && inView && !prefersReducedMotion();
  useChapter('hero', ref);

  // The slider only moves on by itself while the page sits at the top, so the
  // perfume the visitor scrolls down with is the one they were looking at.
  useEffect(() => {
    const check = () => setInView(window.scrollY < 24);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  // First arrival, once the loader lifts: the name rises, the ring draws
  // itself around the bottle, and the order box and tagline slide in.
  useEffect(() => {
    if (window.__mahLoaded) { setEntered(true); return undefined; }
    const on = () => setEntered(true);
    window.addEventListener('mah:intro-done', on, { once: true });
    return () => window.removeEventListener('mah:intro-done', on);
  }, []);
  useGSAP(() => {
    if (!entered) return;
    const el = ref.current;
    el.classList.remove('is-pre');
    if (prefersReducedMotion()) return;
    const rings = el.querySelectorAll('.hero__ring path');
    rings.forEach((r) => { const len = r.getTotalLength(); gsap.set(r, { strokeDasharray: len, strokeDashoffset: len }); });
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo(el.querySelectorAll('.hero__word span'), { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.045 }, 0.1)
      .to(rings, { strokeDashoffset: 0, duration: 1.8, stagger: 0.12, ease: 'power3.inOut' }, 0.3)
      .fromTo(el.querySelector('.hero__slip'), { x: -60, opacity: 0 }, { x: 0, opacity: 1, duration: 1.2 }, 0.55)
      .fromTo(el.querySelectorAll('.hero__tag > *'), { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 1.1, stagger: 0.08 }, 0.65)
      .fromTo(el.querySelectorAll('.hero__tab, .hero__arrow'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.06 }, 0.8)
      .fromTo(document.querySelector('.site-header'), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.4);
  }, { scope: ref, dependencies: [entered] });

  // A new perfume: the name rises out of its mask again and the ring pulses.
  const first = useRef(true);
  useGSAP(() => {
    if (first.current) { first.current = false; return; }
    if (prefersReducedMotion()) return;
    gsap.fromTo(ref.current.querySelectorAll('.hero__word span'), { yPercent: 105 }, { yPercent: 0, duration: 1.1, stagger: 0.035, ease: 'expo.out' });
    gsap.fromTo(ref.current.querySelectorAll('.hero__swap'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'power3.out' });
    gsap.fromTo(ref.current.querySelectorAll('.hero__ring'), { scale: 0.94, opacity: 0.3 }, { scale: 1, opacity: 1, duration: 1.2, ease: 'expo.out' });
  }, { scope: ref, dependencies: [pick] });

  // Swipe or drag sideways anywhere on the hero.
  useEffect(() => {
    const el = ref.current;
    let x0 = null;
    const down = (e) => { if (!e.target.closest('a, button')) x0 = e.clientX; };
    const up = (e) => {
      if (x0 == null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50) setPick(pick + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); };
  }, [pick, setPick]);

  const go = (i, dir) => setPick(i, dir);

  return (
    <section
      className="hero is-pre"
      id="top"
      ref={ref}
      aria-roledescription="carousel"
      aria-label="Our lead perfumes"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHold(true)}
      onPointerLeave={() => setHold(false)}
    >
      <div className="hero__glow" aria-hidden="true" />
      <h1 className="sr-only">Musk Al Hidayah: long-lasting perfumes and attars from Karachi</h1>
      <p className="hero__word" aria-hidden="true" key={p.id}>
        {[...p.name].map((ch, i) => <span key={i}>{ch}</span>)}
      </p>
      {!stage && <BottleImg product={p} className="hero__fallback" height={560} eager key={'img' + p.id} />}

      {/* A gold ring around the bottle: its far half sits behind the 3D canvas, its near half in front. */}
      <svg className="hero__ring hero__ring--back" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="ringBack" x1="0" x2="1">
            <stop offset="0" stopColor="#C9A45C" stopOpacity="0" />
            <stop offset="0.5" stopColor="#C9A45C" stopOpacity="0.45" />
            <stop offset="1" stopColor="#C9A45C" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M20 100A480 70 0 0 1 980 100" stroke="url(#ringBack)" />
        <path className="hero__ring-thin" d="M80 112A420 52 0 0 1 920 112" stroke="url(#ringBack)" />
      </svg>
      <svg className="hero__ring hero__ring--front" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="ringFront" x1="0" x2="1">
            <stop offset="0" stopColor="#E8C67F" stopOpacity="0" />
            <stop offset="0.5" stopColor="#E8C67F" stopOpacity="1" />
            <stop offset="1" stopColor="#E8C67F" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="ringSpark">
            <stop offset="0" stopColor="#FFF4D6" />
            <stop offset="1" stopColor="#FFF4D6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path id="ringFrontPath" d="M20 100A480 70 0 0 0 980 100" stroke="url(#ringFront)" />
        <path className="hero__ring-thin" d="M80 112A420 52 0 0 0 920 112" stroke="url(#ringFront)" />
        <ellipse className="hero__spark" rx="14" ry="4" fill="url(#ringSpark)">
          <animateMotion dur="6s" repeatCount="indefinite" rotate="auto"><mpath href="#ringFrontPath" /></animateMotion>
        </ellipse>
      </svg>

      <section className="slip hero__slip" aria-live="polite" aria-label={`Order ${p.name}`}>
        <div className="hero__swap">
          <p className="hero__count">{String(pick + 1).padStart(2, '0')} <span>/ {String(HERO.length).padStart(2, '0')}</span></p>
          <p className="slip__name">{p.name}</p>
          <p className="slip__sub">{describe(p)}</p>
        </div>
        <div className="slip__row hero__swap">
          <p className="slip__price">{price(p.price)}</p>
          <p className="slip__sub">Cash on delivery</p>
        </div>
        <button type="button" className="btn btn--gold btn--block" onClick={() => add(p.id)}><Bag /> Add to cart</button>
        <a className="btn btn--line btn--block" href={quickOrderLink(p)} target="_blank" rel="noreferrer"><Chat /> Order on WhatsApp</a>
      </section>

      <div className="hero__tag">
        <p className="hero__tagline hero__swap">{lead.tagline}</p>
        {lead.sub && <p className="hero__notes hero__swap">{lead.sub}</p>}
        <Link to={`/product/${p.id}`} className="text-link hero__swap">See {p.name} up close</Link>
      </div>

      <div className="hero__nav">
        <button type="button" className="hero__arrow" onClick={() => go(pick - 1, -1)} aria-label="Previous perfume"><Back /></button>
        <div className="hero__tabs" role="tablist" aria-label="Choose a perfume">
          {HERO.map((h, i) => (
            <button
              key={h.id}
              type="button"
              role="tab"
              aria-selected={i === pick}
              className="hero__tab"
              onClick={() => i !== pick && go(i, i > pick ? 1 : -1)}
            >
              <span className="hero__tab-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="hero__tab-name">{byId(h.id).name}</span>
              <span className="hero__tab-bar">
                {i === pick && (
                  <span
                    key={pick}
                    style={{ animationDuration: `${AUTOPLAY}s`, animationPlayState: playing ? 'running' : 'paused' }}
                    onAnimationEnd={() => go(pick + 1, 1)}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <button type="button" className="hero__arrow" onClick={() => go(pick + 1, 1)} aria-label="Next perfume"><Next /></button>
      </div>
    </section>
  );
}
