import { sb } from './supabase.js';
import { imageProfileForCategory, inspectImageFile, imageFitWarning } from './image-guidelines.js';

// Nom du bucket Supabase Storage : à vérifier dans ton projet (variable VITE_STORAGE_BUCKET).
export const BUCKET = import.meta.env.VITE_STORAGE_BUCKET || 'media';

export async function uploadImage(file, folder, profileKey = null) {
  if (!file || !file.size) return null;
  if (profileKey) {
    const profile = imageProfileForCategory(profileKey);
    const dimensions = await inspectImageFile(file);
    const warning = imageFitWarning(file.name, dimensions, profile);
    if (warning && !window.confirm(`Attention : ${warning}\n\nLe fichier reste accepté. Continuer ?`)) throw new Error('Import annulé : adapte l’image ou confirme son format.');
  }
  const ext = ((file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')) || 'jpg';
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
