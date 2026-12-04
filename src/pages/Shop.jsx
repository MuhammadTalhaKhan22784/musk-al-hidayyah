import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BottleImg from '../components/BottleImg.jsx';
import Footer from '../components/Footer.jsx';
import Header from '../components/Header.jsx';
import { Cash, Chat, Truck } from '../components/icons.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { byId, PRODUCTS, STORE } from '../data/store.js';
import { whatsappLink } from '../lib/whatsapp.js';

const TABS = [['all', 'All'], ['perfume', 'Perfumes'], ['luxe', 'Luxe 30 ml'], ['her', 'For her'], ['attar', 'Attars']];
const INTRO = {
  all: 'Every bottle in the house. Mix any of them in one order.',
  perfume: 'Eau de Parfum in 50 ml bottles, the heart of the house.',
  luxe: 'The Luxe line: 30 ml bottles, easy to carry.',
  her: 'Soft and floral perfumes, made for her.',
  attar: 'Concentrated perfume oil in a slim glass vial. Lift the rod, touch your wrist.',
};
const inTab = (p, k) => k === 'all' || p.category === k || (k === 'her' && p.tags.includes('her'));
const SHELF = ['white-musk', 'legend', 'majestic', 'sensation', 'haya'];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('c')) ? params.get('c') : 'all';
  const shown = PRODUCTS.filter((p) => inTab(p, tab));

  useEffect(() => { document.title = 'Shop | Musk Al Hidayah'; }, []);

  return (
    <div className="store">
      <Header />
      <main id="main" className="shop">
        <section className="shop-hero" aria-labelledby="shop-title">
          <div className="shop-hero__text">
            <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Shop</span></nav>
            <p className="eyebrow-gold">The house of Musk Al Hidayah</p>
            <h1 id="shop-title" className="shop-hero__title">The Shop</h1>
            <p className="shop-hero__lead">Perfumes, the Luxe line and attars from Karachi. Fill one cart, send it on WhatsApp and pay cash when it arrives.</p>
            <ul className="shop-hero__facts">
              <li><Cash /> Cash on delivery</li>
              <li><Truck /> Delivered across Pakistan</li>
              <li><Chat /> Order on WhatsApp</li>
            </ul>
          </div>
          <div className="shop-hero__shelf" aria-hidden="true">
            <p className="shop-hero__ar" lang="ur" dir="rtl">مسک ال ہدایہ</p>
            <div className="shop-hero__bottles">
              {SHELF.map(byId).filter(Boolean).map((p) => <BottleImg key={p.id} product={p} height={p.id === 'majestic' ? 250 : 190} eager />)}
            </div>
            <span className="shop-hero__line" />
          </div>
        </section>

        <div className="shop-bar">
          <div className="shop-tabs" role="tablist" aria-label="Filter the bottles">
            {TABS.map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setParams(k === 'all' ? {} : { c: k })}>
                {label}<span>{PRODUCTS.filter((p) => inTab(p, k)).length}</span>
              </button>
            ))}
          </div>
          <p className="shop-bar__count" aria-live="polite">{shown.length === 1 ? '1 bottle' : `${shown.length} bottles`}</p>
        </div>

        <p className="shop-intro" key={'i' + tab}>{INTRO[tab]}</p>
        <ul className="shop-grid" key={tab}>
          {shown.map((p, i) => <ProductCard key={p.id} product={p} index={i} style={{ '--i': i }} />)}
        </ul>

        <section className="shop-help slip" aria-labelledby="shop-help-title">
          <div>
            <p className="eyebrow-gold">Not sure which one?</p>
            <h2 id="shop-help-title" className="shop-help__title">Three questions, one bottle.</h2>
            <p className="muted">Try the scent finder, or tell us what you like and we will suggest one.</p>
          </div>
          <div className="shop-help__actions">
            <Link to="/#finder" className="btn btn--gold">Find your scent</Link>
            <a href={whatsappLink(`Hello ${STORE.name}, can you help me choose a perfume?`)} target="_blank" rel="noreferrer" className="btn btn--line"><Chat /> Ask on WhatsApp</a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
