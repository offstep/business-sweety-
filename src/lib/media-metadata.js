const asText = (value) => typeof value === 'string' ? value : '';

export function normalizeMediaMetadata(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { title: '', description: '' };
  }
  return {
    title: asText(value.title),
    description: asText(value.description),
  };
}

function normalizeReference(value) {
  return String(value || '').trim().replace(/\\/g, '/').replace(/^\/+/, '').split(/[?#]/, 1)[0];
}

function containsMediaReference(value, candidates) {
  if (typeof value === 'string') {
    const normalized = normalizeReference(value);
    if (!normalized) return false;
    let decoded = normalized;
    try { decoded = decodeURIComponent(normalized); } catch { /* Keep original malformed URL. */ }
    return candidates.some((candidate) => normalized === candidate || decoded === candidate
      || normalized.endsWith(`/${candidate}`) || decoded.endsWith(`/${candidate}`));
  }
  if (Array.isArray(value)) return value.some((item) => containsMediaReference(item, candidates));
  if (value && typeof value === 'object') {
    return Object.entries(value).some(([key, item]) => key !== 'media_metadata' && containsMediaReference(item, candidates));
  }
  return false;
}

export function findMediaReferences({ path, url, config, products = [], productImages = [], additionalSources = [] }) {
  const candidates = [...new Set([normalizeReference(path), normalizeReference(url)].filter(Boolean))];
  if (!candidates.length) return [];
  const references = [];
  if (containsMediaReference(config, candidates)) references.push('Contenus de la vitrine');
  if (products.some((row) => containsMediaReference(row, candidates))) references.push('Images des produits');
  if (productImages.some((row) => containsMediaReference(row, candidates))) references.push('Galeries des produits');
  for (const source of additionalSources) {
    if ((source.rows || []).some((row) => containsMediaReference(row, candidates))) references.push(source.label);
  }
  return references;
}
