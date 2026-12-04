import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BottleImg from '../components/BottleImg.jsx';
import Footer from '../components/Footer.jsx';
import Header from '../components/Header.jsx';
import { Bag, Cash, Chat, NoteIcon, Rotate, Truck } from '../components/icons.jsx';
import ProductCard, { CATEGORY } from '../components/ProductCard.jsx';
import Qty from '../components/Qty.jsx';
import { byId, PRODUCTS, STORE } from '../data/store.js';
import { useCart } from '../lib/cart.jsx';
import { describe, price } from '../lib/format.js';
import { askLink, quickOrderLink } from '../lib/whatsapp.js';
import { detectQuality } from '../three/quality.js';
import NotFound from './NotFound.jsx';

const NOTE_LINES = {
  Oakmoss: 'Damp forest floor, deep and green.',
  'English lavender': 'Clean and herbal, a little powdery.',
  Blackcurrant: 'Dark fruit with a tart edge.',
  Jasmine: 'White flowers, warm at night.',
};
const CRUMB = { attar: 'Attars', luxe: 'Luxe 30 ml', her: 'For her', perfume: 'Perfumes' };

export default function Product() {
  const { id } = useParams();
  const p = byId(id);
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [view, setView] = useState('front');
  const [has3d, setHas3d] = useState(false);
  const [added, setAdded] = useState(false);
  const holder = useRef(null);
  const viewer = useRef(null);

  useEffect(() => {
    setQty(1);
    setView('front');
    if (p) document.title = `${p.name} | Musk Al Hidayah`;
  }, [p]);

  useEffect(() => {
    if (!p) return undefined;
    const quality = detectQuality();
    if (!quality) return undefined;
    let v = null;
    let cancelled = false;
    import('../three/viewer.js').then(({ createViewer }) => {
      if (cancelled || !holder.current) return;
      try {
        v = createViewer(holder.current, p, quality);
        viewer.current = v;
        setHas3d(true);
      } catch {
        setHas3d(false);
      }
    });
    return () => {
      cancelled = true;
      v?.dispose();
      viewer.current = null;
      setHas3d(false);
    };
  }, [p]);

  useEffect(() => { viewer.current?.view(view); }, [view]);

  useEffect(() => {
    if (!added) return undefined;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  if (!p) return <NotFound />;
  const others = PRODUCTS.filter((x) => x.id !== p.id && (x.category === p.category || x.featured)).slice(0, 4);
  const addNow = () => { add(p.id, qty); setAdded(true); };

  return (
    <div className="store">
      <Header />
      <main id="main" className="product">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/shop">Shop</Link><span aria-hidden="true">/</span>
          <Link to={`/shop?c=${p.category}`}>{CRUMB[p.category]}</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{p.name}</span>
        </nav>

        <div className="product__top">
          <div className="product__media">
            <div className="product__frame">
              <span className="product__arch" aria-hidden="true" />
              <div className="product__viewer" ref={holder}>
                {!has3d && <BottleImg product={p} height={560} className="product__svg" eager />}
              </div>
              <span className="product__cat">{CATEGORY[p.category]}</span>
              {has3d && <p className="product__hint"><Rotate /> Drag to turn</p>}
              {has3d && (
                <div className="product__views" role="group" aria-label="Bottle views">
                  {[['front', 'Front'], ['side', 'Side'], ['cap', p.shape === 'attar' ? 'Dome' : 'Cap']].map(([k, label]) => (
                    <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)}>{label}</button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="product__info">
            <p className="eyebrow-gold">{CATEGORY[p.category]}</p>
            <h1 className="product__name">{p.name}</h1>
            <p className="product__desc">{describe(p)}</p>
            {p.line && <p className="product__line">{p.line}</p>}
            {p.notes && (
              <ul className="product__chips" aria-label="Notes">
                {p.notes.map((n) => <li key={n}><NoteIcon note={n} size={20} /> {n}</li>)}
              </ul>
            )}

            <div className="product__buy slip">
              <div className="product__price-row">
                <p className="product__price">{price(p.price)}</p>
                <span className="product__badge">Cash on delivery</span>
              </div>
              <div className="product__buy-row">
                <Qty value={qty} name={p.name} onChange={(v) => setQty(Math.max(1, v))} />
                <button type="button" className={`btn btn--gold btn--l product__add${added ? ' is-added' : ''}`} onClick={addNow}>
                  <Bag /> {added ? 'Added to cart' : 'Add to cart'}
                </button>
              </div>
              <a className="btn btn--line btn--block" href={quickOrderLink(p, qty)} target="_blank" rel="noreferrer"><Chat /> Order just this on WhatsApp</a>
            </div>

            <ul className="product__trust">
              <li><Cash /><span><strong>Pay when it arrives</strong>Cash to the rider at your door</span></li>
              <li><Truck /><span><strong>Across Pakistan</strong>{STORE.deliveryTime ? `Usually ${STORE.deliveryTime}` : 'Delivered to your city'}</span></li>
              <li><Chat /><span><strong>Questions?</strong><a href={askLink(p)} target="_blank" rel="noreferrer">Ask about {p.name}</a></span></li>
            </ul>

            <div className="product__acc">
              <details open>
                <summary>How to wear it</summary>
                {p.shape === 'attar' ? (
                  <div>
                    <p>Lift the rod and touch it to your wrists and behind your ears.</p>
                    <p>A little goes a long way. Let it settle on its own.</p>
                    <p className="muted">Oils can mark light fabric, so put it on skin rather than clothes.</p>
                  </div>
                ) : (
                  <div>
                    <p>Spray on the neck and inner wrists, about a hand's length away.</p>
                    <p>Let it dry on its own. Rubbing your wrists together flattens the first notes.</p>
                    <p className="muted">On clothes it lingers longer. Try a hidden spot first on light fabric.</p>
                  </div>
                )}
              </details>
              <details>
                <summary>Delivery and payment</summary>
                <div>
                  <p>Send your order on WhatsApp. We confirm it there with the total and the delivery day.</p>
                  <p>Pay the rider in cash when the parcel reaches you.</p>
                </div>
              </details>
            </div>
          </div>
        </div>

        {p.notes && (
          <section className="product__band" aria-labelledby="pn-notes">
            <div className="product__band-head">
              <p className="eyebrow-gold">Inside {p.name}</p>
              <h2 id="pn-notes" className="display-m">The notes</h2>
            </div>
            <ul className="product__notes">
              {p.notes.map((n, i) => (
                <li key={n}>
                  <span className="product__note-no">{String(i + 1).padStart(2, '0')}</span>
                  <NoteIcon note={n} size={48} />
                  <p className="product__note-name">{n}</p>
                  <p className="muted">{NOTE_LINES[n]}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {others.length > 0 && (
          <section className="product__band" aria-labelledby="pn-more">
            <div className="product__band-head product__band-head--row">
              <div>
                <p className="eyebrow-gold">You may also like</p>
                <h2 id="pn-more" className="display-m">Also on the shelf</h2>
              </div>
              <Link to="/shop" className="text-link">See all bottles</Link>
            </div>
            <ul className="shop-grid">
              {others.map((o, i) => <ProductCard key={o.id} product={o} style={{ '--i': i }} />)}
            </ul>
          </section>
        )}
      </main>
      <div className="buy-bar">
        <div className="buy-bar__info">
          <p className="buy-bar__name">{p.name}</p>
          <p className="buy-bar__price">{price(p.price)}</p>
        </div>
        <Qty value={qty} name={p.name} size="s" onChange={(v) => setQty(Math.max(1, v))} />
        <button type="button" className="btn btn--gold" onClick={addNow} aria-label={`Add ${p.name} to cart`}><Bag /></button>
      </div>
      <Footer />
    </div>
  );
}
