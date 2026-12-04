import { useEffect, useState } from 'react';
import { byId } from '../data/store.js';
import { useCart } from '../lib/cart.jsx';

export default function Toast() {
  const { flash, setOpen, open } = useCart();
  const [shown, setShown] = useState(null);

  useEffect(() => {
    if (!flash) return undefined;
    setShown(flash);
    const t = setTimeout(() => setShown(null), 2800);
    return () => clearTimeout(t);
  }, [flash]);

  if (!shown || open) return null;
  return (
    <div className="toast" role="status">
      <span>{byId(shown.id)?.name} is in your cart.</span>
      <button type="button" className="text-button text-button--gold" onClick={() => setOpen(true)}>View cart</button>
    </div>
  );
}
