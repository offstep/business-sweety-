import { HashRouter, Route, Routes } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProductsList from './pages/admin/ProductsList.jsx';
import ProductEdit from './pages/admin/ProductEdit.jsx';
import Categories from './pages/admin/Categories.jsx';
import Settings from './pages/admin/Settings.jsx';
import Admins from './pages/admin/Admins.jsx';
import { Orders as Sales } from './pages/admin/Sales.jsx';
import { Home as Content } from './pages/admin/Content.jsx';
import Analytics from './pages/admin/Analytics.jsx';

function StoreRebuildNotice() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif', color: '#172033' }}>
      <section>
        <p style={{ letterSpacing: '.2em', fontSize: 12 }}>SWEETY STORE</p>
        <h1 style={{ fontSize: 'clamp(32px, 7vw, 56px)' }}>Nouvelle expérience en préparation.</h1>
        <p>Notre boutique revient bientôt.</p>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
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
        <Route path="*" element={<StoreRebuildNotice />} />
      </Routes>
    </HashRouter>
  );
}
