import { useEffect, useState } from 'react';
import { sb } from '../../lib/supabase.js';

const IMAGE = /\\.(avif|gif|jpe?g|png|svg|webp)$/i;

export default function MediaAssetField({ name, label = 'Choisir un visuel existant', defaultValue = '', multiple = false }) {
  const [items, setItems] = useState([]);
  const [value, setValue] = useState(multiple ? (Array.isArray(defaultValue) ? defaultValue : []) : (defaultValue || ''));
  const [loading, setLoading] = useState(true);

  useEffect(() => { setValue(multiple ? (Array.isArray(defaultValue) ? defaultValue : []) : (defaultValue || '')); }, [defaultValue, multiple]);
  useEffect(() => {
    let active = true;
    (async () => {
      const found = [];
      const walk = async (prefix = '', depth = 0) => {
        if (depth > 5 || found.length >= 1800) return;
        let offset = 0;
        while (offset < 1800) {
          const { data, error } = await sb.storage.from('media').list(prefix, { limit: 100, offset, sortBy: { column: 'created_at', order: 'desc' } });
          if (error) throw error;
          const rows = data || [];
          for (const row of rows) {
            if (!row.name || row.name === '.emptyFolderPlaceholder') continue;
            const path = prefix ? `${prefix}/${row.name}` : row.name;
            const mime = row.metadata?.mimetype || row.metadata?.mimeType || '';
            const isImage = mime.startsWith('image/') || IMAGE.test(row.name);
            const isFolder = !isImage && !row.id && !row.metadata;
            if (isFolder) await walk(path, depth + 1);
            else if (isImage) {
              const { data: url } = sb.storage.from('media').getPublicUrl(path);
              found.push({ path, url: url.publicUrl });
            }
          }
          if (rows.length < 100) break;
          offset += rows.length;
        }
      };
      try { await walk(); if (active) setItems(found); } catch { if (active) setItems([]); }
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const selectedValues = multiple ? value : (value ? [value] : []);
  const selectedExists = items.some(item => item.url === value);
  return (
    <div className="media-asset-field">
      <label>{label}
        <select name={name} multiple={multiple} value={value} onChange={event => setValue(multiple ? Array.from(event.target.selectedOptions, option => option.value) : event.target.value)}>
          <option value="">— Aucun visuel sélectionné —</option>
          {!multiple && value && !selectedExists ? <option value={value}>Visuel actuellement enregistré</option> : null}
          {items.map(item => <option key={item.path} value={item.url}>{item.path}</option>)}
        </select>
      </label>
      <div className="media-asset-meta">{loading ? 'Chargement de la médiathèque…' : `${items.length} image(s) réutilisable(s)`}</div>
      {selectedValues.map(url => <img key={url} className="media-asset-preview" src={url} alt="Aperçu du visuel sélectionné" loading="lazy" />)}
    </div>
  );
}
