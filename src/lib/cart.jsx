import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { byId } from '../data/store.js';

const CartContext = createContext(null);
const KEY = 'mah-cart-v1';

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((it) => byId(it.id) && it.qty > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode: cart lives in memory */ }
  }, [items]);

  const add = useCallback((id, qty = 1) => {
    setItems((cur) => {
      const found = cur.find((it) => it.id === id);
      return found ? cur.map((it) => (it.id === id ? { ...it, qty: it.qty + qty } : it)) : [...cur, { id, qty }];
    });
    setFlash({ id, at: Date.now() });
  }, []);

  const setQty = useCallback((id, qty) => {
    setItems((cur) => (qty <= 0 ? cur.filter((it) => it.id !== id) : cur.map((it) => (it.id === id ? { ...it, qty } : it))));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({
    items,
    count: items.reduce((n, it) => n + it.qty, 0),
    qtyOf: (id) => items.find((it) => it.id === id)?.qty || 0,
    add, setQty, clear,
    open, setOpen, flash,
  }), [items, open, flash, add, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
