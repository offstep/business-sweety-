import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sb } from '../../lib/supabase.js';
import { findMediaReferences, normalizeMediaMetadata } from '../../lib/media-metadata.js';
import { imageProfileForCategory, inspectImageFile, imageFitWarning } from '../../lib/image-guidelines.js';

const BUCKET = 'media';
const CATEGORIES = [
  ['banners', 'Bannières'],
  ['products', 'Produits'],
  ['categories', 'Catégories'],
  ['campaigns', 'Campagnes / publicités'],
  ['editorial', 'Éditorial / lookbook'],
  ['videos', 'Vidéos / intro'],
  ['other', 'Autres'],
];
const IMAGE_EXT = /\.(avif|gif|jpe?g|png|svg|webp)$/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogv)$/i;
const IMAGE_LIMIT = 12 * 1024 * 1024;
const VIDEO_LIMIT = 100 * 1024 * 1024;

function humanSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function categoryKeyForPath(path) {
  const parts = path.split('/');
  const key = parts[0] === 'library' ? (parts[1] || 'other') : parts[0];
  if (key === 'ads') return 'campaigns';
  if (key === 'storefront') return 'editorial';
  return CATEGORIES.some(([category]) => category === key) ? key : 'other';
}

function labelFor(path) {
  const key = categoryKeyForPath(path);
  return CATEGORIES.find(([category]) => category === key)?.[1] || 'Autres';
}

function mediaType(name, metadata) {
  const mime = metadata?.mimetype || metadata?.mimeType || '';
  if (mime.startsWith('video/') || VIDEO_EXT.test(name)) return 'video';
  if (mime.startsWith('image/') || IMAGE_EXT.test(name)) return 'image';
  return null;
}

function safeError(error, fallback) {
  return error?.message || error?.error_description || fallback;
}

export default function MediaLibrary() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [category, setCategory] = useState('videos');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [editorItem, setEditorItem] = useState(null);
  const [editorTitle, setEditorTitle] = useState('');
  const [editorDescription, setEditorDescription] = useState('');
  const [editorIndex, setEditorIndex] = useState(0);
  const [editorOriginal, setEditorOriginal] = useState({ title: '', description: '' });
  const gestureStart = useRef(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const found = [];
      const walk = async (prefix = '', depth = 0) => {
        if (depth > 6 || found.length >= 5000) return;
        let offset = 0;
        while (offset < 5000) {
          const { data, error: listError } = await sb.storage.from(BUCKET).list(prefix, {
            limit: 100,
            offset,
            sortBy: { column: 'created_at', order: 'desc' },
          });
          if (listError) throw listError;
          const rows = data ?? [];
          for (const row of rows) {
            if (!row.name || row.name === '.emptyFolderPlaceholder') continue;
            const path = prefix ? `${prefix}/${row.name}` : row.name;
            const type = mediaType(row.name, row.metadata);
            const isFolder = !type && !row.id && !row.metadata;
            if (isFolder) {
              await walk(path, depth + 1);
            } else if (type) {
              const { data: publicData } = sb.storage.from(BUCKET).getPublicUrl(path);
              found.push({
                path,
                name: row.name,
                url: publicData.publicUrl,
                size: row.metadata?.size ?? row.metadata?.contentLength ?? 0,
                createdAt: row.created_at ?? row.updated_at ?? null,
                category: labelFor(path),
                categoryKey: categoryKeyForPath(path),
                type,
                mime: row.metadata?.mimetype || row.metadata?.mimeType || '',
              });
            }
          }
          if (rows.length < 100) break;
          offset += rows.length;
        }
      };
      await walk();
      found.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setItems(found);
    } catch (e) {
      setError(safeError(e, 'Impossible de charger la médiathèque. Vérifie les autorisations du bucket « media ».'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMedia(); }, [loadMedia]);

  const counts = useMemo(() => ({
    all: items.length,
    image: items.filter((item) => item.type === 'image').length,
    video: items.filter((item) => item.type === 'video').length,
  }), [items]);

  const visible = useMemo(() => items.filter((item) => {
    const categoryMatch = filter === 'all' || (filter === 'images' ? item.type === 'image' : filter === 'videos' ? item.type === 'video' : filter === 'other' ? item.categoryKey === 'other' : item.categoryKey === filter);
    const queryMatch = !query || `${item.name} ${item.path}`.toLowerCase().includes(query.toLowerCase());
    return categoryMatch && queryMatch;
  }), [items, filter, query]);

  async function uploadFiles(event) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!files.length) return;

    const types = new Map();
    for (const file of files) {
      const type = file.type.startsWith('video/') || VIDEO_EXT.test(file.name) ? 'video' : file.type.startsWith('image/') || IMAGE_EXT.test(file.name) ? 'image' : null;
      if (!type) {
        setError(`${file.name} : format non pris en charge. Utilise une image ou une vidéo MP4, WebM ou MOV.`);
        return;
      }
      const limit = type === 'video' ? VIDEO_LIMIT : IMAGE_LIMIT;
      if (file.size > limit) {
        setError(`${file.name} : taille maximale ${type === 'video' ? '100 Mo' : '12 Mo'}.`);
        return;
      }
      types.set(file.name, type);
    }

    const profileKey = ({ banners: 'banner', products: 'product', categories: 'category', campaigns: 'campaign', editorial: 'editorial', videos: 'video', other: 'other' })[category] || 'other';
    const profile = imageProfileForCategory(profileKey);
    const warnings = [];
    for (const file of files) {
      if (types.get(file.name) !== 'image') continue;
      try {
        const dimensions = await inspectImageFile(file);
        const warning = imageFitWarning(file.name, dimensions, profile);
        if (warning) warnings.push(warning);
      } catch (error) {
        warnings.push(error.message);
      }
    }
    if (warnings.length && !window.confirm(`Attention : certaines images ne sont pas adaptées à « ${profile.label} ».\n\n${warnings.join('\n\n')}\n\nLes fichiers restent acceptés. Continuer l’import ?`)) return;

    setBusy(true); setError(''); setNotice('');
    let uploaded = 0;
    try {
      for (const file of files) {
        const ext = (file.name.split('.').pop() || (file.type.startsWith('video/') ? 'mp4' : 'jpg')).toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        const path = `library/${category}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await sb.storage.from(BUCKET).upload(path, file, {
          contentType: file.type || (VIDEO_EXT.test(file.name) ? 'video/mp4' : 'image/jpeg'),
          cacheControl: '3600',
          upsert: false,
        });
        if (uploadError) throw uploadError;
        uploaded += 1;
      }
      setNotice(`${uploaded} fichier(s) importé(s) avec succès dans « ${CATEGORIES.find(([key]) => key === category)?.[1] || category} ».`);
      await loadMedia();
    } catch (e) {
      setError(`${uploaded} fichier(s) importé(s). ${safeError(e, 'Échec de l’importation.')}`);
      await loadMedia();
    } finally {
      setBusy(false);
    }
  }

  async function openEditor(item, index = items.findIndex((entry) => entry.path === item.path)) {
    setError(''); setNotice('');
    try {
      const { data, error: readError } = await sb.from('storefront_visuals').select('config').eq('id', 'home').maybeSingle();
      if (readError) throw readError;
      const metadata = normalizeMediaMetadata(data?.config?.media_metadata?.[item.path]);
      setEditorItem(item);
      setEditorIndex(Math.max(0, index));
      setEditorTitle(metadata.title);
      setEditorDescription(metadata.description);
      setEditorOriginal(metadata);
    } catch (e) {
      setError(safeError(e, 'Impossible de charger les informations de ce média. Réessaie avant toute modification.'));
    }
  }

  function moveEditor(delta) {
    if (!editorItem) return;
    const dirty = editorTitle !== editorOriginal.title || editorDescription !== editorOriginal.description;
    if (dirty && !window.confirm('Tes modifications ne sont pas enregistrées. Les abandonner pour passer au média suivant ?')) return;
    const nextIndex = Math.max(0, Math.min(items.length - 1, editorIndex + delta));
    const next = items[nextIndex];
    if (next && next.path !== editorItem.path) openEditor(next, nextIndex);
  }

  async function saveMediaDetails() {
    if (!editorItem) return;
    setBusy(true); setError('');
    try {
      const { data, error: readError } = await sb.from('storefront_visuals').select('config').eq('id', 'home').maybeSingle();
      if (readError) throw readError;
      const config = data?.config || {};
      const media_metadata = { ...(config.media_metadata || {}), [editorItem.path]: { title: editorTitle, description: editorDescription } };
      const { error: saveError } = await sb.from('storefront_visuals').upsert({ id: 'home', config: { ...config, media_metadata }, updated_at: new Date().toISOString() }, { onConflict: 'id' });
      if (saveError) throw saveError;
      const saved = { title: editorTitle, description: editorDescription };
      setEditorOriginal(saved);
      setNotice('Titre et description enregistrés.');
    } catch (e) { setError(safeError(e, 'Impossible d’enregistrer les informations.')); }
    finally { setBusy(false); }
  }

  async function copyUrl(url) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const field = document.createElement('textarea');
        field.value = url;
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('copy failed');
      }
      setNotice('Adresse du fichier copiée.');
    } catch {
      setError('Copie impossible sur cet appareil. Ouvre le fichier pour récupérer son adresse.');
    }
  }

  async function deleteMedia(item) {
    if (!window.confirm(`Vérifier les références puis supprimer « ${item.name} » ?`)) return;
    setError(''); setNotice(''); setBusy(true);
    try {
      const tables = ['ads', 'categories', 'home_sections', 'notifications', 'option_values', 'popups', 'settings', 'store_themes', 'supplement_option_types', 'supplement_template_option_types', 'supplement_templates', 'supplements'];
      const [visuals, products, productImages, ...additional] = await Promise.all([
        sb.from('storefront_visuals').select('config').eq('id', 'home').maybeSingle(),
        sb.from('products').select('*'),
        sb.from('product_images').select('*'),
        ...tables.map((table) => sb.from(table).select('*')),
      ]);
      const failed = [visuals, products, productImages, ...additional].find((result) => result.error);
      if (failed) throw failed.error;
      const references = findMediaReferences({
        path: item.path,
        url: item.url,
        config: visuals.data?.config || {},
        products: products.data || [],
        productImages: productImages.data || [],
        additionalSources: tables.map((table, index) => ({
          label: ({ ads: 'Publicités', categories: 'Catégories', home_sections: 'Sections de la page', notifications: 'Notifications', option_values: 'Options produits', popups: 'Popups', settings: 'Réglages de la boutique', store_themes: 'Thèmes de la boutique', supplement_option_types: 'Options de suppléments', supplement_template_option_types: 'Options de modèles de suppléments', supplement_templates: 'Modèles de suppléments', supplements: 'Suppléments' })[table],
          rows: additional[index].data || [],
        })),
      });
      if (references.length) {
        setError(`Suppression bloquée : ce média est encore utilisé dans ${references.join(', ')}. Remplace d’abord ces visuels.`);
        return;
      }
      const { error: removeError } = await sb.storage.from(BUCKET).remove([item.path]);
      if (removeError) throw removeError;
      setItems((current) => current.filter((x) => x.path !== item.path));
      if (editorItem?.path === item.path) setEditorItem(null);
      setNotice('Fichier supprimé de la médiathèque.');
    } catch (e) {
      setError(safeError(e, 'Vérification des références impossible : suppression refusée par sécurité.'));
    } finally { setBusy(false); }
  }

  return (
    <>
      <div className="media-heading">
        <div>
          <span className="media-kicker">BIBLIOTHÈQUE VISUELLE</span>
          <h1>Médiathèque</h1>
          <p className="muted">Toutes les images et vidéos de SWEETY au même endroit. Importe, prévisualise et copie leurs adresses.</p>
        </div>
        <button className="btn btn--ghost" type="button" onClick={loadMedia} disabled={loading || busy}>↻ Actualiser</button>
      </div>

      <div className="media-stats">
        <div className="float-card"><strong>{counts.all}</strong><span>Fichiers</span></div>
        <div className="float-card"><strong>{counts.image}</strong><span>Images</span></div>
        <div className="float-card"><strong>{counts.video}</strong><span>Vidéos</span></div>
      </div>

      {notice && <p className="msg msg--ok" role="status">{notice}</p>}
      {error && <p className="msg msg--err" role="alert">{error}</p>}

      <section className="float-card media-upload">
        <div className="media-upload-copy">
          <span className="media-upload-icon">＋</span>
          <div><strong>Ajouter des médias</strong><p className="muted">Images jusqu’à 12 Mo · Vidéos MP4, WebM ou MOV jusqu’à 100 Mo · import multiple.</p><p className="muted">Profil « {({ banners: 'bannière paysage', products: 'produit (image entière)', categories: 'catégorie carrée', campaigns: 'campagne horizontale', editorial: 'éditorial multi-formats', videos: 'vidéo paysage', other: 'format libre' })[category]} ». Les dimensions atypiques déclenchent une alerte mais ne bloquent pas l’import.</p></div>
        </div>
        <div className="media-upload-controls">
          <label className="media-category">Classer dans
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.filter(([key]) => key !== 'other').map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
          <label className="btn media-file-button">
            {busy ? 'Importation…' : 'Choisir des fichiers'}
            <input type="file" accept="image/*,video/mp4,video/webm,video/quicktime,video/x-m4v" multiple disabled={busy} onChange={uploadFiles} />
          </label>
        </div>
      </section>

      {editorItem && <section className="media-detail-editor">
        <div className="media-detail-backdrop">{items.filter((x) => x.path !== editorItem.path && x.type === 'image').slice(0, 5).map((x) => <img key={x.path} src={x.url} alt="" />)}</div>
        <div className="media-detail-head"><span>ÉDITION DU MÉDIA · {editorIndex + 1} / {items.length}</span><div className="inline-actions"><button className="btn btn--ghost sm" type="button" disabled={editorIndex <= 0 || busy} onClick={() => moveEditor(-1)} aria-label="Média précédent">←</button><button className="btn btn--ghost sm" type="button" disabled={editorIndex >= items.length - 1 || busy} onClick={() => moveEditor(1)} aria-label="Média suivant">→</button><button className="btn btn--ghost sm" type="button" onClick={() => { const dirty = editorTitle !== editorOriginal.title || editorDescription !== editorOriginal.description; if (!dirty || window.confirm('Abandonner les modifications non enregistrées ?')) setEditorItem(null); }}>Fermer ×</button></div></div>
        <div className="media-detail-main" tabIndex={0} role="group" aria-label="Aperçu du média. Glisse à gauche ou à droite pour naviguer." onPointerDown={(e) => { gestureStart.current = { x: e.clientX, y: e.clientY }; }} onPointerUp={(e) => { if (!gestureStart.current) return; const dx = e.clientX - gestureStart.current.x; const dy = e.clientY - gestureStart.current.y; gestureStart.current = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) moveEditor(dx < 0 ? 1 : -1); }} onPointerCancel={() => { gestureStart.current = null; }} onKeyDown={(e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); moveEditor(e.key === 'ArrowRight' ? 1 : -1); } }}>
          {editorItem.type === 'video' ? <video src={editorItem.url} controls /> : <img src={editorItem.url} alt={editorItem.name} />}
        </div>
        <div className="media-detail-form"><strong>{editorItem.name}</strong><label>Titre<input value={editorTitle} onChange={(e) => setEditorTitle(e.target.value)} placeholder="Titre de l’image" /></label><label>Description<textarea rows="3" value={editorDescription} onChange={(e) => setEditorDescription(e.target.value)} placeholder="Description du visuel" /></label><button className="btn" type="button" disabled={busy} onClick={saveMediaDetails}>Enregistrer</button></div>
      </section>}

      <div className="media-toolbar">
        <div className="media-filters" aria-label="Filtrer les médias">
          <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Tout <span>{counts.all}</span></button>
          <button type="button" className={filter === 'images' ? 'active' : ''} onClick={() => setFilter('images')}>Images</button>
          <button type="button" className={filter === 'videos' ? 'active' : ''} onClick={() => setFilter('videos')}>Vidéos <span>{counts.video}</span></button>
          {CATEGORIES.map(([key, label]) => <button type="button" key={key} className={filter === key ? 'active' : ''} onClick={() => setFilter(key)}>{label}</button>)}
        </div>
        <input className="media-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un fichier…" aria-label="Rechercher un média" />
      </div>

      {loading ? <p className="empty">Chargement des médias…</p> : visible.length ? (
        <div className="media-grid">
          {visible.map((item) => (
            <article className="float-card media-card" key={item.path}>
              <a className="media-preview" href={item.url} target="_blank" rel="noreferrer" aria-label={`Ouvrir ${item.name}`}>
                {item.type === 'video' ? <video src={item.url} muted playsInline preload="metadata" /> : <img src={item.url} alt={item.name} loading="lazy" />}
                <span className={`media-type-badge media-type-badge--${item.type}`}>{item.type === 'video' ? '▶ VIDÉO' : 'IMAGE'}</span>
              </a>
              <div className="media-card-body">
                <strong title={item.name}>{item.name}</strong>
                <small>{item.category} · {humanSize(item.size)}</small>
                <div className="media-card-actions">
                  <button className="btn btn--ghost sm" type="button" onClick={() => copyUrl(item.url)}>Copier l’adresse</button><button className="btn btn--ghost sm" type="button" title="Modifier le titre et la description" onClick={() => openEditor(item)}>⚙️</button>
                  <button className="link-danger" type="button" onClick={() => deleteMedia(item)}>Supprimer</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="float-card media-empty"><strong>Aucun média trouvé</strong><p className="muted">Change les filtres ou importe tes premiers fichiers.</p></div>}
      <p className="media-footnote">Stockage : Supabase « media ». Les fichiers existants des dossiers produits, publicités et storefront restent visibles et ne sont pas déplacés. Pour utiliser une vidéo comme intro, importe-la dans « Vidéos / intro » puis copie son adresse.</p>
    </>
  );
}
