import React from 'react';

export default function StorefrontFrame() {
  const src = `${import.meta.env.BASE_URL}storefront.html`;
  return (
    <iframe
      title="Sweety Store — boutique"
      src={src}
      style={{ display: 'block', width: '100%', height: '100dvh', minHeight: '100vh', border: 0 }}
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
