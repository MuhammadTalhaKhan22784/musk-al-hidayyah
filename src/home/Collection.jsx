import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Next } from '../components/icons.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { byId } from '../data/store.js';
import { prefersReducedMotion } from '../lib/format.js';
import { useChapter } from './useChapter.js';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SHELF = ['majestic', 'sensation', 'warrior', 'desire', 'aura', 'sarkar', 'elegance', 'iconic', 'legend', 'haya'];

// The collection as a gallery: on wide screens the section pins and the cards
// glide past as you scroll down; on phones it is a row you swipe. Cards are
// plain images, so they are there the moment the section arrives.
export default function Collection() {
  const ref = useRef(null);
  const items = SHELF.map(byId).filter(Boolean);
  useChapter('none', ref);

  useGSAP(() => {
    const el = ref.current;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 761px) and (min-aspect-ratio: 21/20) and (prefers-reduced-motion: no-preference)', () => {
      el.classList.add('collection--pinned');
      const track = el.querySelector('.collection__track');
      const count = el.querySelector('.collection__count');
      const bar = el.querySelector('.collection__bar span');
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const glide = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: el.querySelector('.collection__pin'),
          start: 'top top',
          end: () => '+=' + distance(),
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            bar.style.transform = `scaleX(${self.progress})`;
            const n = Math.min(items.length, Math.floor(self.progress * items.length) + 1);
            count.textContent = `${String(n).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
          },
        },
      });
      // Each bottle drifts against the glide, so the cards feel deep.
      gsap.utils.toArray('.pcard__bottle', el).forEach((b) => {
        gsap.fromTo(b, { xPercent: 22, rotate: 5 }, {
          xPercent: -22, rotate: -5, ease: 'none',
          scrollTrigger: { trigger: b.closest('.pcard'), containerAnimation: glide, start: 'left right', end: 'right left', scrub: true },
        });
      });
      gsap.to(el.querySelector('.collection__bgword'), {
        xPercent: -35, ease: 'none',
        scrollTrigger: { trigger: el.querySelector('.collection__pin'), start: 'top top', end: () => '+=' + distance(), scrub: true },
      });
      return () => el.classList.remove('collection--pinned');
    });
    if (!prefersReducedMotion()) {
      gsap.from(el.querySelectorAll('.pcard'), {
        y: 90, opacity: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 75%', once: true },
      });
    }
    return () => mm.revert();
  }, { scope: ref });

  return (
    <section className="collection" id="collection" ref={ref} aria-labelledby="collection-title">
      <div className="collection__pin">
        <p className="collection__bgword" aria-hidden="true">Collection</p>
        <div className="collection__head">
          <p className="eyebrow-gold">The house, {items.length} perfumes</p>
          <h2 id="collection-title" className="display-l" data-reveal>The collection</h2>
          <p className="muted">Every bottle in the house. Mix any of them in one order and pay cash when it arrives.</p>
          <div className="collection__meta">
            <span className="collection__count">01 / {String(items.length).padStart(2, '0')}</span>
            <span className="collection__bar"><span /></span>
          </div>
          <Link to="/shop" className="text-link">Open the full shop <Next size={16} /></Link>
        </div>

        <ul className="collection__track">
          {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} eager />)}
          <li className="pcard pcard--end">
            <Link to="/shop">
              <span className="pcard__end-title">The whole shop</span>
              <span className="muted">Perfumes, the Luxe line, for her and attars.</span>
              <span className="pcard__end-arrow" aria-hidden="true"><Next size={26} /></span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
