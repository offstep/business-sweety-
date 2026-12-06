// Règles de compatibilité des images selon leur emplacement dans Sweety.
// Les ratios sont indicatifs : un écart déclenche un avertissement, jamais un rejet.
export const IMAGE_PROFILES = {
  product: { label: 'Produit / sneaker', ratio: 1, min: 0.78, max: 1.28, minWidth: 500, minHeight: 500, fit: 'contain', hint: 'Image carrée ou légèrement rectangulaire. La paire entière doit rester visible.' },
  banner: { label: 'Bannière horizontale', ratio: 1.9, min: 1.45, max: 2.5, minWidth: 1200, minHeight: 500, fit: 'cover', hint: 'Privilégie un visuel paysage (largeur nettement supérieure à la hauteur).' },
  category: { label: 'Catégorie', ratio: 1, min: 0.78, max: 1.28, minWidth: 400, minHeight: 400, fit: 'contain', hint: 'Format carré recommandé pour une vignette homogène.' },
  campaign: { label: 'Campagne / publicité', ratio: 1.65, min: 1.2, max: 2.4, minWidth: 1000, minHeight: 600, fit: 'contain', hint: 'Format horizontal recommandé ; les affiches verticales restent acceptées mais peuvent laisser des marges.' },
  editorial: { label: 'Éditorial / lookbook', ratio: 0.9, min: 0.55, max: 1.8, minWidth: 500, minHeight: 500, fit: 'contain', hint: 'Accepte portrait, carré et paysage.' },
  video: { label: 'Vidéo / intro', ratio: 1.78, min: 1.25, max: 2.2, minWidth: 800, minHeight: 450, fit: 'contain', hint: 'Format paysage recommandé.' },
  other: { label: 'Autre média', ratio: 1, min: 0.35, max: 3, fit: 'contain', hint: 'Format libre.' },
};

export function imageProfileForCategory(category) {
  return IMAGE_PROFILES[category] || IMAGE_PROFILES.other;
}

export function inspectImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file?.type?.startsWith('image/')) return resolve(null);
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const width = image.naturalWidth;
      const height = image.naturalHeight;
      URL.revokeObjectURL(url);
      if (!width || !height) return reject(new Error(`Dimensions illisibles pour ${file.name}.`));
      resolve({ width, height, ratio: width / height, orientation: width / height > 1.12 ? 'paysage' : width / height < 0.88 ? 'portrait' : 'carré' });
    };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error(`Impossible de lire ${file.name}.`)); };
    image.src = url;
  });
}

export function imageFitWarning(fileName, dimensions, profile) {
  if (!dimensions || !profile) return '';
  if (dimensions.ratio < profile.min || dimensions.ratio > profile.max) {
    return `${fileName} : format ${dimensions.orientation} (${dimensions.width} × ${dimensions.height}). Pour « ${profile.label} », le ratio conseillé est ${profile.min.toFixed(2)} à ${profile.max.toFixed(2)}. L’image sera acceptée, mais risque de ne pas remplir le cadre sans marges ou recadrage.`;
  }
  if (profile.minWidth && (dimensions.width < profile.minWidth || dimensions.height < profile.minHeight)) {
    return `${fileName} : résolution ${dimensions.width} × ${dimensions.height} px. Pour « ${profile.label} », vise au moins ${profile.minWidth} × ${profile.minHeight} px pour éviter un rendu flou ou pixelisé.`;
  }
  return '';
}
