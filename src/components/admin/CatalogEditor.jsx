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
  const [imageId, setImageId] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const values = type?.option_values || [];
  const draft = (value) => drafts[value.id] || {
    label: value.label || '',
    color_hex: value.color_hex || '#252525',
    image_id: value.image_id || '',
  };
  const patch = (id, changes) => setDrafts(current => ({
    ...current,
    [id]: { ...draft(values.find(v => v.id === id)), ...changes },
  }));

  async function save(value) {
    const next = draft(value);
    if (!next.label.trim()) return setError('Le nom de la couleur est obligatoire.');
    if (!next.image_id || !images.some(image => String(image.id) === String(next.image_id))) {
      return setError('Sélectionne une photo de la galerie pour cette couleur.');
    }
    setBusy(value.id); setError('');
    const { error: saveError } = await sb.from('option_values').update({
      label: next.label.trim(),
      color_hex: /^#[0-9a-f]{6}$/i.test(next.color_hex) ? next.color_hex : null,
      image_id: next.image_id,
    }).eq('id', value.id);
    if (saveError) setError(saveError.message);
    else { setDrafts(current => { const copy = { ...current }; delete copy[value.id]; return copy; }); onChange(); }
    setBusy('');
  }

  async function create() {
    if (!label.trim()) return setError('Donne un nom à cette couleur.');
    if (!imageId || !images.some(image => String(image.id) === String(imageId))) {
      return setError('Choisis la photo qui représente cette couleur.');
    }
    setBusy('new'); setError('');
    try {
      let colorType = type;
      if (!colorType) {
        const created = await sb.from('option_types').insert({
          product_id: productId, name: 'Couleur', kind: 'color', position: 1,
        }).select('id').single();
        if (created.error) throw created.error;
        colorType = { id: created.data.id };
      }
      const { error: insertError } = await sb.from('option_values').insert({
        option_type_id: colorType.id,
        label: label.trim(),
        color_hex: /^#[0-9a-f]{6}$/i.test(hex) ? hex : null,
        image_id: imageId,
        is_available: true,
      });
      if (insertError) throw insertError;
      setLabel(''); setHex('#252525'); setImageId(''); onChange();
    } catch (e) { setError(e.message || String(e)); }
    setBusy('');
  }

  return <section className="sb-color-manager">
    <div className="sb-color-manager-head">
      <div><h3>Couleurs et photos associées</h3><p className="muted">Chaque couleur doit avoir sa propre photo. Tu peux corriger l’association à tout moment.</p></div>
      <span className="sb-color-count">{values.length} couleur{values.length > 1 ? 's' : ''}</span>
    </div>
    {error && <p className="msg msg--err">{error}</p>}
    {values.length > 0 ? <div className="sb-color-list">
      {values.map(value => {
        const current = draft(value);
        const selectedImage = images.find(image => String(image.id) === String(current.image_id));
        return <article className="sb-color-item" key={value.id}>
          <div className="sb-color-item-top">
            <div className="sb-color-current-photo">
              {selectedImage ? <Img src={selectedImage.url} ratio="img-frame--square" alt={current.label} /> : <span>Photo à choisir</span>}
            </div>
            <div className="sb-color-fields">
              <label>Nom de la couleur<input value={current.label} onChange={e => patch(value.id, { label: e.target.value })} placeholder="Ex. Blanc / Rose" /></label>
              <label className="sb-color-hex">Teinte indicative<input type="color" value={current.color_hex || '#252525'} onChange={e => patch(value.id, { color_hex: e.target.value })} /></label>
              <small className="muted">Cette teinte sert de repère si la photo ne peut pas être affichée.</small>
            </div>
          </div>
          <div className="sb-color-photo-title">Choisir la photo de cette couleur</div>
          <div className="sb-color-photo-grid">
            {images.map((image, index) => <button type="button" key={image.id}
              className={'sb-color-photo-choice ' + (String(current.image_id) === String(image.id) ? 'selected' : '')}
              aria-pressed={String(current.image_id) === String(image.id)}
              onClick={() => patch(value.id, { image_id: String(image.id) })}>
              <Img src={image.url} ratio="img-frame--square" alt={image.alt || 'Photo ' + (index + 1)} />
              <span>{String(current.image_id) === String(image.id) ? '✓ Sélectionnée' : 'Photo ' + (index + 1)}</span>
            </button>)}
          </div>
          <div className="sb-color-item-actions">
            <span className="muted">{selectedImage ? 'Photo associée : ' + (selectedImage.alt || 'Photo de la galerie') : 'Aucune photo associée'}</span>
            <button type="button" className="btn btn--ghost sm" disabled={busy === value.id || !current.image_id}
              onClick={() => save(value)}>{busy === value.id ? 'Enregistrement…' : 'Enregistrer cette couleur'}</button>
          </div>
        </article>;
      })}
    </div> : <p className="sb-color-empty">Aucune couleur configurée. Ajoute la première couleur ci-dessous.</p>}
    <article className="sb-color-create">
      <div><strong>Ajouter une nouvelle couleur</strong><p className="muted">Choisis d’abord sa photo, puis son nom et sa teinte.</p></div>
      <div className="sb-color-create-fields">
        <label>Nom<input value={label} onChange={e => setLabel(e.target.value)} placeholder="Ex. Noir / Blanc" /></label>
        <label className="sb-color-hex">Teinte<input type="color" value={hex} onChange={e => setHex(e.target.value)} /></label>
      </div>
      <div className="sb-color-photo-grid">
        {images.map((image, index) => <button type="button" key={image.id}
          className={'sb-color-photo-choice ' + (String(imageId) === String(image.id) ? 'selected' : '')}
          aria-pressed={String(imageId) === String(image.id)}
          onClick={() => setImageId(String(image.id))}>
          <Img src={image.url} ratio="img-frame--square" alt={image.alt || 'Photo ' + (index + 1)} />
          <span>{String(imageId) === String(image.id) ? '✓ Sélectionnée' : 'Photo ' + (index + 1)}</span>
        </button>)}
      </div>
      {!images.length && <p className="muted">Ajoute d’abord les photos dans la galerie du produit.</p>}
      <button type="button" className="btn" disabled={busy === 'new' || !images.length} onClick={create}>
        {busy === 'new' ? 'Ajout…' : 'Ajouter cette couleur'}
      </button>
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
    const image_url = await uploadImage(fd.get('image'), 'supplements');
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

      <ColorVariantManager productId={productId} images={images} type={optionTypes.find(t => t.kind === 'color' || t.name.toLowerCase().includes('couleur')) || null} onChange={onChange} />

      <SockTemplateManager />

      <h2>Suppléments</h2>
      <p className="muted">Accessoires proposés avec ce produit : leur prix s'ajoute au total.</p>

      {supplements.map((s) => (
        <div key={s.id} className="float-card block">
          <div className="head">
            <div className="sup">
              <span className="mini mini--lg"><Img src={s.image_url} ratio="img-frame--square" alt={s.name} /></span>
              <div>
                <strong>{s.name}</strong> <span className="price">{fcfa(s.price)}</span>
                <div className="muted">{s.is_required ? 'Obligatoire' : 'Facultatif'}</div>
              </div>
            </div>
            <button className="link-danger" onClick={remove('supplements', s.id)}>Supprimer</button>
          </div>
          <ul className="chips">
            {(s.supplement_option_types ?? []).map((o) => (
              <li key={o.id} className="chip">
                {o.name} : {(o.values || []).join(' / ')}
                <button className="link-danger" onClick={remove('supplement_option_types', o.id)} aria-label={`Retirer ${o.name}`}>×</button>
              </li>
            ))}
          </ul>
          <form className="form-inline" onSubmit={addSupplementOption(s.id)}>
            <input name="name" placeholder="Variante (Couleur, Marque…)" required />
            <input name="values" placeholder="Valeurs : Noir, Blanc" required />
            <button className="btn btn--ghost" type="submit">Ajouter</button>
          </form>
        </div>
      ))}

      <form className="float-card form-col block" onSubmit={addSupplement}>
        <div className="two">
          <label>Nom<input name="name" placeholder="Chaussettes" required /></label>
          <label>Prix (FCFA)<input name="price" type="number" min="0" step="1" defaultValue="0" required /></label>
        </div>
        <label>Description<input name="description" /></label>
        <label>Image<input name="image" type="file" accept="image/*" /></label>
        <label className="check"><input name="is_required" type="checkbox" /> Supplément obligatoire</label>
        <button className="btn" type="submit">Ajouter le supplément</button>
      </form>
    </section>
  );
}
