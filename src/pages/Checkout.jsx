import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottleImg from '../components/BottleImg.jsx';
import { Logo } from '../components/Brand.jsx';
import { Back, Cash, Chat, Truck } from '../components/icons.jsx';
import Qty from '../components/Qty.jsx';
import Steps from '../components/Steps.jsx';
import { byId, STORE } from '../data/store.js';
import { useCart } from '../lib/cart.jsx';
import { describe, price } from '../lib/format.js';
import { orderMessage, totals, whatsappLink } from '../lib/whatsapp.js';

const SAVED = 'mah-customer-v1';

function loadCustomer() {
  try { return JSON.parse(localStorage.getItem(SAVED) || 'null'); } catch { return null; }
}

export default function Checkout() {
  const { items, setQty } = useCart();
  const navigate = useNavigate();
  const [c, setC] = useState(() => loadCustomer() || { name: '', phone: '', city: 'Karachi', area: '', address: '', note: '' });
  const [tried, setTried] = useState(false);
  const t = totals(items);

  useEffect(() => { document.title = 'Checkout | Musk Al Hidayah'; }, []);

  const digits = c.phone.replace(/\D/g, '');
  const phoneOk = /^03\d{9}$/.test(digits) || /^923\d{9}$/.test(digits);
  const errors = {
    name: !c.name.trim() && 'Enter your name.',
    phone: !phoneOk && 'Enter an 11-digit number starting with 03.',
    address: !c.address.trim() && 'Enter the address the rider should come to.',
  };
  const valid = !Object.values(errors).some(Boolean) && items.length > 0;
  const set = (k) => (e) => setC((cur) => ({ ...cur, [k]: e.target.value }));
  const message = orderMessage(items, c);
  const count = items.reduce((n, it) => n + it.qty, 0);

  const submit = (e) => {
    e.preventDefault();
    setTried(true);
    if (!valid) {
      const first = ['name', 'phone', 'address'].find((k) => errors[k]);
      if (first) document.getElementById(`co-${first}`)?.focus();
      return;
    }
    try { localStorage.setItem(SAVED, JSON.stringify(c)); } catch { /* fine without it */ }
    const link = whatsappLink(message);
    sessionStorage.setItem('mah-last-order', JSON.stringify({ link, message }));
    window.open(link, '_blank', 'noopener');
    navigate('/order-sent');
  };

  const err = (k) => tried && errors[k];
  const field = (k, label, props = {}, wide = false) => (
    <div className={`field${wide ? ' field--wide' : ''}${err(k) ? ' has-error' : ''}`}>
      <label htmlFor={`co-${k}`}>{label}</label>
      <input id={`co-${k}`} value={c[k]} onChange={set(k)} aria-invalid={!!err(k)} aria-describedby={err(k) ? `co-${k}-e` : undefined} {...props} />
      {err(k) && <p id={`co-${k}-e`} className="field__error">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="store">
      <header className="site-header site-header--slim checkout-header">
        <Logo />
        <Steps at={1} />
        <Link to="/shop" className="text-link"><Back size={18} /> Keep shopping</Link>
      </header>
      <main id="main" className="checkout">
        <form id="co-form" className="checkout__form" onSubmit={submit} noValidate>
          <div className="checkout__intro">
            <p className="eyebrow-gold">Almost there</p>
            <h1 className="checkout__title">Checkout</h1>
            <p className="muted">No account and no card. Your order goes to us as a WhatsApp message.</p>
          </div>

          <fieldset className="checkout__panel">
            <legend><span>01</span> Your details</legend>
            <div className="checkout__fields">
              {field('name', 'Full name', { autoComplete: 'name', placeholder: 'Ayesha Khan' })}
              {field('phone', 'WhatsApp number', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '0300 1234567' })}
            </div>
          </fieldset>

          <fieldset className="checkout__panel">
            <legend><span>02</span> Delivery address</legend>
            <div className="checkout__fields">
              <div className="field">
                <label htmlFor="co-city">City</label>
                <select id="co-city" value={c.city} onChange={set('city')}>
                  {STORE.cities.map((x) => <option key={x}>{x}</option>)}
                </select>
              </div>
              {field('area', 'Area', { placeholder: 'Gulshan-e-Iqbal' })}
              {field('address', 'Full address', { autoComplete: 'street-address', placeholder: 'House, street, block' }, true)}
              {field('note', 'Note for us (optional)', { placeholder: 'Gift wrap, best time to call' }, true)}
            </div>
          </fieldset>

          <fieldset className="checkout__panel">
            <legend><span>03</span> Payment</legend>
            <label className="pay-option">
              <input type="radio" name="pay" defaultChecked />
              <span className="pay-option__icon"><Cash /></span>
              <span><strong>Cash on delivery</strong><span className="muted">Pay the rider in cash when the parcel arrives.</span></span>
            </label>
          </fieldset>

          <div className="checkout__send checkout__send--mobile">
            <button type="submit" className="btn btn--gold btn--block btn--l" disabled={!items.length}><Chat /> Send order on WhatsApp</button>
            <p className="muted small">WhatsApp opens with your order written out. Press send there to place it.</p>
          </div>
        </form>

        <aside className="checkout__summary slip" aria-label="Order summary">
          <div className="checkout__summary-head">
            <h2>Your order</h2>
            <span>{count === 1 ? '1 item' : `${count} items`}</span>
          </div>
          {items.length === 0 ? (
            <p className="muted">Your cart is empty. <Link to="/shop" className="text-link">Go to the shop</Link></p>
          ) : (
            <ul className="summary-list">
              {items.map(({ id, qty }) => {
                const p = byId(id);
                return (
                  <li key={id}>
                    <span className="summary-list__tile"><BottleImg product={p} height={64} /></span>
                    <div className="summary-list__body">
                      <p className="summary-list__name">{p.name}</p>
                      <p className="muted small">{describe(p)}</p>
                      <Qty value={qty} name={p.name} size="s" min={0} onChange={(v) => setQty(id, v)} />
                    </div>
                    <p className="summary-list__price">{p.price == null ? 'PKR —' : price(p.price * qty)}</p>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="checkout__sums">
            <div className="sum sum--muted"><span>Subtotal</span><span>{price(t.subtotal)}</span></div>
            <div className="sum sum--muted"><span>Delivery</span><span>{STORE.deliveryFee == null ? 'Confirmed on WhatsApp' : price(STORE.deliveryFee)}</span></div>
            <div className="sum sum--total"><span>Total</span><span>{t.total == null ? 'Confirmed on WhatsApp' : price(t.total)}</span></div>
          </div>
          <button type="submit" form="co-form" className="btn btn--gold btn--block btn--l checkout__send--desk" disabled={!items.length}><Chat /> Send order on WhatsApp</button>
          <ul className="checkout__trust">
            <li><Cash /> Pay cash when it arrives</li>
            <li><Truck /> Delivered across Pakistan</li>
          </ul>
          <details className="checkout__preview">
            <summary>See the message WhatsApp will open with</summary>
            <pre className="message-preview">{message}</pre>
          </details>
        </aside>
      </main>
    </div>
  );
}
