import React from 'react';

export default function StorefrontFrame() {
  // Le storefront ZIP est extrait dans public/sweety-new pendant le build GitHub Pages.
  const src = `${import.meta.env.BASE_URL}sweety-new/index.html?v=sweety-007-supabase-20261227`;
  return (
    <iframe
      className="storefront-frame"
      title="Sweety Store — boutique"
      src={src}
      loading="eager"
      fetchPriority="high"
      referrerPolicy="strict-origin-when-cross-origin"
      style={{ display: 'block', width: '100%', minHeight: '100dvh', height: '100vh', border: 0 }}
    />
  );
}
