import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Share } from '../components/icons.jsx';
import { OFFERS } from '../data/store.js';
import { price, prefersReducedMotion } from '../lib/format.js';
import { useChapter } from './useChapter.js';

export default function Offers() {
  const ref = useRef(null);
  const offers = OFFERS.filter((o) => o.active);
  useChapter('none', ref);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.from('.chit', {
      y: 80, rotate: 0, opacity: 0, stagger: 0.15, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.offers__chits', start: 'top 80%' },
    });
  }, { scope: ref });

  const share = async () => {
    const data = { title: 'Musk Al Hidayah', text: 'Perfumes and attars, cash on delivery across Pakistan.', url: window.location.origin };
    try {
      if (navigator.share) await navigator.share(data);
      else await navigator.clipboard.writeText(data.url);
    } catch { /* the visitor closed the share sheet */ }
  };

  return (
    <section className="offers" id="offers" ref={ref} aria-labelledby="offers-title">
      <div className="offers__refer">
        <h2 id="offers-title" className="display-l" data-reveal>Bring three friends, get a 30 ml free.</h2>
        <ol className="steps">
          <li><span>1</span><div><p className="steps__title">Three friends buy any perfume</p><p className="muted">They order from us as usual, on WhatsApp.</p></div></li>
          <li><span>2</span><div><p className="steps__title">They send you their screenshot</p><p className="muted">Proof of each order, shared with you.</p></div></li>
          <li><span>3</span><div><p className="steps__title">You get a 30 ml perfume, free</p><p className="muted">Send us the three screenshots and pick your bottle.</p></div></li>
        </ol>
        <button type="button" className="btn btn--line" onClick={share}><Share /> Share this page with a friend</button>
      </div>
      <div className="offers__chits">
        {offers.map((o, i) => (
          <div key={o.id} className={`chit chit--${i % 2 ? 'honey' : 'paper'}`}>
            <p className="chit__title">{o.title}</p>
            <p>{o.body}{o.price != null ? ` ${price(o.price)}.` : ''}</p>
            {o.until && <p className="chit__until">Until {o.until}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
