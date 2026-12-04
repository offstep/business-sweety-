import { useEffect, useMemo, useState } from 'react';
import { sb } from '../../lib/supabase.js';
import { upload } from './common.jsx';

const slug = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const CORE = [
  { key: 'hero', title: 'Bannière principale', hint: 'Grande photo de couverture de la page d’accueil.' },
  { key: 'promo', title: 'Bloc Bons plans', hint: 'Visuel du bloc promotionnel.' },
  { key: 'look', title: 'Look du moment', hint: 'Photo éditoriale à côté des produits associés.' },
  ...Array.from({ length: 6 }, (_, i) => ({ key: `gallery_${i + 1}`, title: `Galerie — photo ${i + 1}`, hint: 'Photo du carrousel d’inspiration.' })),
];

export default function StorefrontVisuals() {
  const [config, setConfig] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const [visuals, cats] = await Promise.all([
        sb.from('storefront_visuals').select('config').eq('id', 'home').maybeSingle(),
        sb.from('categories').select('id,name').eq('is_active', true).order('position'),
      ]);
      if (!active) return;
      if (visuals.error) setError(visuals.error.message);
      else setConfig(visuals.data?.config || {});
      if (cats.error) setError((v) => v || cats.error.message);
      else setCategories(cats.data || []);
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const slots = useMemo(() => [
    ...CORE,
    ...categories.map((category) => ({
      key: `category_${slug(category.name)}`,
      title: `Collection — ${category.name}`,
      hint: 'Photo affichée sur la carte de cette catégorie.',
    })),
  ], [categories]);

  async function handleUpload(key, file) {
    if (!file) return;
    setBusy(key); setError(''); setNotice('');
    try {
      const url = await upload(file, 'storefront');
      setConfig((current) => ({ ...current, [key]: url }));
      setNotice('Image importée. Pense à enregistrer les changements.');
    } catch (e) {
      setError(e.message || 'Impossible d’importer cette image.');
    } finally {
      setBusy('');
    }
  }

  async function save() {
    setSaving(true); setError(''); setNotice('');
    const { error: saveError } = await sb.from('storefront_visuals').upsert({
      id: 'home', config, updated_at: new Date().toISOString(),
    }, { onConflict: 'id' });
    if (saveError) setError(saveError.message);
    else setNotice('Visuels enregistrés. La boutique les affichera au prochain chargement.');
    setSaving(false);
  }

  if (loading) return <p className="empty">Chargement des visuels…</p>;

  return (
    <section className="storefront-visual-manager">
      <div className="media-heading">
        <div>
          <span className="media-kicker">PERSONNALISATION DE LA BOUTIQUE</span>
          <h1>Visuels de la boutique</h1>
          <p className="muted">Remplace les photos de la page d’accueil sans modifier le code ni redéployer le site.</p>
        </div>
      </div>
      {notice && <p className="msg msg--ok" role="status">{notice}</p>}
      {error && <p className="msg msg--err" role="alert">{error}</p>}
      <div className="float-card" style={{ padding: 16, marginBottom: 18 }}>
        <strong>Comment ça marche</strong>
        <p className="muted">Choisis une photo depuis ton appareil. Elle est importée dans la médiathèque, puis prévisualisée ici. Clique sur « Enregistrer les visuels » pour publier les changements.</p>
      </div>
      <div className="media-grid">
        {slots.map((slot) => (
          <article className="float-card media-card" key={slot.key}>
            <div className="media-preview" style={{ aspectRatio: '16 / 10', background: '#f0eee9' }}>
              {config[slot.key]
                ? <img src={config[slot.key]} alt={slot.title} loading="lazy" />
                : <div className="media-empty"><strong>Visuel par défaut</strong><small className="muted">Aucune image personnalisée</small></div>}
            </div>
            <div className="media-card-body">
              <strong>{slot.title}</strong>
              <small>{slot.hint}</small>
              <label className="btn btn--ghost sm" style={{ display: 'inline-flex', justifyContent: 'center', marginTop: 10 }}>
                {busy === slot.key ? 'Importation…' : config[slot.key] ? 'Remplacer la photo' : 'Ajouter une photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={!!busy} hidden onChange={(e) => { handleUpload(slot.key, e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              {config[slot.key] && <button className="link-danger" type="button" onClick={() => setConfig((current) => { const next = { ...current }; delete next[slot.key]; return next; })}>Revenir au visuel par défaut</button>}
            </div>
          </article>
        ))}
      </div>
      <div style={{ position: 'sticky', bottom: 12, display: 'flex', justifyContent: 'flex-end', padding: 12, background: 'rgba(255,255,255,.92)', borderRadius: 14, marginTop: 20, zIndex: 2 }}>
        <button className="btn" type="button" disabled={saving || !!busy} onClick={save}>{saving ? 'Enregistrement…' : 'Enregistrer les visuels'}</button>
      </div>
    </section>
  );
}
