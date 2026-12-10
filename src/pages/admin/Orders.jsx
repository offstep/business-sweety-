import { Fragment, useMemo, useState } from 'react';
import { sb } from '../../lib/supabase';
import { fcfa, waLink } from '../../lib/utils';
import { Form, Loading, useAdmin, useLoad } from './common';

const STATUS = {
  new: 'Nouvelle',
  preparing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée'
};
const PAYMENT = {
  pending: 'En attente',
  pending_verification: 'Preuve MTN à vérifier',
  paid: 'Payée',
  failed: 'Échec',
  refunded: 'Remboursée',
  unpaid_whatsapp: 'À régler',
  cash_on_delivery: 'À la livraison',
  cash_on_pickup: 'Espèces au retrait'
};
const PAYMENT_METHOD = {
  mtn_manual: 'MTN Mobile Money',
  cash_on_delivery: 'Paiement à la livraison',
  cash_on_pickup: 'Espèces au retrait',
  whatsapp: 'WhatsApp'
};
const FILTERS = [['all', 'Toutes'], ['new', 'Nouvelles'], ['preparing', 'En préparation'], ['shipped', 'Expédiées'], ['delivered', 'Livrées'], ['cancelled', 'Annulées']];
const money = (v) => fcfa(Number(v) || 0);
const dateLabel = (v) => v ? new Date(v).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : 'Date inconnue';
const isTestOrder = (o) => /test|ne pas traiter/i.test([o.full_name, o.address_notes, o.district].filter(Boolean).join(' '));

export function Orders() {
  const { note } = useAdmin();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState('');
  const { data, reload } = useLoad(async () => {
    const [{ data: list, error }, { data: shop }] = await Promise.all([
      sb.from('orders').select('*, order_items(*, product:products(cover_image_url, product_images(url, position)))').order('created_at', { ascending: false }).limit(100),
      sb.from('settings').select('shop_name').eq('id', 1).maybeSingle()
    ]);
    if (error) throw error;
    return { list: list ?? [], shop: shop?.shop_name || 'Sweety' };
  });
  const orders = data?.list || [];
  const stats = useMemo(() => ({
    total: orders.length,
    new: orders.filter(o => o.status === 'new').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    revenue: orders.filter(o => o.payment_status === 'paid').reduce((s, o) => s + (Number(o.total) || 0), 0)
  }), [orders]);
  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('fr');
    return orders.filter(o => {
      const matchesStatus = filter === 'all' || o.status === filter;
      const haystack = [o.order_number, o.full_name, o.phone, o.city, o.district, ...(o.order_items || []).map(i => i.product_name)]
        .filter(Boolean).join(' ').toLocaleLowerCase('fr');
      return matchesStatus && (!q || haystack.includes(q));
    });
  }, [orders, query, filter]);

  if (!data) return <Loading />;

  const setStatus = async (order, status) => {
    const { error } = await sb.rpc('admin_set_order_status', { p_order: order.id, p_status: status });
    if (error) throw error;
    note('Commande mise à jour.');
    reload();
  };

  return (
    <div className="orders-page">
      <header className="orders-heading">
        <div>
          <span className="orders-kicker">GESTION COMMERCIALE</span>
          <h1>Commandes</h1>
          <p>Un suivi clair de chaque commande, du paiement à la livraison.</p>
        </div>
        <button className="btn btn--ghost sm" type="button" onClick={reload}>↻ Actualiser</button>
      </header>

      <section className="orders-stats" aria-label="Résumé des commandes">
        <article className="orders-stat orders-stat--main"><span>Total commandes</span><strong>{stats.total}</strong><small>100 dernières commandes</small></article>
        <article className="orders-stat"><span>Nouvelles</span><strong>{stats.new}</strong><small>À traiter</small></article>
        <article className="orders-stat"><span>En préparation</span><strong>{stats.preparing}</strong><small>En cours</small></article>
        <article className="orders-stat"><span>Expédiées</span><strong>{stats.shipped}</strong><small>En livraison</small></article>
        <article className="orders-stat"><span>Livrées</span><strong>{stats.delivered}</strong><small>Terminées</small></article>
        <article className="orders-stat orders-stat--revenue"><span>Encaissements confirmés</span><strong>{money(stats.revenue)}</strong><small>Commandes dont le paiement est confirmé</small></article>
      </section>

      <section className="orders-toolbar">
        <label className="orders-search">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="N° commande, client, téléphone, ville, produit…" aria-label="Rechercher une commande" />
        </label>
        <div className="orders-filters" role="group" aria-label="Filtrer les commandes">
          {FILTERS.map(([key, label]) => (
            <button type="button" key={key} className={filter === key ? 'active' : ''} onClick={() => setFilter(key)}>
              {label}<span>{key === 'all' ? stats.total : orders.filter(o => o.status === key).length}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="orders-results-head">
        <strong>Registre des commandes <span>{visible.length}</span></strong>
        <span>Tri : plus récentes en premier</span>
      </div>

      <section className="orders-table-wrap" aria-label="Tableau des commandes">
        <table className="orders-table">
          <thead><tr>
            <th>Commande</th><th>Client</th><th>Articles</th><th>Total</th><th>Statut</th><th>Paiement</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {visible.map(o => {
              const test = isTestOrder(o);
              const items = o.order_items || [];
              const method = PAYMENT_METHOD[o.payment_method] || PAYMENT_METHOD[o.payment_provider] || (o.payment_status === 'cash_on_delivery' ? PAYMENT_METHOD.cash_on_delivery : o.payment_status === 'cash_on_pickup' ? PAYMENT_METHOD.cash_on_pickup : 'À confirmer');
              const wa = waLink(o.phone, `Bonjour ${o.full_name}, c'est ${data.shop} à propos de votre commande ${o.order_number}.`);
              const isOpen = expanded === o.id;
              return (
                <Fragment key={o.id}>
                  <tr className={`orders-row ${test ? 'orders-row--test' : ''}`} key={o.id}>
                    <td data-label="Commande"><div className="orders-cell-order"><strong>{o.order_number || 'Sans numéro'}</strong><time>{dateLabel(o.created_at)}</time>{test ? <span className="orders-test-tag">TEST · NE PAS TRAITER</span> : null}</div></td>
                    <td data-label="Client"><div className="orders-cell-client"><strong>{o.full_name || 'Client'}</strong><span>{o.phone || 'Téléphone absent'}</span><small>{[o.city, o.district].filter(Boolean).join(' · ') || 'Adresse non renseignée'}</small></div></td>
                    <td data-label="Articles"><span className="orders-count">{items.length} article{items.length > 1 ? 's' : ''}</span><small className="orders-products-preview">{items.slice(0, 2).map(i => i.product_name).filter(Boolean).join(', ')}{items.length > 2 ? ` +${items.length - 2}` : ''}</small></td>
                    <td data-label="Total"><strong className="orders-cell-total">{money(o.total)}</strong></td>
                    <td data-label="Statut"><span className={`orders-status orders-status--${o.status || 'new'}`}>{STATUS[o.status] || o.status || 'Inconnu'}</span></td>
                    <td data-label="Paiement"><div className="orders-payment-cell"><span className={`orders-payment ${o.payment_status === 'paid' ? 'is-paid' : ''}`}>{PAYMENT[o.payment_status] || o.payment_status || 'Non renseigné'}</span><small>{method}</small></div></td>
                    <td data-label="Actions"><div className="orders-row-actions"><button type="button" className="btn btn--ghost sm" aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? '' : o.id)}>{isOpen ? 'Fermer' : 'Détails'}</button>{o.phone ? <a className="orders-wa-link" href={wa} target="_blank" rel="noopener noreferrer" aria-label={`Contacter ${o.full_name} sur WhatsApp`}>WhatsApp</a> : null}</div></td>
                  </tr>
                  {isOpen ? <tr className="orders-expanded-row" key={`${o.id}-details`}><td colSpan={7}>
                    <div className="orders-details">
                      {test ? <div className="orders-test-note">⚠ Cette commande est un test technique. Ne pas préparer ni livrer.</div> : null}
                      <div className="orders-detail-grid">
                        <div><span>Adresse de livraison</span><strong>{[o.city, o.district].filter(Boolean).join(' · ') || 'Adresse non renseignée'}</strong>{o.address_notes ? <small>{o.address_notes}</small> : null}</div>
                        <div><span>Paiement</span><strong>{PAYMENT[o.payment_status] || o.payment_status || 'Non renseigné'}</strong><small>{method}</small></div>
                      </div>
                      <div className="orders-items">
                        <h3>Articles commandés</h3>
                        {items.length ? items.map(i => {
                          const options = Object.entries(i.options || {}).map(([k, v]) => `${k} : ${v}`).join(' · ');
                          const supplements = (i.supplements || []).map(x => `${x.name}${Object.values(x.options || {}).length ? ` (${Object.values(x.options).join(', ')})` : ''}`).join(', ');
                          const productImages = i.product?.product_images || [];
                          const productImage = i.product?.cover_image_url || [...productImages].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))[0]?.url;
                          return <div className="orders-item" key={i.id}>
                            <div className="orders-item-visual">
                              {productImage ? <img className="orders-item-image" src={productImage} alt={i.product_name || 'Produit commandé'} loading="lazy" /> : <span className="orders-item-image orders-item-image--empty" aria-hidden="true">👟</span>}
                              <div className="orders-item-copy"><strong>{i.quantity} × {i.product_name}</strong>{options ? <small>{options}</small> : null}{supplements ? <small>Suppléments : {supplements}</small> : null}</div>
                            </div>
                            <strong>{money(i.line_total)}</strong>
                          </div>;
                        }) : <p className="muted">Aucun détail d'article disponible.</p>}
                      </div>
                      <div className="orders-totals">
                        <div><span>Sous-total</span><strong>{money(o.subtotal)}</strong></div>
                        {Number(o.discount_total) > 0 ? <div><span>Réduction</span><strong>−{money(o.discount_total)}</strong></div> : null}
                        <div><span>Livraison</span><strong>{money(o.shipping_fee)}</strong></div>
                        <div className="orders-grand-total"><span>Total commande</span><strong>{money(o.total)}</strong></div>
                      </div>
                      {!test ? <Form className="orders-update" onSubmit={async f => setStatus(o, f.get('status'))}>
                        <label>Mettre à jour le statut<select name="status" defaultValue={o.status}>{Object.entries(STATUS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
                        <button className="btn sm" type="submit">Enregistrer</button>
                      </Form> : <p className="orders-test-note">Les actions de traitement sont volontairement désactivées pour cette commande.</p>}
                    </div>
                  </td></tr> : null}
                </Fragment>
              );
            })}
            {!visible.length ? <tr><td colSpan={7}><div className="orders-empty"><span>⌕</span><strong>Aucune commande trouvée</strong><p>Essaie un autre mot-clé ou change le filtre.</p><button className="btn btn--ghost sm" onClick={() => { setQuery(''); setFilter('all'); }}>Effacer les filtres</button></div></td></tr> : null}
          </tbody>
        </table>
      </section>
    </div>
  );
}
