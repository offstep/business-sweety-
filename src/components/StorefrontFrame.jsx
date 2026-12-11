import React from 'react';

export default function StorefrontFrame() {
  // La hauteur CSS fournit 100vh en secours et 100dvh sur les navigateurs récents.
  const src = `${import.meta.env.BASE_URL}storefront.html?v=chave-flyer-full-portrait-v1-20261211`;
  return (
    <iframe
      className="storefront-frame"
      title="Sweety Store — boutique"
      src={src}
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
