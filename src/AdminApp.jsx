import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout.jsx';

const ProductsList = lazy(() => import('./pages/admin/ProductsList.jsx'));
const ProductEdit = lazy(() => import('./pages/admin/ProductEdit.jsx'));
const Categories = lazy(() => import('./pages/admin/Categories.jsx'));
const Settings = lazy(() => import('./pages/admin/Settings.jsx'));
const DeliveryZones = lazy(() => import('./pages/admin/DeliveryZones.jsx'));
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

export default function AdminApp() {
  return (
    <HashRouter>
      <Suspense fallback={<div className="admin"><p className="empty">Chargement…</p></div>}>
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
            <Route path="livraison" element={<DeliveryZones />} />
            <Route path="administrateurs" element={<Admins />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
}
