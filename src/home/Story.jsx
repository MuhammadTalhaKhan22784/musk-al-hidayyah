import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Quill } from '../components/Brand.jsx';
import { prefersReducedMotion } from '../lib/format.js';

// The house's own words from its Instagram bio: Long-lasting | Affordable | Luxury.
const VALUES = [
  ['Long-lasting', 'Made to stay with you through the day.'],
  ['Affordable', 'The feel of luxury without the designer price.'],
  ['Cash on delivery', 'Sent to every city in Pakistan. Pay when it arrives.'],
];

export default function Story() {
  const ref = useRef(null);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 70%' } });
    tl.fromTo('.story__arch', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.out' })
      .from('.story__mark', { y: 40, opacity: 0, duration: 1, ease: 'expo.out' }, 0.35)
      .from('.story__value', { y: 24, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'expo.out' }, 0.5);
    const sig = ref.current.querySelector('.story__sig path');
    const len = sig.getTotalLength();
    gsap.fromTo(sig, { strokeDasharray: len, strokeDashoffset: len }, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: sig, start: 'top 85%', end: 'top 55%', scrub: true },
    });
  }, { scope: ref });

  return (
    <section className="story" id="story" ref={ref} aria-labelledby="story-title">
      <div className="story__arch">
        {/* A real photo of the founder or the shop can replace the mark:
            <img src="/story.jpg" alt="..." className="story__photo" /> */}
        <div className="story__mark" aria-hidden="true">
          <Quill width={56} />
          <p lang="ur" dir="rtl">مسک ال ہدایہ</p>
          <span>MUSK AL-HIDAYAH</span>
        </div>
      </div>
      <div className="story__text">
        <h2 id="story-title" className="display-l" data-reveal>Hidayah means guidance.</h2>
        <p className="lead">Long-lasting perfumes and attars from Karachi, with the feel of luxury and without the designer price.</p>
        <ul className="story__values">
          {VALUES.map(([title, line]) => (
            <li className="story__value" key={title}>
              <p className="story__value-title">{title}</p>
              <p className="muted">{line}</p>
            </li>
          ))}
        </ul>
        <svg className="story__sig" viewBox="0 0 260 60" aria-hidden="true">
          <path d="M6 40C30 8 52 52 74 30 90 14 104 44 124 34 150 20 162 44 190 28 214 14 236 30 254 18" />
        </svg>
      </div>
    </section>
  );
}
