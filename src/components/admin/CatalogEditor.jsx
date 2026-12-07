import { useEffect, useState } from 'react';
import Img from '../Img.jsx';
import { sb } from '../../lib/supabase.js';
import { fcfa } from '../../lib/helpers.js';
import { uploadImage } from '../../lib/storage.js';
import SockTemplateManager from './SockTemplateManager.jsx';

const text = (fd, k) => String(fd.get(k) || '').trim();

function VariantSizeMatrix({ productId, optionTypes }) {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const colors = optionTypes.find(t => t.name.toLowerCase().includes('couleur'))?.option_values || [];
  const sizes = optionTypes.find(t => t.name.toLowerCase().includes('pointure'))?.option_values || [];
  useEffect(() => {
    let alive = true;
    sb.from('product_variant_size_availability').select('color_value_id,size_value_id,is_available').eq('product_id', productId)
      .then(({data,error:e}) => { if (!alive) return; if(e) setError(e.message); setRows(data||[]); });
    return () => { alive = false; };
  }, [productId, optionTypes]);
  async function toggle(color, size, available) {
    const key = color.id + ':' + size.id;
    setBusy(key); setError('');
    const { error:e } = await sb.from('product_variant_size_availability').upsert({
      product_id: productId, color_value_id: color.id, size_value_id: size.id, is_available: available, updated_at: new Date().toISOString()
    }, { onConflict: 'color_value_id,size_value_id' });
    if (e) setError(e.message);
    else setRows(current => {
      const found = current.some(x => x.color_value_id===color.id && x.size_value_id===size.id);
      return found ? current.map(x => x.color_value_id===color.id && x.size_value_id===size.id ? {...x,is_available:available} : x)
        : [...current,{color_value_id:color.id,size_value_id:size.id,is_available:available}];
    });
    setBusy('');
  }
  if (!colors.length || !sizes.length) return null;
  return <section className="float-card block sb-variant-matrix">
    <h3>Disponibilité des pointures par couleur</h3>
    <p className="muted">Coche uniquement les pointures réellement disponibles pour chaque couleur. Une couleur peut avoir des pointures différentes des autres.</p>
    {error && <p className="msg msg--err">{error}</p>}
    {colors.map(color => <div className="sb-variant-matrix-color" key={color.id}>
      <strong>{color.label}</strong>
      <div className="sb-variant-matrix-sizes">{sizes.map(size => {
        const row = rows.find(x => x.color_value_id===color.id && x.size_value_id===size.id);
        const available = row ? row.is_available : size.is_available !== false;
        const key = color.id+':'+size.id;
        return <label className="check" key={size.id}>
          <input type="checkbox" checked={available} disabled={busy===key || size.is_available===false}
            onChange={e=>toggle(color,size,e.target.checked)} />
          {size.label}
        </label>;
      })}</div>
    </div>)}
  </section>;
}


function ColorVariantManager({ productId, images, type, onChange }) {
  const [drafts, setDrafts] = useState({});
  const [label, setLabel] = useState('');
  const [hex, setHex] = useState('#252525');
  const [imageIds, setImageIds] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const values = type?.option_values || [];
  const draft = value => drafts[value.id] || {
    label: value.label || '', color_hex: value.color_hex || '#252525',
    image_ids: (value.image_ids?.length ? value.image_ids : value.image_id ? [value.image_id] : []).map(String),
  };
  const patch = (id, changes) => setDrafts(current => ({ ...current, [id]: { ...draft(values.find(v => v.id === id)), ...changes } }));
  const toggleImage = (selected, id) => selected.includes(String(id)) ? selected.filter(x => x !== String(id)) : [...selected, String(id)];
  async function save(value) {
    const next = draft(value);
    if (!next.label.trim()) return setError('Le nom de la couleur est obligatoire.');
    const ids = next.image_ids.filter(id => images.some(image => String(image.id) === id));
    if (!ids.length) return setError('Sélectionne au moins une photo pour cette couleur.');
    setBusy(value.id); setError('');
    const { error: saveError } = await sb.from('option_values').update({
      label: next.label.trim(), color_hex: /^#[0-9a-f]{6}$/i.test(next.color_hex) ? next.color_hex : null,
      image_ids: ids, image_id: ids[0],
    }).eq('id', value.id);
    if (saveError) setError(saveError.message);
    else { setDrafts(current => { const copy = { ...current }; delete copy[value.id]; return copy; }); onChange(); }
    setBusy('');
  }
  async function create() {
    if (!label.trim()) return setError('Donne un nom à cette couleur.');
    const ids = imageIds.filter(id => images.some(image => String(image.id) === id));
    if (!ids.length) return setError('Choisis au moins une photo pour cette couleur.');
    setBusy('new'); setError('');
    try {
      let colorType = type;
      if (!colorType) {
        const created = await sb.from('option_types').insert({ product_id: productId, name: 'Couleur', kind: 'color', position: 1 }).select('id').single();
        if (created.error) throw created.error;
        colorType = { id: created.data.id };
      }
      const { error: insertError } = await sb.from('option_values').insert({
        option_type_id: colorType.id, label: label.trim(),
        color_hex: /^#[0-9a-f]{6}$/i.test(hex) ? hex : null, image_ids: ids, image_id: ids[0], is_available: true,
      });
      if (insertError) throw insertError;
      setLabel(''); setHex('#252525'); setImageIds([]); onChange();
    } catch (e) { setError(e.message || String(e)); }
    setBusy('');
  }
  const photoChoices = (selected, onToggle) => <div className="sb-color-photo-grid">
    {images.map((image, index) => {
      const active = selected.includes(String(image.id));
      return <button type="button" key={image.id} className={'sb-color-photo-choice ' + (active ? 'selected' : '')}
        aria-pressed={active} onClick={() => onToggle(image.id)}>
        <Img src={image.url} ratio="img-frame--square" alt={image.alt || 'Photo ' + (index + 1)} />
        <span>{active ? '✓ Photo ' + (index + 1) + ' sélectionnée' : 'Ajouter photo ' + (index + 1)}</span>
      </button>;
    })}
  </div>;
  return <section className="sb-color-manager">
    <div className="sb-color-manager-head">
      <div><h3>Couleurs et photos associées</h3><p className="muted">Associe plusieurs photos à chaque couleur. Elles seront présentées dans la galerie du produit.</p></div>
      <span className="sb-color-count">{values.length} couleur{values.length > 1 ? 's' : ''}</span>
    </div>
    {error && <p className="msg msg--err">{error}</p>}
    {values.length > 0 ? <div className="sb-color-list">
      {values.map(value => {
        const current = draft(value);
        const selectedImages = current.image_ids.map(id => images.find(image => String(image.id) === id)).filter(Boolean);
        return <article className="sb-color-item" key={value.id}>
          <div className="sb-color-item-top">
            <div className="sb-color-current-photo">{selectedImages[0] ? <Img src={selectedImages[0].url} ratio="img-frame--square" alt={current.label} /> : <span>Photos à choisir</span>}</div>
            <div className="sb-color-fields">
              <label>Nom de la couleur<input value={current.label} onChange={e => patch(value.id, { label: e.target.value })} placeholder="Ex. Blanc / Rose" /></label>
              <label className="sb-color-hex">Teinte indicative<input type="color" value={current.color_hex || '#252525'} onChange={e => patch(value.id, { color_hex: e.target.value })} /></label>
              <small className="muted">{selectedImages.length} photo{selectedImages.length > 1 ? 's' : ''} sélectionnée{selectedImages.length > 1 ? 's' : ''}</small>
            </div>
          </div>
          <div className="sb-color-photo-title">Sélectionner plusieurs photos pour cette couleur</div>
          {photoChoices(current.image_ids, id => patch(value.id, { image_ids: toggleImage(current.image_ids, id) }))}
          <div className="sb-color-item-actions">
            <span className="muted">{selectedImages.length ? selectedImages.map(image => image.alt || 'Photo').join(' · ') : 'Aucune photo associée'}</span>
            <button type="button" className="btn btn--ghost sm" disabled={busy === value.id || !current.image_ids.length} onClick={() => save(value)}>
              {busy === value.id ? 'Enregistrement…' : 'Enregistrer cette couleur'}
            </button>
          </div>
        </article>;
      })}
    </div> : <p className="sb-color-empty">Aucune couleur configurée. Ajoute la première couleur ci-dessous.</p>}
    <article className="sb-color-create">
      <div><strong>Ajouter une nouvelle couleur</strong><p className="muted">Sélectionne une ou plusieurs photos, puis indique le nom et la teinte.</p></div>
      <div className="sb-color-create-fields">
        <label>Nom<input value={label} onChange={e => setLabel(e.target.value)} placeholder="Ex. Noir / Blanc" /></label>
        <label className="sb-color-hex">Teinte<input type="color" value={hex} onChange={e => setHex(e.target.value)} /></label>
      </div>
      {photoChoices(imageIds, id => setImageIds(current => toggleImage(current, id)))}
      {!images.length && <p className="muted">Ajoute d’abord les photos dans la galerie du produit.</p>}
      <button type="button" className="btn" disabled={busy === 'new' || !images.length} onClick={create}>{busy === 'new' ? 'Ajout…' : 'Ajouter cette couleur'}</button>
    </article>
  </section>;
}

export default function CatalogEditor({ productId, images, optionTypes, supplements, onChange }) {
  const [err, setErr] = useState('');
  const fail = (x) => setErr(x?.message || String(x));
  const check = (error) => { if (error) throw error; };

  // Soumission d'un petit formulaire : valide, écrit dans Supabase, vide le formulaire, recharge.
  const submit = (fn) => async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setErr('');
    try { await fn(new FormData(form)); form.reset(); onChange(); } catch (x) { fail(x); }
  };
  const remove = (table, id) => async () => {
    setErr('');
    try { check((await sb.from(table).delete().eq('id', id)).error); onChange(); } catch (x) { fail(x); }
  };

  // ---------- Variantes ----------
  const addOptionType = submit(async (fd) => {
    const name = text(fd, 'name');
    if (!name) throw new Error('Le nom de la variante est obligatoire.');
    const kind = ['color', 'button', 'select'].includes(text(fd, 'kind')) ? text(fd, 'kind') : 'button';
    check((await sb.from('option_types').insert({ product_id: productId, name, kind })).error);
  });
  const addOptionValue = (typeId) => submit(async (fd) => {
    const label = text(fd, 'label');
    if (!label) throw new Error('Le nom de la valeur est obligatoire.');
    const color = text(fd, 'color_hex');
    check((await sb.from('option_values').insert({
      option_type_id: typeId, label,
      color_hex: /^#[0-9a-f]{6}$/i.test(color) ? color : null,
      image_id: text(fd, 'image_id') || null, // photo affichée quand le client choisit cette valeur
    })).error);
  });

  const toggleAvailability = (value) => async (e) => {
    const is_available = e.target.checked;
    setErr('');
    try {
      check((await sb.from('option_values').update({ is_available }).eq('id', value.id)).error);
      onChange();
    } catch (x) { fail(x); }
  };

  const addColor = submit(async (fd) => {
    const label = text(fd, 'color_label');
    const color_hex = text(fd, 'color_hex');
    const imageId = text(fd, 'image_id');
    if (!label) throw new Error('Le nom de la couleur est obligatoire.');
    if (!imageId || !images.some((im) => String(im.id) === imageId)) {
      throw new Error('Choisis une photo déjà présente dans la galerie de ce produit.');
    }
    const { data: types, error: typesError } = await sb.from('option_types').select('id,name').eq('product_id', productId);
    check(typesError);
    let type = (types || []).find((t) => t.name.toLowerCase().includes('couleur'));
    if (!type) {
      const created = await sb.from('option_types').insert({ product_id: productId, name: 'Couleur', kind: 'color', position: 1 }).select('id').single();
      check(created.error);
      type = created.data;
    } else {
      check((await sb.from('option_types').update({ kind: 'color' }).eq('id', type.id)).error);
    }
    check((await sb.from('option_values').insert({
      option_type_id: type.id, label,
      color_hex: /^#[0-9a-f]{6}$/i.test(color_hex) ? color_hex : null,
      image_id: imageId, is_available: true,
    })).error);
  });

  // ---------- Suppléments ----------
  const addSupplement = submit(async (fd) => {
    const name = text(fd, 'name');
    const price = Number.parseInt(fd.get('price'), 10);
    if (!name) throw new Error('Le nom du supplément est obligatoire.');
    if (!Number.isInteger(price) || price < 0) throw new Error('Prix du supplément invalide.');
    const image_url = await uploadImage(fd.get('image'), 'supplements', 'product');
    check((await sb.from('supplements').insert({
      product_id: productId, name, price, image_url,
      description: text(fd, 'description') || null,
      is_required: fd.get('is_required') === 'on',
    })).error);
  });
  const addSupplementOption = (supId) => submit(async (fd) => {
    const name = text(fd, 'name');
    const values = text(fd, 'values').split(',').map((v) => v.trim()).filter(Boolean);
    if (!name || !values.length) throw new Error('Indique un nom et au moins une valeur (séparées par des virgules).');
    check((await sb.from('supplement_option_types').insert({ supplement_id: supId, name, values })).error);
  });

  return (
    <section id="catalogue">
      {err && <p className="msg msg--err">{err}</p>}
      <details className="admin-fold admin-fold--section">
        <summary><span><strong>Variantes et pointures</strong><small>Tailles, modèles et disponibilité par couleur</small></span><span className="admin-fold-chevron">Gérer</span></summary>
        <div className="admin-fold-body">
      <h2>Variantes</h2>
      <p className="muted">Couleur, taille, marque, modèle, matière… Pour une couleur, associe une photo : elle s'affichera quand le client la choisit.</p>

      {optionTypes.filter((t) => !(t.kind === 'color' || t.name.toLowerCase().includes('couleur'))).map((t) => (
        <div key={t.id} className="float-card block">
          <div className="head">
            <strong>{t.name} <small className="muted">({t.kind === 'color' ? 'couleurs' : t.kind === 'select' ? 'menu' : 'boutons'})</small></strong>
            <button className="link-danger" onClick={remove('option_types', t.id)}>Supprimer la variante</button>
          </div>
          <ul className="chips">
            {(t.option_values ?? []).map((v) => {
              const im = images.find((i) => i.id === v.image_id);
              return (
                <li key={v.id} className="chip">
                  {v.color_hex && <i className="dot" style={{ background: v.color_hex }} />}
                  {im && <span className="mini"><Img src={im.url} ratio="img-frame--square" alt={v.label} /></span>}
                  {v.label}
                  {t.name.toLowerCase().includes('pointure') && <label className="check" style={{display:'inline-flex',gap:6,marginLeft:8,fontSize:12}}><input type="checkbox" checked={v.is_available !== false} onChange={toggleAvailability(v)} /> Proposée</label>}
                  <button className="link-danger" onClick={remove('option_values', v.id)} aria-label={`Retirer ${v.label}`}>×</button>
                </li>
              );
            })}
          </ul>
          <form className="form-inline" onSubmit={addOptionValue(t.id)}>
            <input name="label" placeholder={t.kind === 'color' ? 'Ex. Noir' : 'Ex. 42'} required />
            {t.kind === 'color' && <input name="color_hex" type="color" defaultValue="#000000" aria-label="Couleur" />}
            {t.kind === 'color' && (
              <select name="image_id" defaultValue="">
                <option value="">Photo liée (aucune)</option>
                {images.map((im, i) => <option key={im.id} value={im.id}>Photo {i + 1}</option>)}
              </select>
            )}
            <button className="btn btn--ghost" type="submit">Ajouter</button>
          </form>
        </div>
      ))}

      <form className="float-card form-inline block" onSubmit={addOptionType}>
        <input name="name" placeholder="Nouvelle variante (Couleur, Taille…)" required />
        <select name="kind" defaultValue="button">
          <option value="color">Couleurs</option><option value="button">Boutons</option><option value="select">Menu déroulant</option>
        </select>
        <button className="btn" type="submit">Créer</button>
      </form>

      <VariantSizeMatrix productId={productId} optionTypes={optionTypes} />

        </div>
      </details>

      <details className="admin-fold admin-fold--section">
        <summary><span><strong>Couleurs et photos</strong><small>Associer chaque couleur à ses photos de référence</small></span><span className="admin-fold-count">{optionTypes.find(t => t.kind === 'color' || t.name.toLowerCase().includes('couleur'))?.option_values?.length || 0} couleur(s)</span></summary>
        <ColorVariantManager productId={productId} images={images} type={optionTypes.find(t => t.kind === 'color' || t.name.toLowerCase().includes('couleur')) || null} onChange={onChange} />
      </details>

      <details className="admin-fold admin-fold--section">
        <summary><span><strong>Modèles réutilisables</strong><small>Gérer les modèles de suppléments partagés</small></span><span className="admin-fold-chevron">Ouvrir</span></summary>
        <SockTemplateManager />
      </details>

      <section className="admin-supplements">
        <div className="admin-supplements-heading">
          <div><h2>Suppléments</h2><p className="muted">Accessoires proposés avec ce produit. Ouvre uniquement celui que tu souhaites modifier.</p></div>
          <span className="admin-fold-count">{supplements.length} enregistré(s)</span>
        </div>

        {supplements.map((s) => (
          <details key={s.id} className="admin-fold admin-fold--supplement">
            <summary>
              <span className="admin-supplement-summary">
                <span className="admin-supplement-thumb"><Img src={s.image_url} ratio="img-frame--square" alt={s.name} /></span>
                <span className="admin-supplement-title"><strong>{s.name}</strong><small>{fcfa(s.price)} · {s.is_required ? 'Obligatoire' : 'Facultatif'} · {(s.supplement_option_types || []).length} option(s)</small></span>
              </span>
              <span className="admin-fold-chevron">Gérer</span>
            </summary>
            <div className="admin-fold-body">
              <div className="admin-fold-actions"><span className="muted">Options proposées au client</span><button type="button" className="link-danger" onClick={remove('supplements', s.id)}>Supprimer ce supplément</button></div>
              {(s.supplement_option_types ?? []).length ? <div className="admin-supplement-options">
                {(s.supplement_option_types ?? []).map((o) => (
                  <div key={o.id} className="admin-supplement-option">
                    <span><strong>{o.name}</strong><small>{(o.values || []).join(' · ')}</small></span>
                    <button type="button" className="link-danger" onClick={remove('supplement_option_types', o.id)} aria-label={`Retirer ${o.name}`}>×</button>
                  </div>
                ))}
              </div> : <p className="muted admin-supplement-empty">Aucune option ajoutée pour le moment.</p>}
              <form className="admin-supplement-add-option" onSubmit={addSupplementOption(s.id)}>
                <label>Nom de l'option<input name="name" placeholder="Ex. Couleur, marque, taille…" required /></label>
                <label>Valeurs disponibles<input name="values" placeholder="Ex. Noir, Blanc, Beige" required /></label>
                <button className="btn btn--ghost" type="submit">Ajouter une option</button>
              </form>
            </div>
          </details>
        ))}

        <details className="admin-fold admin-fold--new-supplement">
          <summary><span><strong>+ Ajouter un supplément</strong><small>Créer un nouvel accessoire pour ce produit</small></span><span className="admin-fold-chevron">Nouveau</span></summary>
          <form className="admin-fold-body form-col" onSubmit={addSupplement}>
            <div className="two">
              <label>Nom<input name="name" placeholder="Ex. Chaussettes" required /></label>
              <label>Prix (FCFA)<input name="price" type="number" min="0" step="1" defaultValue="0" required /></label>
            </div>
            <label>Description<input name="description" placeholder="Description courte (facultatif)" /></label>
            <label>Photo du supplément<input name="image" type="file" accept="image/*" /></label>
            <label className="check"><input name="is_required" type="checkbox" /> Supplément obligatoire</label>
            <button className="btn" type="submit">Enregistrer le supplément</button>
          </form>
        </details>
      </section>
    </section>
  );
}
