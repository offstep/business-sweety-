import { sb } from './supabase.js';

const THEME_BUCKET = 'store-themes';
const MAX_MANIFEST_BYTES = 256 * 1024;
const MAX_PACKAGE_BYTES = 45 * 1024 * 1024;
const MAX_FILES = 80;
const ALLOWED_TYPES = new Set(['announcement','hero','image','image_text','rich_text','collection','product_grid','video','gallery','testimonials','faq','newsletter','custom_links','spacer']);
const ALLOWED_MIME = new Set(['image/jpeg','image/png','image/webp','image/gif','image/svg+xml','video/mp4','video/webm','font/woff2','font/woff','font/ttf']);

function assert(condition, message) { if (!condition) throw new Error(message); }
function safeAssetPath(path) {
  const value = String(path || '').replace(/\\\\/g, '/');
  assert(value.startsWith('assets/'), 'Les fichiers du thème doivent être dans assets/.');
  assert(!value.split('/').some(part => !part || part === '.' || part === '..'), 'Chemin de fichier invalide.');
  assert(/^[a-zA-Z0-9._/-]+$/.test(value), 'Nom de fichier non autorisé.');
  return value;
}

export function validateThemeManifest(manifest) {
  assert(manifest && typeof manifest === 'object' && !Array.isArray(manifest), 'Manifest invalide.');
  assert(new Blob([JSON.stringify(manifest)]).size <= MAX_MANIFEST_BYTES, 'Manifest supérieur à 256 Ko.');
  assert(manifest.schemaVersion === 1, 'Version de manifest non prise en charge.');
  assert(typeof manifest.name === 'string' && manifest.name.trim().length > 0 && manifest.name.length <= 80, 'Nom de thème invalide.');
  assert(typeof manifest.version === 'string' && /^\\d+\\.\\d+\\.\\d+([+-][a-zA-Z0-9.-]+)?$/.test(manifest.version), 'Version attendue au format x.y.z.');
  assert(Array.isArray(manifest.sections) && manifest.sections.length <= 80, '80 sections maximum.');
  assert(!('scripts' in manifest) && !('javascript' in manifest) && !('html' in manifest), 'Code exécutable interdit.');
  const ids = new Set();
  for (const section of manifest.sections) {
    assert(section && typeof section === 'object' && !Array.isArray(section), 'Section invalide.');
    assert(typeof section.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(section.id), 'ID de section invalide.');
    assert(!ids.has(section.id), 'ID de section dupliqué.');
    ids.add(section.id);
    assert(ALLOWED_TYPES.has(section.type), `Type de section non pris en charge : ${section.type || 'inconnu'}.`);
    assert(!('script' in section) && !('html' in section) && !('javascript' in section), 'Code exécutable interdit dans une section.');
  }
  if (manifest.assets !== undefined) {
    assert(Array.isArray(manifest.assets), 'assets doit être un tableau.');
    manifest.assets.forEach(safeAssetPath);
  }
  return manifest;
}

export async function listStoreThemes() {
  const { data, error } = await sb.from('store_themes').select('id,slug,name,version,schema_version,manifest,assets_prefix,status,created_at,updated_at').order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}
export async function getActiveStoreTheme() {
  const { data, error } = await sb.from('store_themes').select('id,slug,name,version,manifest,assets_prefix').eq('status','active').maybeSingle();
  if (error) throw error;
  return data;
}

/** files: [{ path: 'assets/file.webp', file: File }]. Themes are declarative JSON, never executable code. */
export async function installStoreTheme({ manifest, files = [], activate = false }) {
  validateThemeManifest(manifest);
  assert(Array.isArray(files) && files.length <= MAX_FILES, '80 fichiers maximum.');
  assert(files.reduce((sum, item) => sum + (item?.file?.size || 0), 0) <= MAX_PACKAGE_BYTES, '45 Mo maximum au total.');
  const expected = new Set((manifest.assets || []).map(safeAssetPath));
  const prepared = files.map(item => {
    const path = safeAssetPath(item?.path);
    const file = item?.file;
    assert(typeof File !== 'undefined' && file instanceof File, 'Fichier de thème manquant.');
    assert(ALLOWED_MIME.has(file.type), `Format non autorisé : ${file.type || file.name}.`);
    assert(file.size > 0 && file.size <= MAX_PACKAGE_BYTES, 'Fichier vide ou trop volumineux.');
    if (expected.size) assert(expected.has(path), `Fichier non déclaré : ${path}.`);
    return { path, file };
  });
  if (expected.size) {
    const uploaded = new Set(prepared.map(item => item.path));
    for (const path of expected) assert(uploaded.has(path), `Fichier déclaré manquant : ${path}.`);
  }
  const { data: authData, error: authError } = await sb.auth.getUser();
  if (authError) throw authError;
  assert(authData?.user, 'Connexion administrateur requise.');
  const slug = String(manifest.slug || manifest.name).normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  assert(slug.length > 0 && slug.length <= 80, 'Slug invalide.');

  const { data: theme, error: insertError } = await sb.from('store_themes').insert({
    slug, name: manifest.name.trim(), version: manifest.version, schema_version: 1,
    manifest, assets_prefix: 'pending', status: 'installed', installed_by: authData.user.id,
  }).select('id').single();
  if (insertError) throw insertError;
  const prefix = theme.id;
  const { error: prefixError } = await sb.from('store_themes').update({ assets_prefix: prefix }).eq('id', theme.id);
  if (prefixError) { await sb.from('store_themes').delete().eq('id',theme.id); throw prefixError; }

  const uploadedPaths = [];
  try {
    for (const item of prepared) {
      const storagePath = `${prefix}/${item.path}`;
      const { error } = await sb.storage.from(THEME_BUCKET).upload(storagePath,item.file,{contentType:item.file.type,cacheControl:'31536000',upsert:false});
      if (error) throw error;
      uploadedPaths.push(storagePath);
    }
    if (activate) await activateStoreTheme(theme.id);
    return { id: theme.id, slug, status: activate ? 'active' : 'installed' };
  } catch (error) {
    if (uploadedPaths.length) await sb.storage.from(THEME_BUCKET).remove(uploadedPaths);
    await sb.from('store_themes').delete().eq('id',theme.id);
    throw error;
  }
}
export async function activateStoreTheme(themeId) {
  assert(typeof themeId === 'string' && /^[0-9a-f-]{36}$/i.test(themeId), 'ID de thème invalide.');
  const { error } = await sb.rpc('activate_store_theme',{p_theme_id:themeId});
  if (error) throw error;
  return getActiveStoreTheme();
}
