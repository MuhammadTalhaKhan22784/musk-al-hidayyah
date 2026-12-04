import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import BottleImg from '../components/BottleImg.jsx';
import { Back, Bag } from '../components/icons.jsx';
import { PRODUCTS } from '../data/store.js';
import { useCart } from '../lib/cart.jsx';
import { describe, prefersReducedMotion, price } from '../lib/format.js';
import { useChapter } from './useChapter.js';

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' };
const ICONS = {
  daily: <svg viewBox="0 0 40 40" {...s}><circle cx="20" cy="20" r="7" /><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M8.7 31.3l3.5-3.5M27.8 12.2l3.5-3.5" /></svg>,
  evening: <svg viewBox="0 0 40 40" {...s}><path d="M27 29A12 12 0 0 1 17 7a12 12 0 1 0 15 17 12 12 0 0 1-5 5Z" /><path d="M29 8l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z" /></svg>,
  sport: <svg viewBox="0 0 40 40" {...s}><path d="M8 15v10M12 12v16M28 12v16M32 15v10M12 20h16" /></svg>,
  occasion: <svg viewBox="0 0 40 40" {...s}><path d="M24 8a12 12 0 1 0 8 16A10 10 0 0 1 24 8Z" /><path d="M29 10l1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4Z" /></svg>,
  fresh: <svg viewBox="0 0 40 40" {...s}><path d="M20 5c6 8 10 13 10 18a10 10 0 0 1-20 0c0-5 4-10 10-18Z" /><path d="M15 24a5 5 0 0 0 5 5" /></svg>,
  woody: <svg viewBox="0 0 40 40" {...s}><path d="M20 36V18M20 18l-7-7M20 24l6-6M13 11c-3-1-5-4-5-7 4 0 7 2 7 6M26 18c3-2 6-2 8 0-2 3-5 3-8 0" /></svg>,
  sweet: <svg viewBox="0 0 40 40" {...s}><path d="M10 16h20l-2 18H12Z" /><path d="M14 16c0-5 2-9 6-10 4 1 6 5 6 10" /><path d="M20 6v-2" /></svg>,
  floral: <svg viewBox="0 0 40 40" {...s}><circle cx="20" cy="17" r="3" /><path d="M20 14c-2-6 4-6 2 0M23 16c5-3 6 3 0 2M22 20c3 5-3 6-2 0M17 19c-5 3-6-3 0-2M18 15c-4-4 1-7 2-1" /><path d="M20 21v15M20 30c-3-3-7-3-9-1 3 3 6 3 9 1" /></svg>,
  him: <svg viewBox="0 0 40 40" {...s}><circle cx="20" cy="12" r="5" /><path d="M10 34c0-7 4-12 10-12s10 5 10 12" /></svg>,
  her: <svg viewBox="0 0 40 40" {...s}><circle cx="20" cy="12" r="5" /><path d="M20 22l-9 12h18Z" /></svg>,
  any: <svg viewBox="0 0 40 40" {...s}><circle cx="14" cy="13" r="4" /><circle cx="26" cy="13" r="4" /><path d="M6 32c0-6 3-10 8-10s8 4 8 10M18 32c0-6 3-10 8-10s8 4 8 10" /></svg>,
};

const QUESTIONS = [
  { key: 'when', short: 'When', text: 'When will you wear it most?', options: [['daily', 'Every day'], ['evening', 'Evenings out'], ['sport', 'Gym and sport'], ['occasion', 'Weddings and Eid']] },
  { key: 'kind', short: 'Smell', text: 'Which smell pulls you in?', options: [['fresh', 'Fresh and clean'], ['woody', 'Woody and deep'], ['sweet', 'Sweet and warm'], ['floral', 'Floral']] },
  { key: 'who', short: 'For', text: 'Who is it for?', options: [['him', 'Him'], ['her', 'Her'], ['any', 'Anyone']] },
];
const label = (key, value) => QUESTIONS.find((q) => q.key === key).options.find(([v]) => v === value)?.[1];

// Scores only the questions answered so far, so a match shows from the first answer.
function bestMatch(a) {
  let best = null;
  let top = 0;
  for (const p of PRODUCTS) {
    if (!p.tags.length) continue;
    let sc = 0;
    if (a.when && p.tags.includes(a.when)) sc += 2;
    if (a.kind && p.tags.includes(a.kind)) sc += 3;
    if (a.who) {
      if (a.who === 'any' || p.tags.includes(a.who) || p.tags.includes('any')) sc += 2;
      if (a.who === 'her' && p.tags.includes('her')) sc += 2;
      if (a.who === 'her' && !p.tags.includes('her') && !p.tags.includes('any')) sc -= 3;
    }
    if (sc > top) { top = sc; best = p; }
  }
  return best;
}

export default function Finder() {
  const ref = useRef(null);
  const { add } = useCart();
  const [a, setA] = useState({});
  const [step, setStep] = useState(0);
  useChapter('none', ref);

  const answered = QUESTIONS.filter((q) => a[q.key]).length;
  const done = answered === QUESTIONS.length;
  const match = useMemo(() => (answered ? bestMatch(a) : null), [a, answered]);
  const q = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];

  // The question slides in from the right each time the step changes.
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(ref.current.querySelectorAll('.finder__panel > *'), { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' });
  }, { scope: ref, dependencies: [step, done] });

  // A new match comes forward out of the glass: big and soft, then sharp.
  useGSAP(() => {
    if (!match || prefersReducedMotion()) return;
    gsap.fromTo(ref.current.querySelector('.finder__bottle'), { scale: 1.45, y: 50, opacity: 0, filter: 'blur(14px)' }, { scale: 1, y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out' });
    gsap.fromTo(ref.current.querySelectorAll('.finder__info > *'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, delay: 0.15, ease: 'power3.out' });
  }, { scope: ref, dependencies: [match?.id] });

  const pick = (key, value) => {
    setA((cur) => ({ ...cur, [key]: value }));
    setStep((st) => Math.min(st + 1, QUESTIONS.length));
  };
  const restart = () => { setA({}); setStep(0); };

  return (
    <section className="finder" id="finder" ref={ref} aria-labelledby="finder-title">
      <div className="finder__left">
        <p className="eyebrow-gold">Scent finder</p>
        <h2 id="finder-title" className="display-l" data-reveal>Find your scent</h2>
        <p className="muted finder__lead">Three quick questions. Your bottle changes with every answer.</p>

        <ol className="finder__steps" aria-label="Progress">
          {QUESTIONS.map((qq, i) => {
            const state = a[qq.key] ? 'done' : i === step ? 'now' : 'next';
            return (
              <li key={qq.key} className={`finder__step is-${state}`}>
                <button type="button" disabled={!a[qq.key] && i !== step} onClick={() => setStep(i)} aria-current={i === step ? 'step' : undefined}>
                  <span className="finder__step-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="finder__step-t">{a[qq.key] ? label(qq.key, a[qq.key]) : qq.short}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="finder__panel" key={done ? 'done' : step}>
          {done && step >= QUESTIONS.length ? (
            <>
              <p className="finder__q">That is your bottle.</p>
              <p className="muted">Change any answer above, or start again.</p>
              <button type="button" className="btn btn--line" onClick={restart}>Start again</button>
            </>
          ) : (
            <>
              <p className="finder__q" id={`fq-${q.key}`}>{q.text}</p>
              <div className={`finder__tiles finder__tiles--${q.options.length}`} role="group" aria-labelledby={`fq-${q.key}`}>
                {q.options.map(([value, text]) => (
                  <button key={value} type="button" className="tile" aria-pressed={a[q.key] === value} onClick={() => pick(q.key, value)}>
                    <span className="tile__icon" aria-hidden="true">{ICONS[value]}</span>
                    <span className="tile__label">{text}</span>
                  </button>
                ))}
              </div>
              {step > 0 && (
                <button type="button" className="text-button finder__back" onClick={() => setStep(step - 1)}><Back size={16} /> Back</button>
              )}
            </>
          )}
        </div>
      </div>

      <section className="finder__result" aria-live="polite" aria-label="Your match">
        <div className="finder__frame">
          <span className="finder__arch" aria-hidden="true" />
          {match ? (
            <span className="finder__bottle" key={match.id}><BottleImg product={match} height={340} /></span>
          ) : (
            <svg className="finder__ghost" viewBox="0 0 200 320" aria-hidden="true">
              <rect x="66" y="0" width="68" height="82" rx="4" />
              <rect x="14" y="88" width="172" height="228" rx="8" />
            </svg>
          )}
        </div>
        {match ? (
          <div className="finder__info" key={'i' + match.id}>
            <p className="finder__label">{done ? 'Your match' : 'Closest so far'}</p>
            <p className="finder__name">{match.name}</p>
            <p className="muted">{describe(match)} <span aria-hidden="true">·</span> {price(match.price)}</p>
            {match.line && <p className="finder__line">{match.line}</p>}
            <div className="finder__actions">
              <button type="button" className="btn btn--gold" onClick={() => add(match.id)}><Bag /> Add to cart</button>
              <Link to={`/product/${match.id}`} className="btn btn--line">Details</Link>
            </div>
          </div>
        ) : (
          <div className="finder__info">
            <p className="finder__label">Your bottle appears here</p>
            <p className="muted finder__wait">Pick an answer on the left to begin.</p>
          </div>
        )}
      </section>
    </section>
  );
}
