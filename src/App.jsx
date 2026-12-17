import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';

const AdminLayout = lazy(() => import('./layouts/AdminLayout.jsx'));
const ProductsList = lazy(() => import('./pages/admin/ProductsList.jsx'));
const ProductEdit = lazy(() => import('./pages/admin/ProductEdit.jsx'));
const Categories = lazy(() => import('./pages/admin/Categories.jsx'));
const Settings = lazy(() => import('./pages/admin/Settings.jsx'));
const Admins = lazy(() => import('./pages/admin/Admins.jsx'));
const Sales = lazy(() => import('./pages/admin/Sales.jsx').then(m => ({ default: m.Orders })));
const Content = lazy(() => import('./pages/admin/Content.jsx').then(m => ({ default: m.Home })));
const Analytics = lazy(() => import('./pages/admin/Analytics.jsx'));
const MediaLibrary = lazy(() => import('./pages/admin/MediaLibrary.jsx'));
const Ads = lazy(() => import('./pages/admin/Content.jsx').then(m => ({ default: m.Ads })));
const Popups = lazy(() => import('./pages/admin/Content.jsx').then(m => ({ default: m.Popups })));
const Notifications = lazy(() => import('./pages/admin/Content.jsx').then(m => ({ default: m.Notifications })));

function AdminLoading() {
  return <main role="status" aria-live="polite" style={{ minHeight: '55vh', display: 'grid', placeItems: 'center', color: '#777' }}>Chargement de l’administration…</main>;
}

function DisconnectedStorefront() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f7f7f5', color: '#101216', fontFamily: 'system-ui, sans-serif' }}>
      <section style={{ width: 'min(100%, 520px)', padding: 32, border: '1px solid #e3e5e5', borderRadius: 24, background: '#fff', textAlign: 'center' }}>
        <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 800, letterSpacing: '.16em', color: '#777c83' }}>SWEETY BUSINESS</p>
        <h1 style={{ margin: '0 0 12px', fontSize: 28, letterSpacing: '-.04em' }}>Nouvelle vitrine en préparation</h1>
        <p style={{ margin: 0, color: '#777c83', lineHeight: 1.6 }}>L’ancienne vitrine a été isolée et déconnectée. Le nouvel frontend sera raccordé ici après vérification.</p>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<AdminLoading />}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<ProductsList />} />
            <Route path="dashboard" element={<Analytics />} />
            <Route path="produits/nouveau" element={<ProductEdit />} />
            <Route path="produits/:id" element={<ProductEdit />} />
            <Route path="ventes" element={<Sales />} />
            <Route path="contenu" element={<Content />} />
            <Route path="medias" element={<MediaLibrary />} />
            <Route path="publicites" element={<Ads />} />
            <Route path="popups" element={<Popups />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="categories" element={<Categories />} />
            <Route path="reglages" element={<Settings />} />
            <Route path="administrateurs" element={<Admins />} />
          </Route>
          <Route path="*" element={<DisconnectedStorefront />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
