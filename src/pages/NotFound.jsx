import { Link } from 'react-router-dom';
import Footer from '../components/Footer.jsx';
import Header from '../components/Header.jsx';

export default function NotFound() {
  return (
    <div className="store">
      <Header />
      <main id="main" className="sent">
        <h1 className="display-xl">This page isn't on the shelf</h1>
        <p className="lead muted">The link may be old, or the bottle has been renamed.</p>
        <Link to="/shop" className="btn btn--gold btn--l">Go to the shop</Link>
      </main>
      <Footer />
    </div>
  );
}
