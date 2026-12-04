import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../lib/format.js';
import Footer from '../components/Footer.jsx';
import Header from '../components/Header.jsx';
import { HERO, PRODUCTS } from '../data/store.js';
import Attars from '../home/Attars.jsx';
import Collection from '../home/Collection.jsx';
import Faq from '../home/Faq.jsx';
import Finder from '../home/Finder.jsx';
import ForHer from '../home/ForHer.jsx';
import Hero from '../home/Hero.jsx';
import Intro from '../home/Intro.jsx';
import Notes from '../home/Notes.jsx';
import Offers from '../home/Offers.jsx';
import Reviews from '../home/Reviews.jsx';
import Story from '../home/Story.jsx';
import { StageContext } from '../home/useChapter.js';
import { detectQuality } from '../three/quality.js';

export default function Home() {
  const holder = useRef(null);
  const [stage, setStage] = useState(null);
  // Which hero perfume is chosen; the notes section below follows it.
  const [pick, setPickState] = useState(0);
  const setPick = (i, dir = 1) => {
    const n = HERO.length;
    const next = (i + n) % n;
    stage?.setPick(next, dir);
    setPickState(next);
  };
  const [ready, setReady] = useState(false);

  // The 3D stage loads after the page, so text and buttons are usable at once.
  useEffect(() => {
    const quality = detectQuality();
    if (!quality) { setReady(true); return undefined; }
    let s = null;
    let cancelled = false;
    import('../three/stage.js').then(({ createStage }) => {
      if (cancelled || !holder.current) return;
      try {
        s = createStage(holder.current, {
          products: PRODUCTS,
          heroIds: HERO.map((h) => h.id),
          quality,
        });
        setStage(s);
        if (import.meta.env.DEV) window.__stage = s;
      } catch (err) {
        console.warn('3D stage unavailable, using drawings instead.', err);
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
      s?.dispose();
    };
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    // Pins are created as sections mount, not in page order: sort, then measure again.
    const t = setTimeout(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); }, 250);
    return () => clearTimeout(t);
  }, [ready, stage]);

  // Display headings rise out of a mask the first time they scroll into view.
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.fromTo(el, { yPercent: 40, opacity: 0, clipPath: 'inset(0 0 100% 0)' }, {
          yPercent: 0, opacity: 1, clipPath: 'inset(-20% -5% -30% -5%)', duration: 1.1, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    });
    return () => ctx.revert();
  }, [ready]);

  useEffect(() => {
    document.title = 'Musk Al Hidayah | Majestic and the collection, cash on delivery across Pakistan';
  }, []);

  return (
    <StageContext.Provider value={stage}>
      <div className={`home${stage ? ' has-stage' : ''}`}>
        <div className="page-tint" aria-hidden="true" />
        <div className="stage" ref={holder} />
        <Intro ready={ready} />
        <Header overlay />
        <main id="main">
          <Hero pick={pick} setPick={setPick} />
          <Notes pick={pick} setPick={setPick} />
          <Story />
          <Collection />
          <ForHer />
          <Finder />
          <Attars />
          <Offers />
          <Reviews />
          <Faq />
        </main>
        <Footer />
      </div>
    </StageContext.Provider>
  );
}
