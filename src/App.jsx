import { HashRouter, Route, Routes } from 'react-router-dom';
import StorefrontFrame from './components/StorefrontFrame.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import ProductsList from './pages/admin/ProductsList.jsx';
import ProductEdit from './pages/admin/ProductEdit.jsx';
import Categories from './pages/admin/Categories.jsx';
import Settings from './pages/admin/Settings.jsx';
import Admins from './pages/admin/Admins.jsx';
import { Orders as Sales } from './pages/admin/Sales.jsx';
import { Home as Content } from './pages/admin/Content.jsx';
import Analytics from './pages/admin/Analytics.jsx';
import MediaLibrary from './pages/admin/MediaLibrary.jsx';
import SupportReports from './pages/admin/SupportReports.jsx';
import { Ads, Popups, Notifications } from './pages/admin/Content.jsx';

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
          <Route path="medias" element={<MediaLibrary />} />
          <Route path="signalements" element={<SupportReports />} />
          <Route path="publicites" element={<Ads />} />
          <Route path="popups" element={<Popups />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="categories" element={<Categories />} />
          <Route path="reglages" element={<Settings />} />
          <Route path="administrateurs" element={<Admins />} />
        </Route>
        <Route path="*" element={<StorefrontFrame />} />
      </Routes>
    </HashRouter>
  );
}
