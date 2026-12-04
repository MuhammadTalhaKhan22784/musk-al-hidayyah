import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../lib/cart.jsx';
import { Logo } from './Brand.jsx';
import { Bag, Close, Menu } from './icons.jsx';

const LINKS = [
  ['/shop', 'Shop'],
  ['/product/majestic', 'Majestic'],
  ['/shop?c=her', 'For her'],
  ['/shop?c=attar', 'Attars'],
  ['/#offers', 'Offers'],
];

export default function Header({ overlay = false }) {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const loc = useLocation();
  useEffect(() => setMenu(false), [loc]);

  return (
    <header className={`site-header${overlay ? ' site-header--overlay' : ''}`}>
      <Logo />
      <nav className="site-nav" aria-label="Main">
        {LINKS.map(([to, label]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => (isActive && !to.includes('?') && !to.includes('#') ? 'is-current' : undefined)}>{label}</NavLink>
        ))}
      </nav>
      <div className="site-header__actions">
        <button type="button" className="cart-button" onClick={() => setOpen(true)} aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
          <Bag />
          <span className="cart-button__label">Cart</span>
          {count > 0 && <span className="cart-button__count">{count}</span>}
        </button>
        <button type="button" className="menu-button" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
          {menu ? <Close /> : <Menu />}
        </button>
      </div>
      {menu && (
        <nav className="mobile-menu" aria-label="Main">
          {LINKS.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
        </nav>
      )}
    </header>
  );
}
