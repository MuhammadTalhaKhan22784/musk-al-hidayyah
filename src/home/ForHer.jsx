import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import BottleImg from '../components/BottleImg.jsx';
import { PRODUCTS } from '../data/store.js';
import { useCart } from '../lib/cart.jsx';
import { describe, price, prefersReducedMotion } from '../lib/format.js';
import { useChapter } from './useChapter.js';

const PETAL = 'M12 0C18 6 20 14 12 24 4 14 6 6 12 0Z';

export default function ForHer() {
  const ref = useRef(null);
  const { add } = useCart();
  const items = PRODUCTS.filter((p) => p.category === 'her' || p.tags.includes('her'));
  useChapter('none', ref);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    // Arches open from the floor up, then each bottle rises into its niche.
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.niches', start: 'top 78%' } });
    tl.fromTo('.niche__arch', { clipPath: 'inset(100% 0 0 0 round 999px 999px 0 0)' }, {
      clipPath: 'inset(0% 0 0 0 round 999px 999px 0 0)', duration: 1.2, stagger: 0.15, ease: 'expo.out',
    })
      .from('.niche__bottle', { yPercent: 40, opacity: 0, duration: 1.2, stagger: 0.15, ease: 'expo.out' }, 0.3)
      .from('.niche__meta', { y: 20, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'expo.out' }, 0.6);
    // Petals drift down through the section while it scrolls past.
    gsap.utils.toArray('.petal').forEach((el, i) => {
      gsap.fromTo(el, { y: -120 - i * 30, rotate: i * 40 }, {
        y: 520 + i * 40, rotate: i * 40 + 160, x: (i % 2 ? -1 : 1) * 60, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: 1 },
      });
    });
    // The bottles breathe a little while visible.
    gsap.to('.niche__bottle', { y: -10, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.6 });
  }, { scope: ref });

  return (
    <section className="for-her" id="for-her" ref={ref} aria-labelledby="her-title">
      <div className="for-her__petals" aria-hidden="true">
        {[8, 22, 70, 84, 46, 92].map((left, i) => (
          <svg key={left} className="petal" style={{ left: `${left}%`, top: `${(i * 13) % 40}%` }} width={18 + (i % 3) * 8} viewBox="0 0 24 24"><path d={PETAL} /></svg>
        ))}
      </div>
      <div className="for-her__head">
        <h2 id="her-title" className="for-her__title" data-reveal>For her</h2>
        <p>Soft, floral perfumes from the house.</p>
      </div>
      <ul className="niches">
        {items.map((p) => (
          <li className="niche" key={p.id}>
            <Link to={`/product/${p.id}`} className="niche__arch" aria-label={`${p.name}, details`}>
              <span className="niche__light" aria-hidden="true" />
              <BottleImg product={p} height={360} className="niche__bottle" />
            </Link>
            <div className="niche__meta">
              <p className="niche__name">{p.name}</p>
              <p className="niche__sub">{describe(p)}</p>
              <p className="niche__price">{price(p.price)}</p>
              <button type="button" className="btn btn--rose" onClick={() => add(p.id)}>Add to cart</button>
            </div>
          </li>
        ))}
      </ul>
      <Link to="/shop?c=her" className="text-link text-link--rose for-her__all">See every perfume for her</Link>
    </section>
  );
}
