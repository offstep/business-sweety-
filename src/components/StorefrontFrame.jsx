import React from 'react';

export default function StorefrontFrame() {
  const src = `${import.meta.env.BASE_URL}storefront.html?v=storefront-media-safe-media-20261222`;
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
