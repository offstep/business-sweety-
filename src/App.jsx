import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ShopProvider } from './contexts/ShopContext.jsx';
import { CartProvider } from './contexts/CartContext.jsx';
import { FavProvider } from './contexts/FavContext.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import SweetyStore from './pages/SweetyStore.jsx';
import Account from './pages/Account.jsx';
import ProductsList from './pages/admin/ProductsList.jsx';
import ProductEdit from './pages/admin/ProductEdit.jsx';
import Categories from './pages/admin/Categories.jsx';
import Settings from './pages/admin/Settings.jsx';
import Admins from './pages/admin/Admins.jsx';
import { Orders as Sales } from './pages/admin/Sales.jsx';
import { Home as Content } from './pages/admin/Content.jsx';
import Analytics from './pages/admin/Analytics.jsx';
import { configured, sb } from './lib/supabase.js';

function SessionBridge() {
  const navigate = useNavigate();
  useEffect(() => {
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (event !== 'SIGNED_IN') return;
      try { const target = sessionStorage.getItem('sw_after_login'); if (target) { sessionStorage.removeItem('sw_after_login'); navigate(target, { replace: true }); } } catch {}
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
function StoreRoutes() {
  return <Routes>
    <Route path="/" element={<SweetyStore/>}/>
    <Route path="catalogue" element={<SweetyStore/>}/>
    <Route path="finder" element={<SweetyStore/>}/>
    <Route path="categories/:slug" element={<SweetyStore/>}/>
    <Route path="produits/:slug" element={<SweetyStore/>}/>
    <Route path="panier" element={<SweetyStore/>}/>
    <Route path="commande" element={<SweetyStore/>}/>
    <Route path="confirmation" element={<SweetyStore/>}/>
    <Route path="compte" element={<Account/>}/>
    <Route path="notifications" element={<SweetyStore/>}/>
    <Route path="favoris" element={<SweetyStore/>}/>
    <Route path="*" element={<SweetyStore/>}/>
  </Routes>;
}
export default function App() {
  if (!configured) return <div className="empty">Configuration Supabase manquante.</div>;
  return <HashRouter><ShopProvider><CartProvider><FavProvider><ScrollManager/><SessionBridge/><Routes><Route path="/*" element={<StoreRoutes/>}/><Route path="/admin" element={<AdminLayout/>}><Route index element={<ProductsList/>}/><Route path="dashboard" element={<Analytics/>}/><Route path="produits/nouveau" element={<ProductEdit/>}/><Route path="produits/:id" element={<ProductEdit/>}/><Route path="ventes" element={<Sales/>}/><Route path="contenu" element={<Content/>}/><Route path="categories" element={<Categories/>}/><Route path="reglages" element={<Settings/>}/><Route path="administrateurs" element={<Admins/>}/></Route></Routes></FavProvider></CartProvider></ShopProvider></HashRouter>;
}
