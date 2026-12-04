import { Link } from 'react-router-dom';
import { useCart } from '../lib/cart.jsx';
import { describe, price } from '../lib/format.js';
import BottleImg from './BottleImg.jsx';
import { Plus } from './icons.jsx';

export const CATEGORY = { perfume: 'Eau de Parfum', luxe: 'Luxe line', her: 'For her', attar: 'Attar' };

// One product, framed like a niche: the bottle stands in a gold arch, with
// its number, name, one line and a round add button that counts what is in the cart.
export default function ProductCard({ product: p, index, eager = false, className = '', style }) {
  const { add, qtyOf } = useCart();
  const n = qtyOf(p.id);
  return (
    <li className={`pcard ${className}`.trim()} style={style}>
      <Link to={`/product/${p.id}`} className="pcard__stage" aria-label={`${p.name}, details`}>
        <span className="pcard__arch" aria-hidden="true" />
        {index != null && <span className="pcard__no" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>}
        <span className="pcard__cat">{CATEGORY[p.category]}</span>
        <span className="pcard__bottle"><BottleImg product={p} height={300} eager={eager} /></span>
        <span className="pcard__view" aria-hidden="true">View</span>
      </Link>
      <div className="pcard__body">
        <p className="pcard__name"><Link to={`/product/${p.id}`} tabIndex={-1}>{p.name}</Link></p>
        <p className="pcard__sub">{describe(p)}</p>
        <p className="pcard__line">{p.line || 'Ask us on WhatsApp how it smells.'}</p>
        <div className="pcard__foot">
          <span className="pcard__price">{price(p.price)}</span>
          <button type="button" className={`pcard__add${n ? ' is-in' : ''}`} onClick={() => add(p.id)} aria-label={n ? `Add another ${p.name}, ${n} in cart` : `Add ${p.name} to cart`}>
            {n ? <span>{n}</span> : null}<Plus />
          </button>
        </div>
      </div>
    </li>
  );
}
