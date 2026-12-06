import { useEffect, useState } from 'react';
import { sb } from '../../lib/supabase.js';
import { uploadImage } from '../../lib/storage.js';

const csv = (values) => (values || []).join(', ');
const parse = (value) => value.split(',').map((x) => x.trim()).filter(Boolean);

export default function SockTemplateManager() {
  const [templates, setTemplates] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error: e } = await sb.from('supplement_templates')
      .select('id,name,description,price,is_active,supplement_template_option_types(id,name,values,value_images,position)')
      .order('created_at');
    if (e) throw e;
    setTemplates(data || []);
  }
  useEffect(() => { load().catch((e) => setError(e.message)); }, []);

  async function run(fn) {
    setBusy(true); setError('');
    try { await fn(); await load(); }
    catch (e) { setError(e.message || String(e)); }
    finally { setBusy(false); }
  }

  async function create(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const price = Number(fd.get('price'));
    if (!name || !Number.isInteger(price) || price < 0) { setError('Nom ou prix invalide.'); return; }
    await run(async () => {
      const { error: e } = await sb.from('supplement_templates').insert({
        name, price, description: String(fd.get('description') || '').trim() || null, is_active: true,
      });
      if (e) throw e;
    });
    form.reset();
  }

  async function saveTemplate(t, e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') || '').trim();
    const price = Number(fd.get('price'));
    if (!name || !Number.isInteger(price) || price < 0) { setError('Nom ou prix invalide.'); return; }
    await run(async () => {
      const { error: e } = await sb.from('supplement_templates').update({
        name, price, description: String(fd.get('description') || '').trim() || null,
        is_active: fd.get('is_active') === 'on',
      }).eq('id', t.id);
      if (e) throw e;
    });
  }

  async function saveOptions(t, option, e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const values = parse(String(fd.get('values') || ''));
    if (!values.length) { setError('Ajoute au moins une valeur.'); return; }
    await run(async () => {
      const value_images = { ...(option.value_images || {}) };
      for (let i = 0; i < values.length; i++) {
        const file = fd.get('image_' + i);
        if (file && file.size) {
          value_images[values[i]] = await uploadImage(file, 'supplements/colors', 'product');
        }
      }
      Object.keys(value_images).forEach((key) => { if (!values.includes(key)) delete value_images[key]; });
      const { error: e } = await sb.from('supplement_template_option_types')
        .update({ values, value_images }).eq('id', option.id);
      if (e) throw e;
    });
  }

  async function addOption(t, e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const values = parse(String(fd.get('values') || ''));
    if (!name || !values.length) { setError('Indique le nom et les valeurs.'); return; }
    await run(async () => {
      const { error: e } = await sb.from('supplement_template_option_types').insert({
        template_id: t.id, name, values, value_images: {}, position: (t.supplement_template_option_types || []).length,
      });
      if (e) throw e;
    });
    form.reset();
  }

  return <section className="sock-template-manager">
    <h2>Modèles réutilisables de chaussettes</h2>
    <p className="muted">Les prix, couleurs, marques et photos sont partagés automatiquement entre les chaussures et les nouveaux produits.</p>
    {error && <p className="msg msg--err">{error}</p>}
    {templates.map((t) => <article className="float-card block" key={t.id}>
      <form className="form-col" onSubmit={(e) => saveTemplate(t, e)}>
        <div className="two">
          <label>Nom<input name="name" defaultValue={t.name} required /></label>
          <label>Prix (FCFA)<input name="price" type="number" min="0" step="1" defaultValue={t.price} required /></label>
        </div>
        <label>Description<input name="description" defaultValue={t.description || ''} /></label>
        <label className="check"><input name="is_active" type="checkbox" defaultChecked={t.is_active} /> Proposer dans la boutique</label>
        <button className="btn btn--ghost" disabled={busy}>Enregistrer le modèle</button>
      </form>
      <h3>Choix du client et photos par valeur</h3>
      {(t.supplement_template_option_types || []).slice().sort((a,b)=>a.position-b.position).map((o) => <form className="sock-option-editor" key={o.id} onSubmit={(e) => saveOptions(t,o,e)}>
        <label>{o.name}<input name="values" defaultValue={csv(o.values)} required /></label>
        <p className="muted">Sépare les valeurs par des virgules. Ajoute une photo pour chaque couleur ci-dessous.</p>
        <div className="sock-option-images">{(o.values || []).map((v,i) => <label key={v}>
          <span>{v}</span>
          {o.value_images?.[v] && <img src={o.value_images[v]} alt={'Chaussettes '+v} />}
          <input type="file" name={'image_'+i} accept="image/*" />
        </label>)}</div>
        <button className="btn btn--ghost" disabled={busy}>Enregistrer valeurs et photos</button>
        <button className="link-danger" type="button" disabled={busy} onClick={() => run(async () => { const { error } = await sb.from('supplement_template_option_types').delete().eq('id',o.id); if(error)throw error; })}>Supprimer cette option</button>
      </form>)}
      <form className="form-inline" onSubmit={(e) => addOption(t,e)}>
        <input name="name" placeholder="Nouvelle option (ex. Marque)" required />
        <input name="values" placeholder="Valeurs séparées par des virgules" required />
        <button className="btn btn--ghost" disabled={busy}>Ajouter une option</button>
      </form>
      <button className="link-danger" type="button" disabled={busy} onClick={() => { if (window.confirm('Supprimer ce modèle de chaussettes de tous les produits ?')) run(async () => { const { error } = await sb.from('supplement_templates').delete().eq('id',t.id); if(error)throw error; }); }}>Supprimer ce modèle</button>
    </article>)}
    <form className="float-card form-col block" onSubmit={create}>
      <h3>Créer un nouveau modèle</h3>
      <div className="two"><label>Nom<input name="name" placeholder="Ex. Chaussettes sport" required /></label><label>Prix (FCFA)<input name="price" type="number" min="0" step="1" required /></label></div>
      <label>Description<input name="description" /></label>
      <button className="btn" disabled={busy}>Créer le modèle</button>
    </form>
  </section>;
}
