import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/Brand.jsx';
import { Cash, Chat, Copy } from '../components/icons.jsx';
import Steps from '../components/Steps.jsx';
import { useCart } from '../lib/cart.jsx';

export default function OrderSent() {
  const { clear } = useCart();
  const [last] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('mah-last-order') || 'null'); } catch { return null; }
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = 'Order ready in WhatsApp | Musk Al Hidayah';
    if (last) clear();
  }, [last, clear]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(last.message);
      setCopied(true);
    } catch { setCopied(false); }
  };

  return (
    <div className="store">
      <header className="site-header site-header--slim checkout-header">
        <Logo />
        <Steps at={2} />
        <span />
      </header>
      <main id="main" className="sent">
        <div className="sent__seal-wrap" aria-hidden="true">
          <span className="sent__ring" />
          <span className="sent__ring sent__ring--2" />
          <svg className="sent__seal" width="132" height="132" viewBox="0 0 120 120">
            <defs><radialGradient id="seal" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stopColor="#F3D58E" /><stop offset="0.6" stopColor="#C9A45C" /><stop offset="1" stopColor="#7A5A22" /></radialGradient></defs>
            <path d="M60 4C72 8 78 2 88 10 96 18 108 18 110 30 114 42 120 48 116 60 114 72 118 80 110 90 102 98 100 110 88 112 76 116 70 120 60 116 48 118 42 114 32 110 20 106 14 100 10 88 4 78 2 70 4 60 2 48 6 40 12 30 18 20 26 14 36 10 46 6 50 2 60 4Z" fill="url(#seal)" />
            <circle cx="60" cy="60" r="38" fill="none" stroke="#5A3F14" strokeWidth="1.5" opacity="0.6" />
            <path d="M58 88C57 72 46 56 50 40 53 30 62 26 72 24 68 36 66 50 62 64 60 74 59 82 59 88Z" fill="#5A3F14" opacity="0.75" />
          </svg>
        </div>
        <p className="eyebrow-gold">One last step</p>
        <h1 className="sent__title">Your order is waiting in WhatsApp</h1>
        <p className="sent__lead">Press send there to place it. Nothing is ordered until you do.</p>

        {last && (
          <div className="sent__actions">
            <a className="btn btn--gold btn--l" href={last.link} target="_blank" rel="noreferrer"><Chat /> Open WhatsApp again</a>
            <button type="button" className="btn btn--line btn--l" onClick={copy}><Copy /> {copied ? 'Copied' : 'Copy the order text'}</button>
          </div>
        )}

        <ol className="sent__steps">
          <li><span>01</span><Chat /><p className="sent__step-title">Press send in WhatsApp</p><p className="muted">Your bottles, name and address are already written out.</p></li>
          <li><span>02</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg><p className="sent__step-title">We confirm on WhatsApp</p><p className="muted">With your total and the day it will reach you.</p></li>
          <li><span>03</span><Cash /><p className="sent__step-title">Pay cash when it arrives</p><p className="muted">Check the parcel, then pay the rider.</p></li>
        </ol>
        <Link to="/shop" className="text-link">Back to the shop</Link>
      </main>
    </div>
  );
}
