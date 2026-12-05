import { useEffect, useMemo, useState } from 'react';
import { sb } from '../../lib/supabase.js';
import { upload } from './common.jsx';

const slug = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const CORE = [
  { key: 'hero', title: 'Bannière principale', hint: 'Image de secours si le carrousel est vide.' },
  { key: 'promo', title: 'Bloc Bons plans', hint: 'Visuel du bloc promotionnel.' },
  { key: 'look', title: 'Look du moment', hint: 'Photo éditoriale à côté des produits associés.' },
  ...Array.from({ length: 6 }, (_, i) => ({ key: `gallery_${i + 1}`, title: `Galerie — photo ${i + 1}`, hint: 'Photo du carrousel d’inspiration.' })),
];
const blankSlide = () => ({ id: `slide_${Date.now()}_${Math.random().toString(36).slice(2,7)}`, image: '', kicker: 'SÉLECTION SWEETY', title: '', subtitle: '', buttonLabel: 'Découvrir', buttonTarget: 'catalogue' });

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

  const slides = Array.isArray(config.hero_slides) ? config.hero_slides : [];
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
    } finally { setBusy(''); }
  }

  async function handleSlideUpload(index, file) {
    if (!file) return;
    const key = `hero_slide_${index}`;
    setBusy(key); setError(''); setNotice('');
    try {
      const url = await upload(file, 'storefront');
      setConfig((current) => {
        const next = [...(Array.isArray(current.hero_slides) ? current.hero_slides : [])];
        next[index] = { ...next[index], image: url };
        return { ...current, hero_slides: next };
      });
      setNotice('Image importée. Enregistre pour publier le carrousel.');
    } catch (e) { setError(e.message || 'Impossible d’importer cette image.'); }
    finally { setBusy(''); }
  }

  function patchSlide(index, patch) {
    setConfig((current) => {
      const next = [...(Array.isArray(current.hero_slides) ? current.hero_slides : [])];
      next[index] = { ...next[index], ...patch };
      return { ...current, hero_slides: next };
    });
  }
  function moveSlide(index, delta) {
    setConfig((current) => {
      const next = [...(Array.isArray(current.hero_slides) ? current.hero_slides : [])];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...current, hero_slides: next };
    });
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
      <div className="media-heading"><div>
        <span className="media-kicker">PERSONNALISATION DE LA BOUTIQUE</span>
        <h1>Visuels de la boutique</h1>
        <p className="muted">Importe tes images et compose la page d’accueil sans modifier le code.</p>
      </div></div>
      {notice && <p className="msg msg--ok" role="status">{notice}</p>}
      {error && <p className="msg msg--err" role="alert">{error}</p>}

      <div className="float-card" style={{ padding: 16, marginBottom: 18 }}>
        <strong>Carrousel de la bannière</strong>
        <p className="muted">Ajoute plusieurs visuels : ils défileront automatiquement. Chaque slide peut avoir son propre titre et son bouton. Glisse les slides avec les flèches pour choisir l’ordre.</p>
        <label style={{display:'grid',gap:6,maxWidth:220,marginTop:12}}>
          <span className="muted">Durée d’affichage (secondes)</span>
          <input type="number" min="3" max="12" value={config.hero_interval || 5}
            onChange={(e)=>setConfig(c=>({...c,hero_interval:Math.max(3,Math.min(12,Number(e.target.value)||5))}))}/>
        </label>
        <div className="media-grid" style={{marginTop:16}}>
          {slides.map((slide,index)=>(
            <article className="float-card media-card" key={slide.id || index}>
              <div className="media-preview" style={{aspectRatio:'16 / 9',background:'#f0eee9'}}>
                {slide.image ? <img src={slide.image} alt={slide.title || `Bannière ${index+1}`} /> : <div className="media-empty"><strong>Visuel #{index+1}</strong><small className="muted">Aucune image</small></div>}
              </div>
              <div className="media-card-body" style={{display:'grid',gap:8}}>
                <strong>Bannière {index+1}</strong>
                <label className="btn btn--ghost sm" style={{display:'inline-flex',justifyContent:'center'}}>
                  {busy===`hero_slide_${index}`?'Importation…':slide.image?'Remplacer l’image':'Importer une image'}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden disabled={!!busy} onChange={e=>{handleSlideUpload(index,e.target.files?.[0]);e.target.value='';}}/>
                </label>
                <input aria-label="Petit titre" placeholder="Petit titre (facultatif)" value={slide.kicker||''} onChange={e=>patchSlide(index,{kicker:e.target.value})}/>
                <input aria-label="Titre de la bannière" placeholder="Titre principal" value={slide.title||''} onChange={e=>patchSlide(index,{title:e.target.value})}/>
                <textarea aria-label="Description de la bannière" placeholder="Description (facultative)" rows={2} value={slide.subtitle||''} onChange={e=>patchSlide(index,{subtitle:e.target.value})}/>
                <input aria-label="Texte du bouton" placeholder="Texte du bouton" value={slide.buttonLabel||''} onChange={e=>patchSlide(index,{buttonLabel:e.target.value})}/>
                <select aria-label="Destination du bouton" value={slide.buttonTarget||'catalogue'} onChange={e=>patchSlide(index,{buttonTarget:e.target.value})}>
                  <option value="catalogue">Catalogue</option><option value="new">Nouveautés</option><option value="deals">Bons plans</option><option value="finder">Guide des pointures</option>
                </select>
                <div style={{display:'flex',gap:8,justifyContent:'space-between'}}>
                  <div style={{display:'flex',gap:6}}>
                    <button className="btn btn--ghost sm" type="button" disabled={index===0} onClick={()=>moveSlide(index,-1)}>↑</button>
                    <button className="btn btn--ghost sm" type="button" disabled={index===slides.length-1} onClick={()=>moveSlide(index,1)}>↓</button>
                  </div>
                  <button className="link-danger" type="button" onClick={()=>setConfig(c=>({...c,hero_slides:(c.hero_slides||[]).filter((_,i)=>i!==index)}))}>Supprimer</button>
                </div>
              </div>
            </article>
          ))}
        </div>
        <button className="btn btn--ghost" type="button" style={{marginTop:12}} onClick={()=>setConfig(c=>({...c,hero_slides:[...(c.hero_slides||[]),blankSlide()]}))}>+ Ajouter une bannière</button>
      </div>

      <h2>Autres images de la boutique</h2>
      <div className="media-grid">
        {slots.map((slot) => (
          <article className="float-card media-card" key={slot.key}>
            <div className="media-preview" style={{ aspectRatio: '16 / 10', background: '#f0eee9' }}>
              {config[slot.key] ? <img src={config[slot.key]} alt={slot.title} loading="lazy" /> : <div className="media-empty"><strong>Visuel par défaut</strong><small className="muted">Aucune image personnalisée</small></div>}
            </div>
            <div className="media-card-body">
              <strong>{slot.title}</strong><small>{slot.hint}</small>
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
