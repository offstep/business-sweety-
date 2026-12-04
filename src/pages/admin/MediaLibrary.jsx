import { useCallback, useEffect, useMemo, useState } from 'react';
import { sb } from '../../lib/supabase.js';

const BUCKET = 'media';
const CATEGORIES = [
  ['banners', 'Bannières'],
  ['products', 'Produits'],
  ['categories', 'Catégories'],
  ['campaigns', 'Campagnes / publicités'],
  ['editorial', 'Éditorial / lookbook'],
  ['other', 'Autres'],
];
const IMAGE_EXT = /\.(avif|gif|jpe?g|png|svg|webp)$/i;

function humanSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function categoryKeyForPath(path) {
  const parts = path.split('/');
  return parts[0] === 'library' ? (parts[1] || 'other') : (parts[0] || 'other');
}

function labelFor(path) {
  const key = categoryKeyForPath(path);
  return CATEGORIES.find(([category]) => category === key)?.[1] || 'Autres';
}

export default function MediaLibrary() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [category, setCategory] = useState('banners');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const found = [];
      const walk = async (prefix = '', depth = 0) => {
        if (depth > 5 || found.length >= 5000) return;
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
            const isFolder = !row.id && !row.metadata;
            if (isFolder) {
              await walk(path, depth + 1);
            } else if (IMAGE_EXT.test(row.name) || row.metadata?.mimetype?.startsWith('image/')) {
              const { data: publicData } = sb.storage.from(BUCKET).getPublicUrl(path);
              found.push({
                path,
                name: row.name,
                url: publicData.publicUrl,
                size: row.metadata?.size ?? 0,
                createdAt: row.created_at ?? row.updated_at ?? null,
                category: labelFor(path),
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
      setError(e.message || 'Impossible de charger la bibliothèque média.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadMedia(); }, [loadMedia]);

  const visible = useMemo(() => items.filter((item) => {
    const key = categoryKeyForPath(item.path);
    const categoryMatch = filter === 'all' || (filter === 'other' ? !CATEGORIES.some(([known]) => known !== 'other' && known === key) : key === filter);
    const queryMatch = !query || `${item.name} ${item.path}`.toLowerCase().includes(query.toLowerCase());
    return categoryMatch && queryMatch;
  }), [items, filter, query]);

  async function uploadFiles(event) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!files.length) return;
    setBusy(true); setError(''); setNotice('');
    try {
      for (const file of files) {
        if (!file.type.startsWith('image/')) throw new Error(`${file.name} : le fichier doit être une image.`);
        if (file.size > 5 * 1024 * 1024) throw new Error(`${file.name} : 5 Mo maximum par image.`);
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        const path = `library/${category}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await sb.storage.from(BUCKET).upload(path, file, {
          contentType: file.type,
          cacheControl: '31536000',
          upsert: false,
        });
        if (uploadError) throw uploadError;
      }
      setNotice(`${files.length} image(s) importée(s) avec succès.`);
      await loadMedia();
    } catch (e) {
      setError(e.message || 'Échec de l’importation.');
      await loadMedia();
    } finally {
      setBusy(false);
    }
  }

  async function copyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      setNotice('URL copiée.');
    } catch {
      setError('Copie impossible sur cet appareil. Ouvre l’image pour récupérer son adresse.');
    }
  }

  async function deleteImage(item) {
    if (!confirm(`Supprimer définitivement « ${item.name} » ?`)) return;
    setError(''); setNotice('');
    const { error: removeError } = await sb.storage.from(BUCKET).remove([item.path]);
    if (removeError) return setError(removeError.message);
    setItems((current) => current.filter((x) => x.path !== item.path));
    setNotice('Image supprimée.');
  }

  return (
    <>
      <div className="media-heading">
        <div>
          <span className="media-kicker">BIBLIOTHÈQUE VISUELLE</span>
          <h1>Médiathèque</h1>
          <p className="muted">Centralise les images de la boutique. Importe, prévisualise et récupère leurs adresses.</p>
        </div>
        <button className="btn btn--ghost" type="button" onClick={loadMedia} disabled={loading}>↻ Actualiser</button>
      </div>

      {notice && <p className="msg msg--ok" role="status">{notice}</p>}
      {error && <p className="msg msg--err" role="alert">{error}</p>}

      <section className="float-card media-upload">
        <div className="media-upload-copy">
          <span className="media-upload-icon">＋</span>
          <div><strong>Importer des images</strong><p className="muted">JPG, PNG, WebP, GIF ou SVG · 5 Mo maximum par image · import multiple accepté.</p></div>
        </div>
        <div className="media-upload-controls">
          <label className="media-category">Classer dans
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
          </label>
          <label className="btn media-file-button">
            {busy ? 'Importation…' : 'Choisir des images'}
            <input type="file" accept="image/*" multiple disabled={busy} onChange={uploadFiles} />
          </label>
        </div>
      </section>

      <div className="media-toolbar">
        <div className="media-filters" aria-label="Filtrer les images">
          <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Toutes <span>{items.length}</span></button>
          {CATEGORIES.map(([key, label]) => <button type="button" key={key} className={filter === key || filter === `library/${key}` ? 'active' : ''} onClick={() => setFilter(key === 'other' ? 'other' : key)}>{label}</button>)}
        </div>
        <input className="media-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une image…" aria-label="Rechercher une image" />
      </div>

      {loading ? <p className="empty">Chargement des images…</p> : visible.length ? (
        <div className="media-grid">
          {visible.map((item) => (
            <article className="float-card media-card" key={item.path}>
              <a className="media-preview" href={item.url} target="_blank" rel="noreferrer" aria-label={`Ouvrir ${item.name}`}>
                <img src={item.url} alt={item.name} loading="lazy" />
              </a>
              <div className="media-card-body">
                <strong title={item.name}>{item.name}</strong>
                <small>{item.category} · {humanSize(item.size)}</small>
                <div className="media-card-actions">
                  <button className="btn btn--ghost sm" type="button" onClick={() => copyUrl(item.url)}>Copier l’URL</button>
                  <button className="link-danger" type="button" onClick={() => deleteImage(item)}>Supprimer</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="float-card media-empty"><strong>Aucune image trouvée</strong><p className="muted">Importe tes premières images ou modifie les filtres.</p></div>}
      <p className="media-footnote">Les fichiers sont enregistrés dans le bucket Supabase « media ». Les images déjà utilisées par la boutique restent dans leurs dossiers actuels.</p>
    </>
  );
}
