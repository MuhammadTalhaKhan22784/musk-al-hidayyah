import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { byId, STORE } from '../data/store.js';
import { useCart } from '../lib/cart.jsx';
import { describe, price } from '../lib/format.js';
import { pauseScroll } from '../lib/smooth.js';
import { totals } from '../lib/whatsapp.js';
import BottleImg from './BottleImg.jsx';
import { Cash, Close } from './icons.jsx';
import Qty from './Qty.jsx';

const Trash = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
  </svg>
);

export default function CartDrawer() {
  const { items, count, open, setOpen, setQty } = useCart();
  const closeRef = useRef(null);
  const navigate = useNavigate();
  const t = totals(items);

  useEffect(() => {
    if (!open) return undefined;
    pauseScroll(true);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      pauseScroll(false);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="drawer-wrap">
      <button type="button" className="drawer-scrim" aria-label="Close cart" tabIndex={-1} onClick={() => setOpen(false)} />
      <section className="drawer" role="dialog" aria-modal="true" aria-label="Your cart">
        <div className="drawer__head">
          <div>
            <p className="eyebrow-gold">Your order</p>
            <h2>Cart</h2>
          </div>
          <span className="drawer__count">{count === 1 ? '1 item' : `${count} items`}</span>
          <button ref={closeRef} type="button" className="drawer__close" aria-label="Close cart" onClick={() => setOpen(false)}><Close /></button>
        </div>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <svg className="drawer__ghost" viewBox="0 0 120 200" aria-hidden="true">
              <path d="M2 200V70A58 58 0 0 1 118 70V200" />
              <rect x="44" y="64" width="32" height="34" rx="3" />
              <rect x="26" y="102" width="68" height="84" rx="6" />
            </svg>
            <p className="drawer__empty-title">Your cart is empty</p>
            <p className="muted">Find a bottle you like and it will wait for you here.</p>
            <Link to="/shop" className="btn btn--gold" onClick={() => setOpen(false)}>Go to the shop</Link>
          </div>
        ) : (
          <ul className="drawer__list">
            {items.map(({ id, qty }, i) => {
              const p = byId(id);
              return (
                <li key={id} className="line" style={{ '--i': i }}>
                  <Link to={`/product/${p.id}`} className="line__tile" onClick={() => setOpen(false)} aria-label={`${p.name}, details`}>
                    <BottleImg product={p} height={92} />
                  </Link>
                  <div className="line__body">
                    <div className="line__top">
                      <p className="line__name">{p.name}</p>
                      <p className="line__price">{p.price == null ? 'PKR —' : price(p.price * qty)}</p>
                    </div>
                    <p className="line__sub">{describe(p)}</p>
                    <div className="line__controls">
                      <Qty value={qty} name={p.name} min={0} size="s" onChange={(v) => setQty(id, v)} />
                      <button type="button" className="line__remove" onClick={() => setQty(id, 0)} aria-label={`Remove ${p.name}`}><Trash /></button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {items.length > 0 && (
          <div className="drawer__foot">
            <div className="drawer__sums">
              <div className="sum"><span>Subtotal</span><strong>{price(t.subtotal)}</strong></div>
              <div className="sum sum--muted"><span>Delivery</span><span>{STORE.deliveryFee == null ? 'Confirmed on WhatsApp' : price(STORE.deliveryFee)}</span></div>
            </div>
            <p className="drawer__note"><Cash /> You pay cash when the parcel arrives.</p>
            <button type="button" className="btn btn--gold btn--block btn--l" onClick={() => { setOpen(false); navigate('/checkout'); }}>Checkout</button>
            <button type="button" className="text-button text-button--gold drawer__keep" onClick={() => setOpen(false)}>Keep shopping</button>
          </div>
        )}
      </section>
    </div>
  );
}
