import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { byId, STORE } from '../data/store.js';
import { prefersReducedMotion } from '../lib/format.js';
import { scrollToTop } from '../lib/smooth.js';
import { whatsappLink } from '../lib/whatsapp.js';
import BottleImg from './BottleImg.jsx';
import { Logo } from './Brand.jsx';
import { Cash, Chat, Truck } from './icons.jsx';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const LINEUP = ['white-musk', 'legend', 'majestic', 'sensation', 'haya'];
const Insta = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export default function Footer() {
  const ref = useRef(null);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 80%' } });
    tl.from('.footer-cta__bottles > *', { y: 120, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out' })
      .from('.footer-cta__line', { scaleX: 0, duration: 1.2, ease: 'expo.out' }, 0);
    gsap.from('.site-footer__wordwrap > *', {
      y: 40, opacity: 0, duration: 1.4, stagger: 0.12, ease: 'expo.out',
      scrollTrigger: { trigger: '.site-footer__wordwrap', start: 'top 95%' },
    });
  }, { scope: ref });

  return (
    <footer className="site-footer" ref={ref}>
      <section className="footer-cta" aria-labelledby="footer-cta-title">
        <div className="footer-cta__text">
          <p className="eyebrow-gold">Order in a minute</p>
          <h2 id="footer-cta-title" className="footer-cta__title">Your next bottle is one message away.</h2>
          <p className="footer-cta__lead">Fill your cart, send it on WhatsApp, and pay cash when it reaches your door.</p>
          <div className="footer-cta__actions">
            <Link to="/shop" className="btn btn--gold btn--l">Go to the shop</Link>
            <a href={whatsappLink(`Hello ${STORE.name}, I would like to order.`)} target="_blank" rel="noreferrer" className="btn btn--line btn--l"><Chat /> WhatsApp us</a>
          </div>
        </div>
        <div className="footer-cta__shelf" aria-hidden="true">
          <div className="footer-cta__bottles">
            {LINEUP.map(byId).filter(Boolean).map((p) => <BottleImg key={p.id} product={p} height={220} />)}
          </div>
          <span className="footer-cta__line" />
        </div>
      </section>

      <ul className="site-footer__trust">
        <li><Cash /> <span><strong>Cash on delivery</strong> Pay when it arrives</span></li>
        <li><Truck /> <span><strong>Across Pakistan</strong> Delivered to your door</span></li>
        <li><Chat /> <span><strong>Order on WhatsApp</strong> {STORE.whatsappDisplay}</span></li>
      </ul>

      <div className="site-footer__grid">
        <div className="site-footer__brand">
          <Logo size="l" />
          <p>Perfumes and attars from Karachi, made to last on the skin and sent to your door anywhere in Pakistan.</p>
          <div className="site-footer__social">
            <a href={STORE.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Insta /></a>
            <a href={whatsappLink(`Hello ${STORE.name}`)} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Chat /></a>
            {STORE.facebook && <a href={STORE.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">f</a>}
          </div>
        </div>
        <nav aria-label="Shop" className="site-footer__col">
          <p className="site-footer__head">Shop</p>
          <Link to="/shop">All perfumes</Link>
          <Link to="/product/majestic">Majestic</Link>
          <Link to="/shop?c=luxe">Luxe line, 30 ml</Link>
          <Link to="/shop?c=her">For her</Link>
          <Link to="/shop?c=attar">Attars</Link>
        </nav>
        <nav aria-label="Help" className="site-footer__col">
          <p className="site-footer__head">Help</p>
          <Link to="/#finder">Find your scent</Link>
          <Link to="/#offers">Offers</Link>
          <Link to="/#faq">Questions</Link>
          <Link to="/checkout">Your cart</Link>
        </nav>
        <div className="site-footer__col site-footer__contact">
          <p className="site-footer__head">Talk to us</p>
          <a className="site-footer__phone" href={whatsappLink(`Hello ${STORE.name}`)} target="_blank" rel="noreferrer">{STORE.whatsappDisplay}</a>
          <p className="site-footer__muted">WhatsApp for orders and questions</p>
          <a href={STORE.instagram} target="_blank" rel="noreferrer">@muskalhidayah</a>
        </div>
      </div>

      <div className="site-footer__bottom">
        <p>© {new Date().getFullYear()} {STORE.name}. Karachi, Pakistan.</p>
        <button type="button" className="site-footer__top" onClick={() => scrollToTop()}>Back to top <span aria-hidden="true">↑</span></button>
      </div>
      <div className="site-footer__wordwrap" aria-hidden="true">
        <p className="site-footer__word">Musk Al Hidayah</p>
        <p className="site-footer__tagline">Perfumes and attars, Karachi</p>
      </div>
    </footer>
  );
}
