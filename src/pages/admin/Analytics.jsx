import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sb } from '../../lib/supabase';
import { Loading } from './common';

const WINDOWS = [{ value: 7, label: '7 jours' }, { value: 30, label: '30 jours' }, { value: 90, label: '90 jours' }];
const fmtDuration = (seconds) => {
  const n = Math.max(0, Math.round(seconds || 0));
  if (n < 60) return `${n} s`;
  const m = Math.floor(n / 60), s = n % 60;
  return s ? `${m} min ${s} s` : `${m} min`;
};
const dateLabel = (value) => new Date(value).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Analytics() {
  const [days, setDays] = useState(30);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ loading: true, events: [], orders: [], error: '' });
  useEffect(() => {
    let live = true;
    const since = new Date(Date.now() - days * 86400000).toISOString();
    setState((s) => ({ ...s, loading: true, error: '' }));
    Promise.all([
      sb.from('store_analytics_events').select('session_id,event_type,page,duration_seconds,cart_items,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(20000),
      sb.from('orders').select('id,status,created_at').gte('created_at', since).order('created_at', { ascending: false }).limit(10000),
    ]).then(([ev, ord]) => {
      if (!live) return;
      if (ev.error) throw ev.error;
      if (ord.error) throw ord.error;
      setState({ loading: false, events: ev.data || [], orders: ord.data || [], error: '' });
    }).catch((error) => live && setState({ loading: false, events: [], orders: [], error: error.message || 'Chargement impossible.' }));
    return () => { live = false; };
  }, [days, version]);
  if (state.loading) return <Loading />;
  if (state.error) return <><h1>Statistiques de la boutique</h1><p className="msg msg--err">{state.error}</p><button className="btn" onClick={() => setVersion((v) => v + 1)}>Réessayer</button></>;
  const { events, orders } = state;
  const sessions = new Map();
  for (const e of events) {
    const row = sessions.get(e.session_id) || { visit: false, cart: false, checkout: false, completed: false, seconds: 0, last: e.created_at, pages: 0 };
    if (e.event_type === 'visit') row.visit = true;
    if (e.event_type === 'page_view') row.pages += 1;
    if (e.event_type === 'cart' && e.cart_items > 0) row.cart = true;
    if (e.event_type === 'checkout_started') row.checkout = true;
    if (e.event_type === 'checkout_completed') row.completed = true;
    if (e.event_type === 'heartbeat') row.seconds += e.duration_seconds || 0;
    if (new Date(e.created_at) > new Date(row.last)) row.last = e.created_at;
    sessions.set(e.session_id, row);
  }
  const rows = [...sessions.values()];
  const visits = rows.filter((x) => x.visit).length;
  const avgTime = visits ? rows.filter((x) => x.visit).reduce((n, x) => n + x.seconds, 0) / visits : 0;
  const carts = rows.filter((x) => x.cart).length;
  const cartNoCheckout = rows.filter((x) => x.cart && !x.checkout).length;
  const abandoned = rows.filter((x) => x.checkout && !x.completed && Date.now() - new Date(x.last).getTime() > 30 * 60000).length;
  const completedOrders = orders.filter((x) => x.status !== 'cancelled').length;
  const pageViews = events.filter((x) => x.event_type === 'page_view').length;
  const recent = [...events].filter((x) => ['cart', 'checkout_started', 'checkout_completed'].includes(x.event_type)).slice(0, 8);
  const cards = [
    ['Visites', visits, 'Sessions distinctes sur la période'],
    ['Temps moyen sur le site', fmtDuration(avgTime), 'Durée mesurée par activité'],
    ['Commandes enregistrées', completedOrders, 'Commandes réelles dans la base'],
    ['Paniers créés', carts, 'Visiteurs ayant ajouté au moins un article'],
    ['Panier sans passage au checkout', cartNoCheckout, 'Panier ajouté, commande non commencée'],
    ['Abandons au checkout', abandoned, 'Checkout quitté depuis plus de 30 min sans confirmation'],
  ];
  return (
    <>
      <div className="head analytics-head">
        <div><h1>Statistiques de la boutique</h1><p className="muted">Suivi des visites et du parcours d’achat</p></div>
        <div className="analytics-actions">
          <select aria-label="Période" value={days} onChange={(e) => setDays(Number(e.target.value))}>{WINDOWS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}</select>
          <button className="btn btn--ghost" onClick={() => setVersion((v) => v + 1)}>Actualiser</button>
        </div>
      </div>
      <div className="stats analytics-stats">
        {cards.map(([label, value, hint]) => <article className="float-card stat analytics-stat" key={label}><span>{label}</span><b>{value}</b><small className="muted">{hint}</small></article>)}
      </div>
      <div className="analytics-grid">
        <section className="float-card analytics-panel">
          <h2>Parcours d’achat</h2>
          <div className="analytics-funnel">
            <div><span>Visites</span><b>{visits}</b></div>
            <div><span>Ajout au panier</span><b>{carts}</b></div>
            <div><span>Début du checkout</span><b>{rows.filter((x) => x.checkout).length}</b></div>
            <div><span>Commandes en base</span><b>{completedOrders}</b></div>
          </div>
          <p className="muted">Les abandons sont comptés après 30 minutes sans activité. Les commandes sont comptées depuis la table réelle des commandes.</p>
        </section>
        <section className="float-card analytics-panel">
          <h2>Pages vues</h2><strong className="analytics-big">{pageViews}</strong><p className="muted">Nombre de changements de page suivis sur la période.</p>
          <Link to="/admin/ventes" className="btn btn--ghost">Voir les commandes</Link>
        </section>
      </div>
      <section className="analytics-recent">
        <h2>Activité récente</h2>
        {recent.length ? recent.map((e, i) => <div className="float-card analytics-event" key={`${e.session_id}-${e.created_at}-${i}`}><div><b>{e.event_type === 'cart' ? 'Ajout au panier' : e.event_type === 'checkout_started' ? 'Début du checkout' : 'Commande confirmée'}</b><small className="muted">{e.page || 'Boutique'} · session {e.session_id.slice(0, 8)}</small></div><time>{dateLabel(e.created_at)}</time></div>) : <p className="muted">Aucune activité suivie pour le moment.</p>}
      </section>
      <p className="analytics-note">Important : le paiement en ligne n’étant pas encore activé, « abandon au checkout » signifie que le visiteur a commencé la commande puis quitté le site sans confirmation enregistrée. Ce n’est pas encore un abandon sur l’écran d’un prestataire de paiement.</p>
    </>
  );
}
