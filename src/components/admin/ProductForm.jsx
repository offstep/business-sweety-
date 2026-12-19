import { useState } from 'react';
import Img from '../Img.jsx';
import { sb } from '../../lib/supabase.js';
import { slugify } from '../../lib/helpers.js';
import { uploadImage } from '../../lib/storage.js';
import { IMAGE_PROFILES, inspectImageFile, imageFitWarning } from '../../lib/image-guidelines.js';
import MediaAssetField from '../../pages/admin/MediaAssetField.jsx';

export default function ProductForm({ product, categories, images = [], onSaved, onChanged, onDeleted }) {
  const p = product ?? { is_active: true, price: 0 };
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(p.name ?? '');
  const [coverPreview, setCoverPreview] = useState(p.cover_image_url ?? '');
  const [coverWarning, setCoverWarning] = useState('');
  const [galleryWarnings, setGalleryWarnings] = useState([]);
  const imageWarnings = [coverWarning, ...galleryWarnings].filter(Boolean);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (imageWarnings.length && !window.confirm(`Certaines images risquent de mal remplir leur cadre :\n\n${imageWarnings.join('\n\n')}\n\nContinuer quand même ?`)) return;
    const fd = new FormData(form);
    setErr(''); setBusy(true);
    try {
      const name = String(fd.get('name') || '').trim();
      const price = Number.parseInt(fd.get('price'), 10);
      if (!name) throw new Error('Le nom est obligatoire.');
      if (!Number.isInteger(price) || price < 0) throw new Error('Prix invalide.');
      const fields = {
        name, description: String(fd.get('description') || '').trim() || null, price,
        category_id: fd.get('category_id') || null,
        video_url: String(fd.get('video_url') || '').trim() || null,
        is_active: fd.get('is_active') === 'on',
        is_popular: fd.get('is_popular') === 'on',
      };
      let productId = product?.id;
      if (productId) {
        const { error } = await sb.from('products').update(fields).eq('id', productId);
        if (error) throw error;
      } else {
        let slug = slugify(name);
        let res = await sb.from('products').insert({ ...fields, slug }).select('id').single();
        if (res.error?.code === '23505') {
          slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
          res = await sb.from('products').insert({ ...fields, slug }).select('id').single();
        }
        if (res.error) throw res.error;
        productId = res.data.id;
      }
      const cardCover = fd.get('card_cover_image');
      if (cardCover && cardCover.size) {
        const coverUrl = await uploadImage(cardCover, `products/${productId}`);
        const { error } = await sb.from('products').update({ cover_image_url: coverUrl }).eq('id', productId);
        if (error) throw error;
      }
      const selectedCover = String(fd.get('card_cover_url') || '').trim();
      if (!cardCover?.size && selectedCover) {
        const { error } = await sb.from('products').update({ cover_image_url: selectedCover }).eq('id', productId);
        if (error) throw error;
      }
      const files = fd.getAll('images').filter((f) => f && f.size);
      const selectedGallery = fd.getAll('gallery_urls').filter(Boolean);
      if (selectedGallery.length) {
        const { count } = await sb.from('product_images').select('*', { count: 'exact', head: true }).eq('product_id', productId);
        let position = count ?? 0;
        const existingUrls = new Set(images.map(image => image.url));
        for (const url of selectedGallery) {
          if (existingUrls.has(url)) continue;
          const { error } = await sb.from('product_images').insert({ product_id: productId, url, alt: name, position: position++ });
          if (error) throw error;
          existingUrls.add(url);
        }
      }
      if (files.length) {
        const { count } = await sb.from('product_images').select('*', { count: 'exact', head: true }).eq('product_id', productId);
        let position = count ?? 0;
        for (const file of files) {
          const url = await uploadImage(file, `products/${productId}`);
          const { error } = await sb.from('product_images').insert({ product_id: productId, url, alt: name, position: position++ });
          if (error) throw error;
        }
        if (form.elements.images) form.elements.images.value = '';
      }
      onSaved(productId, !product);
    } catch (x) {
      setErr(x.message || String(x));
    } finally { setBusy(false); }
  }

  async function removeImage(id) {
    const { error } = await sb.from('product_images').delete().eq('id', id);
    if (error) setErr(error.message); else onChanged();
  }
  async function removeProduct() {
    if (!window.confirm('Supprimer ce produit définitivement ?')) return;
    const { error } = await sb.from('products').delete().eq('id', product.id);
    if (error) setErr(error.message); else onDeleted();
  }

  return (
    <>
      {err && <p className="msg msg--err">{err}</p>}
      <form className="float-card form-col admin-product-form" onSubmit={submit}>
        <label>Modèle rapide
          <select defaultValue="" onChange={(e) => { if (e.target.value) setName(e.target.value); }}>
            <option value="">Choisir un modèle…</option><option value="Adidas Campus">Adidas Campus</option><option value="Nike Shox R4">Nike Shox R4</option>
          </select>
        </label>
        <div className="admin-product-form-grid">
          <label className="admin-product-name">Nom du produit<input name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Adidas Campus" required /></label>
          <label>Prix (FCFA)<input name="price" type="number" min="0" step="1" defaultValue={p.price} required /></label>
          <label>Catégorie
            <select name="category_id" defaultValue={p.category_id ?? ''}><option value="">Sans catégorie</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </label>
        </div>
        <details className="admin-fold admin-fold--section">
          <summary><span><strong>Description et informations</strong><small>Texte de présentation et lien vidéo facultatif</small></span><span className="admin-fold-chevron">Modifier</span></summary>
          <div className="admin-fold-body">
            <label>Description<textarea name="description" rows={4} defaultValue={p.description ?? ''} /></label>
            <label>Vidéo (lien, facultatif)<input name="video_url" type="url" defaultValue={p.video_url ?? ''} /></label>
          </div>
        </details>
        <details className="admin-fold admin-fold--section">
          <summary><span><strong>Images du produit</strong><small>Photo de couverture et galerie</small></span><span className="admin-fold-chevron">Ajouter</span></summary>
          <div className="admin-fold-body">
            <MediaAssetField name="card_cover_url" label="Choisir une couverture dans la médiathèque" defaultValue={p.cover_image_url || ''} />
            <label>Image de couverture de la carte produit<input name="card_cover_image" type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; setCoverPreview(URL.createObjectURL(file)); try { const dimensions = await inspectImageFile(file); const warning = imageFitWarning(file.name, dimensions, IMAGE_PROFILES.product); setCoverWarning(warning); } catch (error) { setErr(error.message); } }} /></label>
            {coverPreview && <div className="admin-cover-preview"><Img src={coverPreview} ratio="img-frame--square" alt="Aperçu de la couverture de la carte" /><small className="muted">Aperçu de la carte produit</small></div>}
            <MediaAssetField name="gallery_urls" label="Ajouter plusieurs images depuis la médiathèque" multiple defaultValue={[]} />
            <label>Ajouter des photos à la galerie<input name="images" type="file" accept="image/*" multiple onChange={async (e) => { const files = Array.from(e.target.files || []); const warnings = []; for (const file of files) { try { const dimensions = await inspectImageFile(file); const warning = imageFitWarning(file.name, dimensions, IMAGE_PROFILES.product); if (warning) warnings.push(warning); } catch (error) { warnings.push(error.message); } } setGalleryWarnings(warnings); }} /></label>
            <p className="muted image-guideline-note">Formats portrait, carré et paysage acceptés. Les dimensions atypiques déclenchent une alerte, sans bloquer l’import.</p>
            {imageWarnings.length > 0 && <div className="msg msg--warning" role="status"><strong>Vérifie le cadrage avant l’enregistrement</strong><ul>{imageWarnings.map((warning) => <li key={warning}>{warning}</li>)}</ul></div>}
          </div>
        </details>
        <div className="admin-product-flags">
          <label className="check"><input name="is_active" type="checkbox" defaultChecked={p.is_active} /> Visible dans la boutique</label>
          <label className="check"><input name="is_popular" type="checkbox" defaultChecked={!!p.is_popular} /> Produit populaire</label>
        </div>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer le produit'}</button>
      </form>
      {product && <>
        <h2>Galerie</h2>
        <div className="grid grid--thumbs">
          {images.map((im) => <div key={im.id} className="float-card thumb"><Img src={im.url} ratio="img-frame--square" alt={im.alt ?? ''} /><div style={{ padding: 8, textAlign: 'center' }}><button type="button" className="link-danger" onClick={() => removeImage(im.id)}>Retirer</button></div></div>)}
          {!images.length && <p className="muted">Aucune photo pour le moment.</p>}
        </div>
        <button className="link-danger" onClick={removeProduct}>Supprimer ce produit</button>
      </>}
    </>
  );
}