import test from 'node:test';
import assert from 'node:assert/strict';
import { findMediaReferences, normalizeMediaMetadata } from '../src/lib/media-metadata.js';

test('normalise les métadonnées existantes sans inventer de valeurs', () => {
  assert.deepEqual(normalizeMediaMetadata({ title: 'Look', description: 'Collection été' }), {
    title: 'Look', description: 'Collection été',
  });
  assert.deepEqual(normalizeMediaMetadata(null), { title: '', description: '' });
  assert.deepEqual(normalizeMediaMetadata(['bad']), { title: '', description: '' });
});

test('détecte une référence dans les contenus publiés et les produits', () => {
  assert.deepEqual(findMediaReferences({
    path: 'library/banners/hero.webp',
    url: 'https://cdn.example.test/storage/v1/object/public/media/library/banners/hero.webp',
    config: { hero_slides: [{ image: 'https://cdn.example.test/storage/v1/object/public/media/library/banners/hero.webp' }] },
  }), ['Contenus de la vitrine']);
  assert.deepEqual(findMediaReferences({
    path: 'library/products/shoe.webp',
    products: [{ cover_image_url: 'library/products/shoe.webp' }],
  }), ['Images des produits']);
  assert.deepEqual(findMediaReferences({
    path: 'library/products/detail.webp',
    productImages: [{ url: 'https://cdn.example.test/media/library/products/detail.webp' }],
  }), ['Galeries des produits']);
  assert.deepEqual(findMediaReferences({
    path: 'ads/banner.webp',
    additionalSources: [{ label: 'Publicités', rows: [{ image_url: 'ads/banner.webp' }] }],
  }), ['Publicités']);
});

test('ignore les métadonnées descriptives et ne signale pas une référence absente', () => {
  assert.deepEqual(findMediaReferences({
    path: 'library/editorial/photo.webp',
    config: { media_metadata: { 'library/editorial/photo.webp': { title: 'Photo' } } },
  }), []);
  assert.deepEqual(findMediaReferences({ path: 'library/unused.webp', config: {}, products: [], productImages: [] }), []);
});
