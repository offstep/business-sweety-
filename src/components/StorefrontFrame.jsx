import React from 'react';

export default function StorefrontFrame() {
  // Le nouveau storefront Supabase devient la vitrine publique ; l'administration
  // React continue d'utiliser ses routes /#/admin existantes.
  const src = `${import.meta.env.BASE_URL}sweety-new/index.html?v=sweety-customer-account-redirect-20261230a`;
  return (
    <iframe
      className="storefront-frame"
      title="Sweety Business — boutique"
      src={src}
      loading="eager"
      fetchPriority="high"
      referrerPolicy="strict-origin-when-cross-origin"
      style={{ display: 'block', width: '100%', minHeight: '100dvh', height: '100vh', border: 0 }}
    />
  );
}
