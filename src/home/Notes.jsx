import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from 'react-router-dom';
import { Bag, Chat, Next, NoteIcon } from '../components/icons.jsx';
import { byId, HERO } from '../data/store.js';
import { useCart } from '../lib/cart.jsx';
import { describe, prefersReducedMotion, price } from '../lib/format.js';
import { quickOrderLink } from '../lib/whatsapp.js';
import { useChapter, useStage } from './useChapter.js';

gsap.registerPlugin(useGSAP, ScrollTrigger);

// What each note smells like, in plain words.
const NOTE_LINES = {
  Oakmoss: 'Damp forest floor, deep and green.',
  'English lavender': 'Clean and herbal, a little powdery.',
  Blackcurrant: 'Dark fruit with a tart edge.',
  Jasmine: 'White flowers, warm at night.',
};
// Until the house sends a perfume's notes, its row list describes its
// character from the finder tags in store.js instead.
const TAG_ROWS = {
  fresh: ['Fresh', 'Clean and bright.'],
  woody: ['Woody', 'Deep and warm.'],
  sweet: ['Sweet', 'Soft and warm.'],
  floral: ['Floral', 'Flowers, soft and close.'],
  sport: ['Gym and sport', 'Made for movement.'],
  daily: ['Every day', 'Easy to wear from the morning on.'],
  evening: ['Evenings out', 'Close and warm at night.'],
  occasion: ['Weddings and Eid', 'For the days that matter.'],
  him: ['For him', 'Made with men in mind.'],
  her: ['For her', 'Made with women in mind.'],
};
const rowsFor = (p) => (p.notes?.length
  ? p.notes.map((n) => [n, NOTE_LINES[n] || ''])
  : p.tags.filter((t) => TAG_ROWS[t]).map((t) => TAG_ROWS[t])).slice(0, 4);

export default function Notes({ pick = 0, setPick }) {
  const ref = useRef(null);
  const { add } = useCart();
  const p = byId(HERO[pick].id);
  const rows = rowsFor(p);
  const hasNotes = !!p.notes?.length;
  const stage = useStage();
  useEffect(() => {
    if (!stage) return undefined;
    stage.anchor('notes', ref.current.querySelector('.notes__pin'));
    return () => stage.anchor('notes', null);
  }, [stage]);
  useChapter('notes', ref, { start: 'top 55%', end: 'bottom 80%' });

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const items = gsap.utils.toArray('.note');
    const ink = ref.current.querySelector('.notes__ink path');
    const len = ink.getTotalLength();
    gsap.set(ink, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(items, { '--write': '0%', opacity: 0.25 });
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ref.current.querySelector('.notes__pin'),
        start: 'top top',
        end: '+=180%',
        pin: true,
        scrub: 0.6,
      },
    });
    tl.to(ink, { strokeDashoffset: 0, ease: 'none', duration: items.length });
    items.forEach((el, i) => {
      tl.to(el, { '--write': '100%', opacity: 1, ease: 'power1.inOut', duration: 0.8 }, i * 0.95 + 0.1);
    });
    tl.from(ref.current.querySelector('.notes__buy'), { y: 30, opacity: 0, duration: 0.8, ease: 'power2.out' }, items.length * 0.95 - 0.3);
  }, { scope: ref });

  // A new perfume chosen: the rows and the order bar cross-fade.
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(ref.current.querySelectorAll('.note > div, .note > svg, .notes__buy > div'), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: 'power3.out' });
  }, { scope: ref, dependencies: [pick] });

  return (
    <section className="notes" id="notes" ref={ref} aria-labelledby="notes-title">
      <div className="notes__pin">
        <div className="notes__head">
          <p className="eyebrow-gold">{hasNotes ? 'The notes' : 'The character'}</p>
          <h2 id="notes-title" className="display-l" data-reveal>Inside <span key={p.id} className="notes__name">{p.name}</span></h2>
          <div className="notes__tabs" role="tablist" aria-label="Choose a perfume">
            {HERO.map((h, i) => (
              <button key={h.id} type="button" role="tab" aria-selected={i === pick} onClick={() => i !== pick && setPick?.(i, i > pick ? 1 : -1)}>
                {byId(h.id).name}
              </button>
            ))}
          </div>
        </div>
        <svg className="notes__ink" viewBox="0 0 600 760" preserveAspectRatio="none" aria-hidden="true">
          <path d="M20 40C140 30 180 100 200 130 250 200 260 280 260 330 270 420 300 480 300 540 300 600 260 660 200 720" />
        </svg>
        <ul className="notes__list">
          {[0, 1, 2, 3].map((i) => {
            const row = rows[i];
            if (!row) return <li className="note" key={i} aria-hidden="true" style={{ visibility: 'hidden' }}><div><p className="note__name">&nbsp;</p></div></li>;
            const [name, line] = row;
            return (
            <li className="note" key={i}>
              {hasNotes ? <NoteIcon note={name} /> : <span className="note__dot" aria-hidden="true" />}
              <div>
                <p className="note__name">{name}</p>
                <p className="note__line">{line}</p>
              </div>
            </li>
            );
          })}
        </ul>
        <div className="notes__buy">
          <div className="notes__buy-top">
            <div>
              <p className="notes__buy-name">{p.name}</p>
              <p className="notes__buy-desc">{describe(p)}</p>
            </div>
            <p className="notes__buy-price"><strong>{price(p.price)}</strong><span>Cash on delivery</span></p>
          </div>
          <div className="notes__buy-actions">
            <button type="button" className="btn btn--gold" onClick={() => add(p.id)}><Bag /> Add to cart</button>
            <a className="notes__buy-icon" href={quickOrderLink(p)} target="_blank" rel="noreferrer" aria-label={`Order ${p.name} on WhatsApp`}><Chat /></a>
            <Link to={`/product/${p.id}`} className="notes__buy-icon" aria-label={`${p.name}, details`}><Next /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
