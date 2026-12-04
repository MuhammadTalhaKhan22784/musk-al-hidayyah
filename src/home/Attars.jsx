import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import BottleImg from '../components/BottleImg.jsx';
import { OFFERS, PRODUCTS } from '../data/store.js';
import { price } from '../lib/format.js';
import { useChapter, useStage } from './useChapter.js';

// The page ground turns the colour of attar oil while this section is on screen.
export default function Attars() {
  const ref = useRef(null);
  const stage = useStage();
  const attars = PRODUCTS.filter((p) => p.category === 'attar');
  const offer = OFFERS.find((o) => o.id === 'attars3' && o.active);
  const slot = useRef(null);
  useChapter('attars', ref, { start: 'top 60%', end: 'bottom top' });
  useEffect(() => {
    if (!stage) return undefined;
    stage.anchor('attars', slot.current);
    return () => stage.anchor('attars', null);
  }, [stage]);

  useGSAP(() => {
    const tint = document.querySelector('.page-tint');
    if (!tint) return;
    gsap.fromTo(tint, { opacity: 0 }, {
      opacity: 1, ease: 'none',
      scrollTrigger: { trigger: ref.current, start: 'top 55%', end: 'top 15%', scrub: true },
    });
    gsap.to(tint, {
      opacity: 0, ease: 'none', immediateRender: false,
      scrollTrigger: { trigger: ref.current, start: 'bottom 55%', end: 'bottom 30%', scrub: true },
    });
  }, { scope: ref });

  return (
    <section className="attars" id="attars" ref={ref} aria-labelledby="attars-title">
      <div className="attars__text">
        <h2 id="attars-title" className="attars__title" data-reveal>Attars</h2>
        <p className="attars__lead">Concentrated perfume oil in a small glass vial. Lift the rod, touch your wrist.</p>
        {offer && (
          <div className="attars__offer">
            <p className="attars__offer-title">{offer.title}{offer.price != null ? ` for ${price(offer.price)}` : ''}</p>
            <p>{offer.body}{offer.until ? ` Until ${offer.until}.` : ''}</p>
          </div>
        )}
        {stage && (
          <ul className="attars__names">
            {attars.map((p) => <li key={p.id}><Link to={`/product/${p.id}`}>{p.name}</Link></li>)}
          </ul>
        )}
        <Link to="/shop?c=attar" className="btn btn--ink">Choose your attars</Link>
      </div>
      {stage && <div className="attars__stage" ref={slot} aria-hidden="true" />}
      {!stage && (
        <ul className="attars__row">
          {attars.map((p) => (
            <li key={p.id}>
              <BottleImg product={p} height={320} />
              <Link to={`/product/${p.id}`}>{p.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
