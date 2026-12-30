import { useCallback, useEffect, useState } from 'react';
import { sb } from '../../lib/supabase.js';

const money = (value) => new Intl.NumberFormat('fr-FR').format(Number(value) || 0) + ' FCFA';
const emptyForm = { name: '', fee: '0', is_pickup: false, is_active: true };

export default function DeliveryZones() {
  const [zones, setZones] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await sb.from('delivery_zones')
      .select('id,name,fee,is_active,is_pickup')
      .order('name');
    if (error) setMessage({ type: 'err', text: error.message });
    else setZones(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function startEdit(zone) {
    setEditing(zone.id);
    setForm({ name: zone.name, fee: String(zone.fee ?? 0), is_pickup: Boolean(zone.is_pickup), is_active: Boolean(zone.is_active) });
    setMessage({ type: '', text: '' });
  }
  function resetForm() {
    setEditing(null);
    setForm(emptyForm);
    setMessage({ type: '', text: '' });
  }
  async function save(event) {
    event.preventDefault();
    const name = form.name.trim();
    const fee = Number(form.fee);
    if (!name) return setMessage({ type: 'err', text: 'Indique le nom de la zone.' });
    if (!Number.isInteger(fee) || fee < 0) return setMessage({ type: 'err', text: 'Les frais doivent être un montant entier positif ou nul.' });
    setBusy(true); setMessage({ type: '', text: '' });
    const payload = { name, fee: form.is_pickup ? 0 : fee, is_pickup: form.is_pickup, is_active: form.is_active };
    const request = editing
      ? sb.from('delivery_zones').update(payload).eq('id', editing)
      : sb.from('delivery_zones').insert(payload);
    const { error } = await request;
    setBusy(false);
    if (error) return setMessage({ type: 'err', text: error.message });
    const successText = editing ? 'Zone mise à jour.' : 'Zone ajoutée.';
    resetForm();
    setMessage({ type: 'ok', text: successText });
    await load();
  }
  async function toggleActive(zone) {
    const { error } = await sb.from('delivery_zones').update({ is_active: !zone.is_active }).eq('id', zone.id);
    if (error) setMessage({ type: 'err', text: error.message });
    else { setMessage({ type: 'ok', text: zone.is_active ? 'Zone désactivée.' : 'Zone activée.' }); await load(); }
  }

  return (
    <div className="delivery-zones-page">
      <header className="orders-heading">
        <div>
          <span className="orders-kicker">CONFIGURATION DE LA BOUTIQUE</span>
          <h1>Zones de livraison</h1>
          <p>Définis les secteurs desservis, leurs frais et les options de retrait.</p>
        </div>
        <button className="btn btn--ghost sm" type="button" onClick={load}>↻ Actualiser</button>
      </header>

      {message.text && <p className={`msg msg--${message.type}`} role="status">{message.text}</p>}

      <section className="float-card form-col delivery-zone-editor">
        <div>
          <h2>{editing ? 'Modifier la zone' : 'Ajouter une zone'}</h2>
          <p className="muted">Les modifications sont prises en compte dans le choix de livraison du client.</p>
        </div>
        <form className="form-col" onSubmit={save}>
          <label>Nom de la zone
            <input value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))} placeholder="Ex. Cotonou, Abomey-Calavi, Porto-Novo" required />
          </label>
          <label>Frais de livraison (FCFA)
            <input type="number" min="0" step="1" value={form.fee} disabled={form.is_pickup} onChange={e => setForm(v => ({ ...v, fee: e.target.value }))} required />
          </label>
          <label className="delivery-zone-check"><input type="checkbox" checked={form.is_pickup} onChange={e => setForm(v => ({ ...v, is_pickup: e.target.checked, fee: e.target.checked ? '0' : v.fee }))} /> Point de retrait en magasin (sans frais)</label>
          <label className="delivery-zone-check"><input type="checkbox" checked={form.is_active} onChange={e => setForm(v => ({ ...v, is_active: e.target.checked }))} /> Zone disponible aux clients</label>
          <div className="inline-actions">
            <button className="btn" type="submit" disabled={busy}>{busy ? 'Enregistrement…' : editing ? 'Enregistrer les modifications' : 'Ajouter la zone'}</button>
            {editing && <button className="btn btn--ghost" type="button" onClick={resetForm} disabled={busy}>Annuler</button>}
          </div>
        </form>
      </section>

      <section className="delivery-zone-list">
        <div className="orders-results-head">
          <strong>Zones configurées <span>{zones.length}</span></strong>
          <span>Seules les zones actives sont proposées aux clients.</span>
        </div>
        {loading ? <p className="empty">Chargement des zones…</p> : zones.length === 0 ? <div className="studio-empty">Aucune zone configurée. Ajoute la première ci-dessus.</div> : (
          <div className="delivery-zone-grid">
            {zones.map(zone => (
              <article className={`delivery-zone-card ${zone.is_active ? '' : 'is-disabled'}`} key={zone.id}>
                <div className="delivery-zone-card-top">
                  <span className="delivery-zone-icon">{zone.is_pickup ? '⌂' : '↗'}</span>
                  <span className={zone.is_active ? 'studio-visible' : 'studio-hidden'}>{zone.is_active ? 'Active' : 'Désactivée'}</span>
                </div>
                <h3>{zone.name}</h3>
                <strong className="delivery-zone-price">{zone.is_pickup ? 'Retrait gratuit' : money(zone.fee)}</strong>
                <p>{zone.is_pickup ? 'Le client récupère sa commande au point de retrait.' : 'Frais appliqués à la commande, sauf offre de livraison gratuite.'}</p>
                <div className="delivery-zone-actions">
                  <button className="btn btn--ghost sm" type="button" onClick={() => startEdit(zone)}>Modifier</button>
                  <button className="btn btn--ghost sm" type="button" onClick={() => toggleActive(zone)}>{zone.is_active ? 'Désactiver' : 'Activer'}</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
