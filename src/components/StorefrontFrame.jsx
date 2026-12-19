import React from 'react';

export default function StorefrontFrame() {
  // La hauteur CSS fournit 100vh en secours et 100dvh sur les navigateurs récents.
  const src = `${import.meta.env.BASE_URL}storefront.html?v=showcase-admin-media-featured-20261219`;
  return (
    <iframe
      className="storefront-frame"
      title="Sweety Store — boutique"
      src={src}
      loading="eager"
      fetchPriority="high"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
