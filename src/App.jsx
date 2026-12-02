import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ShopProvider } from './contexts/ShopContext.jsx';
import { CartProvider } from './contexts/CartContext.jsx';
import { FavProvider } from './contexts/FavContext.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ShopLayout from './layouts/ShopLayout.jsx';
import Home from './pages/Home.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Product from './pages/Product.jsx';
import Finder from './pages/Finder.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Confirmation from './pages/Confirmation.jsx';
import Account from './pages/Account.jsx';
import Notifications from './pages/Notifications.jsx';
import Favorites from './pages/Favorites.jsx';
import ProductsList from './pages/admin/ProductsList.jsx';
import ProductEdit from './pages/admin/ProductEdit.jsx';
import Categories from './pages/admin/Categories.jsx';
import Settings from './pages/admin/Settings.jsx';
import Admins from './pages/admin/Admins.jsx';
import { Orders as Sales } from './pages/admin/Sales.jsx';
import { Home as Content } from './pages/admin/Content.jsx';
import Analytics from './pages/admin/Analytics.jsx';
import { configured, sb } from './lib/supabase.js';
import { trackPageView, trackStoreEvent } from './lib/analytics.js';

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
      } catch {}
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);
  return null;
}

function ScrollManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    trackPageView(pathname);
  }, [pathname]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') trackStoreEvent('heartbeat', window.location.hash.split('?')[0] || '/', 0, 30);
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);
  return null;
}

function StoreRoutes() {
  return <Routes>
    <Route element={<ShopLayout />}>
      <Route index element={<Home />} />
      <Route path="catalogue" element={<Catalogue />} />
      <Route path="finder" element={<Finder />} />
      <Route path="categories/:slug" element={<Catalogue />} />
      <Route path="produits/:slug" element={<Product />} />
      <Route path="panier" element={<Cart />} />
      <Route path="commande" element={<Checkout />} />
      <Route path="confirmation" element={<Confirmation />} />
      <Route path="compte" element={<Account />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="favoris" element={<Favorites />} />
      <Route path="*" element={<Home />} />
    </Route>
  </Routes>;
}

export default function App() {
  if (!configured) return <div className="empty">Configuration Supabase manquante.</div>;
  return (
    <HashRouter>
      <ShopProvider>
        <CartProvider>
          <FavProvider>
            <ScrollManager />
            <SessionBridge />
            <Routes>
              <Route path="/*" element={<StoreRoutes />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<ProductsList />} />
                <Route path="dashboard" element={<Analytics />} />
                <Route path="produits/nouveau" element={<ProductEdit />} />
                <Route path="produits/:id" element={<ProductEdit />} />
                <Route path="ventes" element={<Sales />} />
                <Route path="contenu" element={<Content />} />
                <Route path="categories" element={<Categories />} />
                <Route path="reglages" element={<Settings />} />
                <Route path="administrateurs" element={<Admins />} />
              </Route>
            </Routes>
          </FavProvider>
        </CartProvider>
      </ShopProvider>
    </HashRouter>
  );
}
