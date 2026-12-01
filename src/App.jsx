import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ShopProvider } from './contexts/ShopContext.jsx';
import { CartProvider } from './contexts/CartContext.jsx';
import { FavProvider } from './contexts/FavContext.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import SweetyBusiness from './pages/SweetyBusiness.jsx';
import Account from './pages/Account.jsx';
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
    <Route path="/" element={<SweetyBusiness initialTab="home"/>}/>
    <Route path="catalogue" element={<SweetyBusiness initialTab="cat"/>}/>
    <Route path="finder" element={<SweetyBusiness initialTab="photos"/>}/>
    <Route path="categories/:slug" element={<SweetyBusiness initialTab="cat"/>}/>
    <Route path="produits/:slug" element={<SweetyBusiness initialTab="cat"/>}/>
    <Route path="panier" element={<SweetyBusiness initialTab="cat"/>}/>
    <Route path="commande" element={<SweetyBusiness initialTab="cat"/>}/>
    <Route path="confirmation" element={<SweetyBusiness initialTab="orders"/>}/>
    <Route path="compte" element={<Account/>}/>
    <Route path="notifications" element={<SweetyBusiness initialTab="home"/>}/>
    <Route path="favoris" element={<SweetyBusiness initialTab="fav"/>}/>
    <Route path="*" element={<SweetyBusiness initialTab="home"/>}/>
  </Routes>;
}
export default function App() {
  if (!configured) return <div className="empty">Configuration Supabase manquante.</div>;
  return <HashRouter><ShopProvider><CartProvider><FavProvider><ScrollManager/><SessionBridge/><Routes><Route path="/*" element={<StoreRoutes/>}/><Route path="/admin" element={<AdminLayout/>}><Route index element={<ProductsList/>}/><Route path="produits/nouveau" element={<ProductEdit/>}/><Route path="produits/:id" element={<ProductEdit/>}/><Route path="ventes" element={<Sales/>}/><Route path="contenu" element={<Content/>}/><Route path="categories" element={<Categories/>}/><Route path="reglages" element={<Settings/>}/><Route path="administrateurs" element={<Admins/>}/></Route></Routes></FavProvider></CartProvider></ShopProvider></HashRouter>;
}
