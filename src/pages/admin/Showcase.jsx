import { useEffect, useMemo, useState } from 'react';
import { sb } from '../../lib/supabase.js';

const blankSlide = () => ({ id: crypto.randomUUID(), title: '', kicker: '', subtitle: '', image: '', videoUrl: '', productId: '' });
const blankGallery = () => ({ id: crypto.randomUUID(), title: '', src: '', video: '', productId: '' });

async function uploadAsset(file, folder) {
  if (!file) return '';
  const video = file.type.startsWith('video/');
  const limit = video ? 100 * 1024 * 1024 : 12 * 1024 * 1024;
  if ((!video && !file.type.startsWith('image/')) || file.size > limit) throw new Error(video ? 'Vidéo invalide ou supérieure à 100 Mo.' : 'Image invalide ou supérieure à 12 Mo.');
  const ext = (file.name.split('.').pop() || (video ? 'mp4' : 'jpg')).toLowerCase().replace(/[^a-z0-9]/g, '') || (video ? 'mp4' : 'jpg');
  const path = 'storefront/' + folder + '/' + crypto.randomUUID() + '.' + ext;
  const { error } = await sb.storage.from('media').upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false });
  if (error) throw error;
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}


async function loadReusableAssets() {
  const found = [];
  const walk = async (prefix = '', depth = 0) => {
    if (depth > 5 || found.length >= 1500) return;
    const { data, error } = await sb.storage.from('media').list(prefix, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });
    if (error) throw error;
    for (const row of data || []) {
      if (!row.name || row.name === '.emptyFolderPlaceholder') continue;
      const path = prefix ? prefix + '/' + row.name : row.name;
      const mime = row.metadata?.mimetype || row.metadata?.mimeType || '';
      const isVideo = mime.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv)$/i.test(row.name);
      const isImage = mime.startsWith('image/') || /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(row.name);
      if (!isVideo && !isImage && !row.id && !row.metadata) await walk(path, depth + 1);
      else if (isVideo || isImage) {
        const { data: urlData } = sb.storage.from('media').getPublicUrl(path);
        found.push({ path, url: urlData.publicUrl, type: isVideo ? 'video' : 'image', name: row.name });
      }
    }
  };
  await walk();
  return found;
}

function AssetPreview({ image, video, label }) {
  if (video) return <video className="showcase-preview" src={video} controls playsInline preload="metadata" aria-label={label || 'Aperçu vidéo'} />;
  if (image) return <img className="showcase-preview" src={image} alt={label || ''} />;
  return <div className="showcase-empty">Aucun média ajouté</div>;
}

function ProductPicker({ title, help, max, value, onChange, options }) {
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : value.length < max ? [...value, id] : value);
  return (
    <section className="showcase-section">
      <div className="showcase-section-title"><div><h2>{title}</h2><p className="muted">{help} {value.length}/{max} choisis. L’ordre de sélection est l’ordre d’affichage.</p></div></div>
      {options.map((p) => (
        <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0' }}>
          <input type="checkbox" style={{ width: 20, height: 20, flex: 'none' }} checked={value.includes(p.id)} disabled={!value.includes(p.id) && value.length >= max} onChange={() => toggle(p.id)} />
          {p.cover_image_url && <img src={p.cover_image_url} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8 }} />}
          <span>{value.includes(p.id) ? (value.indexOf(p.id) + 1) + '. ' : ''}{p.label}</span>
        </label>
      ))}
    </section>
  );
}

export default function Showcase() {
  const [products, setProducts] = useState([]);
  const [assets, setAssets] = useState([]);
  const [baseConfig, setBaseConfig] = useState({});
  const [slides, setSlides] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [ring, setRing] = useState([]);
  const [homeProducts, setHomeProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [visuals, catalog] = await Promise.all([
          sb.from('storefront_visuals').select('config').eq('id', 'home').maybeSingle(),
          sb.from('products').select('id,name,price,cover_image_url,is_active').eq('is_active', true).order('name'),
        ]);
        if (visuals.error) throw visuals.error;
        if (catalog.error) throw catalog.error;
        if (!alive) return;
        const config = visuals.data?.config || {};
        setBaseConfig(config);
        setProducts(catalog.data || []);
        setSlides(Array.isArray(config.hero_slides) ? config.hero_slides.map((s) => ({ ...blankSlide(), ...s, id: s.id || crypto.randomUUID() })) : []);
        setGallery(Array.isArray(config.gallery) ? config.gallery.map((g) => ({ ...blankGallery(), ...g, id: g.id || crypto.randomUUID() })) : []);
        const activeIds = new Set((catalog.data || []).map((p) => p.id));
        setRing((config.ring_products || []).filter((id) => activeIds.has(id)));
        setHomeProducts((config.home_products || []).filter((id) => activeIds.has(id)));
      } catch (e) {
        if (alive) setError(e.message || 'Impossible de charger les données de la vitrine.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => { loadReusableAssets().then(setAssets).catch(() => {}); }, []);

  const productOptions = useMemo(() => products.map((p) => ({ ...p, label: p.name + ' · ' + Number(p.price || 0).toLocaleString('fr-FR') + ' FCFA' })), [products]);

  async function setMedia(kind, index, file, field) {
    if (!file) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const folder = kind === 'slide' ? 'banners' : 'gallery';
      const url = await uploadAsset(file, folder);
      loadReusableAssets().then(setAssets).catch(() => {});
      if (kind === 'slide') setSlides((current) => current.map((item, i) => i === index ? { ...item, [field]: url, ...(field === 'image' ? { videoUrl: '' } : { image: '' }) } : item));
      else setGallery((current) => current.map((item, i) => i === index ? { ...item, [field]: url, ...(field === 'src' ? { video: '' } : { src: '' }) } : item));
      setNotice('Média importé. Pense à enregistrer la vitrine pour le publier.');
    } catch (e) {
      setError(e.message || 'Échec de l’importation.');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    setBusy(true); setError(''); setNotice('');
    try {
      const payload = {
        ...baseConfig,
        hero_slides: slides.filter((s) => s.image || s.videoUrl).map(({ id, title, kicker, subtitle, image, videoUrl, productId }) => ({ id, title, kicker, subtitle, image, videoUrl, productId: productId || '' })),
        gallery: gallery.filter((g) => g.src || g.video).map(({ id, title, src, video, productId }) => ({ id, title, src, video, productId: productId || '' })),
        ring_products: ring,
        home_products: homeProducts,
      };
      const { error: saveError } = await sb.from('storefront_visuals').upsert({ id: 'home', config: payload, updated_at: new Date().toISOString() }, { onConflict: 'id' });
      if (saveError) throw saveError;
      setBaseConfig(payload);
      setNotice('Vitrine enregistrée. Les changements sont maintenant publiés sur la boutique.');
    } catch (e) {
      setError(e.message || 'Impossible d’enregistrer la vitrine.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="empty">Chargement de la vitrine…</p>;

  return (
    <div className="showcase-admin">
      <div className="showcase-head">
        <div><span className="showcase-kicker">CONTENU DE LA BOUTIQUE</span><h1>Vitrine & bannières</h1><p className="muted">Choisis les visuels, les vidéos et les produits affichés sur l’accueil.</p></div>
        <button className="btn" type="button" onClick={save} disabled={busy}>{busy ? 'Enregistrement…' : 'Publier les changements'}</button>
      </div>
      {notice && <p className="msg msg--ok" role="status">{notice}</p>}
      {error && <p className="msg msg--err" role="alert">{error}</p>}
      <section className="showcase-section">
        <div className="showcase-section-title"><div><h2>Bannières principales</h2><p className="muted">Ajoute des images ou des vidéos au carrousel situé en haut de la boutique. Tu peux relier chaque bannière à un produit.</p></div><button className="btn btn--ghost" type="button" onClick={() => setSlides((v) => [...v, blankSlide()])}>＋ Ajouter une bannière</button></div>
        {slides.length === 0 && <p className="showcase-empty">Aucune bannière personnalisée. Ajoute ton premier visuel.</p>}
        {slides.map((slide, index) => (
          <article className="showcase-card" key={slide.id}>
            <div className="showcase-card-top"><strong>Bannière {index + 1}</strong><div className="inline-actions"><button className="btn btn--ghost sm" type="button" disabled={index === 0} onClick={() => setSlides((v) => { const n=[...v]; [n[index-1],n[index]]=[n[index],n[index-1]]; return n; })} aria-label="Monter la bannière">↑</button><button className="btn btn--ghost sm" type="button" disabled={index === slides.length-1} onClick={() => setSlides((v) => { const n=[...v]; [n[index+1],n[index]]=[n[index],n[index+1]]; return n; })} aria-label="Descendre la bannière">↓</button><button className="link-danger" type="button" onClick={() => setSlides((v) => v.filter((_, i) => i !== index))}>Supprimer</button></div></div>
            <AssetPreview image={slide.image} video={slide.videoUrl} label={slide.title} />
            <div className="showcase-fields">
              <label>Titre<input value={slide.title || ''} onChange={(e) => setSlides((v) => v.map((x, i) => i === index ? { ...x, title: e.target.value } : x))} placeholder="Nouvelle collection" /></label>
              <label>Petit surtitre<input value={slide.kicker || ''} onChange={(e) => setSlides((v) => v.map((x, i) => i === index ? { ...x, kicker: e.target.value } : x))} placeholder="SWEETY · NOUVEAUTÉS" /></label>
              <label>Sous-titre<input value={slide.subtitle || ''} onChange={(e) => setSlides((v) => v.map((x, i) => i === index ? { ...x, subtitle: e.target.value } : x))} placeholder="Découvre les modèles du moment" /></label>
              <label>Image de bannière<input type="file" accept="image/*" disabled={busy} onChange={(e) => setMedia('slide', index, e.target.files?.[0], 'image')} /></label>
              <label>Vidéo de bannière<input type="file" accept="video/mp4,video/webm,video/quicktime" disabled={busy} onChange={(e) => setMedia('slide', index, e.target.files?.[0], 'videoUrl')} /></label>
              <label>Réutiliser une image de la médiathèque<select value="" onChange={(e) => { const asset = assets.find((a) => a.url === e.target.value && a.type === 'image'); if (asset) setSlides((v) => v.map((x, i) => i === index ? { ...x, image: asset.url, videoUrl: '' } : x)); }}><option value="">Choisir une image déjà importée…</option>{assets.filter((a) => a.type === 'image').map((a) => <option key={a.path} value={a.url}>{a.path}</option>)}</select></label>
              <label>Réutiliser une vidéo de la médiathèque<select value="" onChange={(e) => { const asset = assets.find((a) => a.url === e.target.value && a.type === 'video'); if (asset) setSlides((v) => v.map((x, i) => i === index ? { ...x, videoUrl: asset.url, image: '' } : x)); }}><option value="">Choisir une vidéo déjà importée…</option>{assets.filter((a) => a.type === 'video').map((a) => <option key={a.path} value={a.url}>{a.path}</option>)}</select></label>
              <label>Produit associé<select value={slide.productId || ''} onChange={(e) => setSlides((v) => v.map((x, i) => i === index ? { ...x, productId: e.target.value } : x))}><option value="">Aucun produit</option>{productOptions.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
            </div>
          </article>
        ))}
      </section>
      <section className="showcase-section">
        <div className="showcase-section-title"><div><h2>Inspirations</h2><p className="muted">Ajoute une image ou une vidéo, attache un produit, puis publie. Elle apparaît dans la section Inspirations de l’accueil.</p></div><button className="btn btn--ghost" type="button" onClick={() => setGallery((v) => [...v, blankGallery()])}>＋ Ajouter un média</button></div>
        {gallery.length === 0 && <p className="showcase-empty">Aucun média complémentaire. Tu peux ajouter des photos ou des vidéos.</p>}
        <div className="showcase-gallery-admin">
          {gallery.map((item, index) => (
            <article className="showcase-card" key={item.id}>
              <div className="showcase-card-top"><strong>Média {index + 1}</strong><button className="link-danger" type="button" onClick={() => setGallery((v) => v.filter((_, i) => i !== index))}>Supprimer</button></div>
              <AssetPreview image={item.src} video={item.video} label={item.title} />
              <label>Titre<input value={item.title || ''} onChange={(e) => setGallery((v) => v.map((x, i) => i === index ? { ...x, title: e.target.value } : x))} placeholder="Nom du visuel" /></label>
              <label>Importer une image<input type="file" accept="image/*" disabled={busy} onChange={(e) => setMedia('gallery', index, e.target.files?.[0], 'src')} /></label>
              <label>Importer une vidéo<input type="file" accept="video/mp4,video/webm,video/quicktime" disabled={busy} onChange={(e) => setMedia('gallery', index, e.target.files?.[0], 'video')} /></label>
              <label>Produit associé<select value={item.productId || ''} onChange={(e) => setGallery((v) => v.map((x, i) => i === index ? { ...x, productId: e.target.value } : x))}><option value="">Aucun produit</option>{productOptions.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>
            </article>
          ))}
        </div>
      </section>
      <ProductPicker title="Collection 3D" help="Choisis au moins 3 produits (sinon sélection automatique)." max={8} value={ring} onChange={setRing} options={productOptions} />
      <ProductPicker title="Catalogue de l’accueil" help="Sans choix, les 6 plus récents s’affichent." max={6} value={homeProducts} onChange={setHomeProducts} options={productOptions} />
      <div className="showcase-save-bottom"><button className="btn" type="button" onClick={save} disabled={busy}>{busy ? 'Enregistrement…' : 'Publier les changements'}</button></div>
    </div>
  );
}
