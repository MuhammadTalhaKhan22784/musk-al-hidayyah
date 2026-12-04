import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import BottleImg from '../components/BottleImg.jsx';
import { Cash, Chat, Truck } from '../components/icons.jsx';
import { byId, PRODUCTS, REVIEWS, SHOW_SAMPLE_REVIEWS, STORE } from '../data/store.js';
import { prefersReducedMotion } from '../lib/format.js';
import { whatsappLink } from '../lib/whatsapp.js';
import { useChapter } from './useChapter.js';

// Stand-ins until the client sends real screenshots. They carry no invented
// customer words: the message lines are blank bars and every card says "Sample".
const SAMPLES = [
  { product: 'majestic', time: '10:42', lines: [[92, 64], [78], [55]] },
  { product: 'white-musk', time: '18:05', lines: [[84], [70, 48], [62]] },
  { product: PRODUCTS.find((p) => p.category === 'her')?.id || 'sensation', time: '21:17', lines: [[88, 52], [66], [74, 40]] },
];

function SampleChat({ sample }) {
  const p = byId(sample.product);
  const [first, reply, last] = sample.lines;
  const bars = (ws) => ws.map((w, i) => <i key={i} style={{ width: `${w}%` }} />);
  return (
    <div className="chat">
      <div className="chat__bar">
        <span className="chat__avatar" aria-hidden="true" />
        <div>
          <p className="chat__who">Customer</p>
          <p className="chat__status">online</p>
        </div>
        <span className="chat__tag">Sample</span>
      </div>
      <div className="chat__body">
        <div className="bubble bubble--in bubble--photo">
          {p && <BottleImg product={p} height={150} />}
          <span className="bubble__time">{sample.time}</span>
        </div>
        <div className="bubble bubble--in">{bars(first)}<span className="bubble__time">{sample.time}</span></div>
        <div className="bubble bubble--out">{bars(reply)}<span className="bubble__time">{sample.time} ✓✓</span></div>
        <div className="bubble bubble--in">{bars(last)}<span className="bubble__time">{sample.time}</span></div>
      </div>
    </div>
  );
}

export default function Reviews() {
  const ref = useRef(null);
  useChapter('none', ref);
  const samples = !REVIEWS.length && SHOW_SAMPLE_REVIEWS;
  const shots = REVIEWS.length ? REVIEWS : samples ? SAMPLES : [];

  useGSAP(() => {
    if (prefersReducedMotion() || !shots.length) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.reviews__pile', start: 'top 78%' } });
    tl.from('.reviews__shot > *', { y: 140, opacity: 0, rotate: 6, duration: 1.2, stagger: 0.14, ease: 'expo.out' });
    if (samples) {
      tl.from('.bubble', { scale: 0.8, opacity: 0, transformOrigin: 'left bottom', duration: 0.45, stagger: 0.06, ease: 'back.out(2)' }, 0.5);
    }
    // The pile drifts a little against the scroll.
    gsap.to('.reviews__shot:nth-child(odd)', { y: -30, ease: 'none', scrollTrigger: { trigger: '.reviews__pile', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.reviews__shot:nth-child(even)', { y: 24, ease: 'none', scrollTrigger: { trigger: '.reviews__pile', start: 'top bottom', end: 'bottom top', scrub: true } });
  }, { scope: ref });

  return (
    <section className={`reviews${shots.length ? '' : ' reviews--solo'}`} id="reviews" ref={ref} aria-label="Reviews and ordering">
      <div className="reviews__left">
        {shots.length > 0 && (
          <>
            <div className="reviews__head">
              <p className="eyebrow-gold">From WhatsApp</p>
              <h2 id="reviews-title" className="display-l" data-reveal>What buyers say</h2>
            </div>
            <div className="reviews__pile">
              {shots.map((r, i) => (
                <figure key={i} className="reviews__shot">
                  {samples ? <SampleChat sample={r} /> : <img src={r.src} alt={r.alt} loading="lazy" />}
                </figure>
              ))}
            </div>
            {samples && <p className="reviews__note">Sample layout. Real customer screenshots from WhatsApp go here.</p>}
          </>
        )}
      </div>
      <div className="reviews__close slip">
        <h2 className="display-m" data-reveal>Ready to order?</h2>
        <ul className="facts">
          <li><Cash /> Pay cash when it arrives</li>
          <li><Truck /> Delivered across Pakistan</li>
          <li><Chat /> Questions first? WhatsApp {STORE.whatsappDisplay}</li>
        </ul>
        <Link to="/shop" className="btn btn--gold btn--block">Go to the shop</Link>
        <a href={whatsappLink(`Hello ${STORE.name}, I would like to order.`)} target="_blank" rel="noreferrer" className="btn btn--line btn--block"><Chat /> Order on WhatsApp</a>
      </div>
    </section>
  );
}
