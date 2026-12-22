import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import StorefrontFrame from './components/StorefrontFrame.jsx';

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
const Showcase = lazy(() => import('./pages/admin/Showcase.jsx'));
const ContentStudio = lazy(() => import('./pages/admin/ContentStudio.jsx'));
const SectionEdit = lazy(() => import('./pages/admin/Content.jsx').then(m => ({ default: m.SectionEdit })));
const Ads = lazy(() => import('./pages/admin/Content.jsx').then(m => ({ default: m.Ads })));
const Popups = lazy(() => import('./pages/admin/Content.jsx').then(m => ({ default: m.Popups })));
const Notifications = lazy(() => import('./pages/admin/Content.jsx').then(m => ({ default: m.Notifications })));

function AdminLoading() {
  return <main role="status" aria-live="polite" style={{ minHeight: '55vh', display: 'grid', placeItems: 'center', color: '#777' }}>Chargement de l’administration…</main>;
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
            <Route path="section/:id" element={<SectionEdit />} />
            <Route path="medias" element={<MediaLibrary />} />
            <Route path="vitrine" element={<Showcase />} />
            <Route path="studio" element={<ContentStudio />} />
            <Route path="publicites" element={<Ads />} />
            <Route path="popups" element={<Popups />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="categories" element={<Categories />} />
            <Route path="reglages" element={<Settings />} />
            <Route path="administrateurs" element={<Admins />} />
          </Route>
          <Route path="*" element={<StorefrontFrame />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
