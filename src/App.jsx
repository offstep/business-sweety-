import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ShopProvider } from './contexts/ShopContext.jsx';
import { CartProvider } from './contexts/CartContext.jsx';
import { FavProvider } from './contexts/FavContext.jsx';
import ShopLayout from './layouts/ShopLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import Home from './pages/Home.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Confirmation from './pages/Confirmation.jsx';
import Account from './pages/Account.jsx';
import Notifications from './pages/Notifications.jsx';
import Favorites from './pages/Favorites.jsx';
import NotFound from './pages/NotFound.jsx';
import ProductsList from './pages/admin/ProductsList.jsx';
import ProductEdit from './pages/admin/ProductEdit.jsx';
import Categories from './pages/admin/Categories.jsx';
import Settings from './pages/admin/Settings.jsx';
import Admins from './pages/admin/Admins.jsx';
import { Orders as Sales } from './pages/admin/Sales.jsx';
import { Home as Content } from './pages/admin/Content.jsx';
import { configured, sb } from './lib/supabase.js';

function SessionBridge() {
  const navigate = useNavigate();
  useEffect(() => {
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (event !== 'SIGNED_IN') return;
      try {
        const target = sessionStorage.getItem('sw_after_login');
        if (target) {
          sessionStorage.removeItem('sw_after_login');
          navigate(target, { replace: true });
        }
      } catch { /* sessionStorage peut être indisponible */ }
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);
  return null;
}

function ScrollManager() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

function OfflineShowcase() {
  return (
    <div className="offline-app">
      <div className="offline-noise" />
      <header className="offline-nav"><span className="wordmark">SWEETY<span>®</span></span><span className="status">BOUTIQUE / APERÇU</span></header>
      <main className="offline-main">
        <div className="offline-copy">
          <span className="eyebrow">SNEAKERS · ACCESSOIRES · STYLE</span>
          <h1>LE STYLE<br /><em>EN MOUVEMENT.</em></h1>
          <p>La boutique SWEETY se prépare. Les services de la boutique seront disponibles dès que la configuration Supabase sera complète.</p>
          <a href="https://github.com/offstep/business-sweety-" className="offline-btn">Voir le projet ↗</a>
        </div>
        <div className="offline-art" aria-hidden="true"><div className="art-ring ring-a" /><div className="art-ring ring-b" /><div className="art-shoe">S</div><div className="art-label">SWEETY<br />STUDIO 01</div></div>
      </main>
      <footer className="offline-footer"><span>GRAPHITE / AQUA / WHITE</span><span>BIENTÔT DISPONIBLE</span></footer>
    </div>
  );
}

function StoreRoutes() {
  return (
    <Routes>
      <Route element={<ShopLayout />}>
        <Route index element={<Home />} />
        <Route path="catalogue" element={<Catalogue />} />
        <Route path="categories/:slug" element={<Catalogue />} />
        <Route path="produits/:slug" element={<Product />} />
        <Route path="panier" element={<Cart />} />
        <Route path="commande" element={<Checkout />} />
        <Route path="confirmation" element={<Confirmation />} />
        <Route path="compte" element={<Account />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="favoris" element={<Favorites />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<ProductsList />} />
        <Route path="produits/nouveau" element={<ProductEdit />} />
        <Route path="produits/:id" element={<ProductEdit />} />
        <Route path="ventes" element={<Sales />} />
        <Route path="contenu" element={<Content />} />
        <Route path="categories" element={<Categories />} />
        <Route path="reglages" element={<Settings />} />
        <Route path="administrateurs" element={<Admins />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  if (!configured) return <OfflineShowcase />;
  return <HashRouter><ShopProvider><CartProvider><FavProvider><ScrollManager /><SessionBridge /><StoreRoutes /></FavProvider></CartProvider></ShopProvider></HashRouter>;
}