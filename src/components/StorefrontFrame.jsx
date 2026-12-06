import React from 'react';

export default function StorefrontFrame() {
  // Force the iframe to fetch the corrected storefront instead of a stale cached copy.
  const src = `${import.meta.env.BASE_URL}storefront.html?v=product-recommendations-cover-20261206`;
  return (
    <iframe
      title="Sweety Store — boutique"
      src={src}
      style={{ display: 'block', width: '100%', height: '100dvh', minHeight: '100vh', border: 0 }}
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
