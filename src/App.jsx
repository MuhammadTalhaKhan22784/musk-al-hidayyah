import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import CartDrawer from './components/CartDrawer.jsx';
import Toast from './components/Toast.jsx';
import { scrollToId, scrollToTop, startSmoothScroll } from './lib/smooth.js';
import Home from './pages/Home.jsx';

const Shop = lazy(() => import('./pages/Shop.jsx'));
const Product = lazy(() => import('./pages/Product.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const OrderSent = lazy(() => import('./pages/OrderSent.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const t = setTimeout(() => scrollToId(id), 120);
      return () => clearTimeout(t);
    }
    scrollToTop();
    return undefined;
  }, [pathname, hash]);
  return null;
}

export default function App() {
  useEffect(() => { startSmoothScroll(); }, []);
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollManager />
      <Suspense fallback={<div className="page-loading" aria-hidden="true" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-sent" element={<OrderSent />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <CartDrawer />
      <Toast />
    </>
  );
}
