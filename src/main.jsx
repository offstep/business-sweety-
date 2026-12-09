import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/style.css';

// Canonicaliser l'ancien lien GitHub Pages vers le domaine officiel.
// Le hash est conservé pour ne pas perdre une éventuelle route d'administration.
const isLegacyGithubPages =
  window.location.hostname === 'offstep.github.io' &&
  (window.location.pathname === '/business-sweety-' ||
    window.location.pathname.startsWith('/business-sweety-/'));

if (isLegacyGithubPages) {
  const canonicalUrl = new URL(window.location.href);
  canonicalUrl.protocol = 'https:';
  canonicalUrl.host = 'sweetybusiness.com';
  canonicalUrl.pathname = '/';
  window.location.replace(canonicalUrl.toString());
} else {
  createRoot(document.getElementById('root')).render(
    <React.StrictMode><App /></React.StrictMode>
  );
}
