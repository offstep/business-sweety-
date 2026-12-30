import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { sb, configured } from '../lib/supabase.js';
import '../styles/admin.css';
import '../styles/admin-app.css';
import { AdminCtx } from '../pages/admin/common.jsx';

const PATHS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  box: 'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.800l-5.500 2.900 1.200-6.100-4.500-4.200 6.100-.8z',
  page: 'M7 3h7l5 5v13H7zM14 3v5h5',
  send: 'M4 12l16-8-6 16-3-7z',
  window: 'M4 5h16v14H4zM4 9h16',
  bell: 'M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4',
  gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  truck: 'M3 6h11v11H3zM14 10h4l3 3v4h-7zM7 20a2 2 0 100-4 2 2 0 000 4zM18 20a2 2 0 100-4 2 2 0 000 4z',
  team: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 4a4 4 0 010 7M18 14a6 6 0 014 7',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};
const Icon = ({ name }) => <svg className="ad-ic" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>;

const GROUPS = [
  { title: 'Pilotage', links: [['/admin/dashboard', 'Vue d’ensemble', 'home']] },
  { title: 'Boutique', links: [['/admin', 'Produits', 'box'], ['/admin/categories', 'Catégories', 'grid'], ['/admin/ventes', 'Commandes', 'orders']] },
  { title: 'Apparence', links: [['/admin/vitrine', 'Accueil & bannières', 'image'], ['/admin/studio', 'Centre de création', 'star'], ['/admin/medias', 'Médiathèque', 'image'], ['/admin/contenu', 'Pages & contenu', 'page'], ['/admin/publicites', 'Campagnes', 'send'], ['/admin/popups', 'Popups', 'window'], ['/admin/notifications', 'Notifications', 'bell']] },
  { title: 'Configuration', links: [['/admin/livraison', 'Zones de livraison', 'truck'], ['/admin/reglages', 'Réglages', 'gear'], ['/admin/administrateurs', 'Équipe', 'team']] },
];
const TABS = [['/admin/dashboard', 'Accueil', 'home'], ['/admin', 'Produits', 'box'], ['/admin/ventes', 'Commandes', 'orders'], ['/admin/vitrine', 'Vitrine', 'image']];
const STORE = 'https://sweetybusiness.com/';

function Login() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    setBusy(true); setError('');
    const { error: failure } = await sb.auth.signInWithPassword({ email: String(form.get('email')).trim(), password: String(form.get('password')) });
    setBusy(false);
    if (failure) setError(failure.message === 'Invalid login credentials' ? 'E-mail ou mot de passe incorrect.' : `Connexion impossible : ${failure.message}`);
  }
  return (
    <main className="admin ad-gate">
      <form className="ad-card" onSubmit={submit}>
        <span className="ad-logo">S</span>
        <h1>Sweety Admin</h1>
        <p className="muted">Connecte-toi pour gérer la boutique.</p>
        {!configured && <p className="msg msg--err">La base de données n’est pas configurée.</p>}
        {error && <p className="msg msg--err" role="alert">{error}</p>}
        <label>E-mail<input name="email" type="email" autoComplete="username" required /></label>
        <label>Mot de passe<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
        <a href={STORE}>Retour à la boutique</a>
      </form>
    </main>
  );
}

export default function AdminLayout() {
  const [userId, setUserId] = useState(undefined);
  const [state, setState] = useState('loading');
  const [feedback, setFeedback] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const notify = (type, message) => setFeedback({ type, message: String(message || '') });

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id || null));
    const { data: { subscription } } = sb.auth.onAuthStateChange((_event, session) => setUserId(session?.user?.id || null));
    return () => subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (userId === undefined) return undefined;
    if (!userId) { setState('login'); return undefined; }
    let on = true;
    setState('loading');
    sb.from('profiles').select('role').eq('id', userId).maybeSingle()
      .then(({ data }) => { if (on) setState(data?.role === 'admin' ? 'ok' : 'denied'); });
    return () => { on = false; };
  }, [userId]);
  useEffect(() => { setMenuOpen(false); setFeedback(null); window.scrollTo(0, 0); }, [pathname]);

  if (state === 'loading') return <div className="admin"><p className="empty">Préparation de ton espace…</p></div>;
  if (state === 'login') return <Login />;
  if (state === 'denied') return <main className="admin ad-gate"><section className="ad-card"><h1>Accès refusé</h1><p className="muted">Ce compte n’a pas le droit d’administrer la boutique.</p><button className="btn" onClick={() => sb.auth.signOut()}>Changer de compte</button><a href={STORE}>Retour à la boutique</a></section></main>;

  const current = GROUPS.flatMap((g) => g.links).find(([to]) => to === pathname)?.[1] || 'Administration';
  return (
    <AdminCtx.Provider value={{ note: (message) => notify('success', message), fail: (error) => notify('error', error?.message || error) }}>
      <div className="admin admin-shell admin-shell-v2">
        <aside className={`admin-sidebar ${menuOpen ? 'is-open' : ''}`}>
          <Link to="/admin/dashboard" className="admin-brand"><span className="ad-logo">S</span><span><b>Sweety</b><small>Administration</small></span></Link>
          <div className="admin-sidebar-scroll">
            {GROUPS.map((group) => <section className="admin-nav-group" key={group.title}>
              <p>{group.title}</p>
              {group.links.map(([to, label, icon]) => <Link key={to} to={to} className={pathname === to ? 'active' : ''}><Icon name={icon} /><span>{label}</span></Link>)}
            </section>)}
          </div>
          <div className="admin-sidebar-bottom"><a href={STORE} className="admin-store-link">Voir la boutique</a><button className="admin-logout" onClick={() => sb.auth.signOut()}>Déconnexion</button></div>
        </aside>
        {menuOpen && <button className="admin-sidebar-scrim" aria-label="Fermer le menu" onClick={() => setMenuOpen(false)} />}
        <div className="admin-workspace">
          <header className="admin-topbar"><span className="ad-logo">S</span><strong>{current}</strong><a className="admin-topbar-store" href={STORE}>Boutique</a></header>
          <main className="admin-main-v2"><Outlet /></main>
        </div>
        <nav className="ad-tabs" aria-label="Navigation">
          {TABS.map(([to, label, icon]) => <Link key={to} to={to} className={pathname === to ? 'active' : ''}><Icon name={icon} />{label}</Link>)}
          <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}><Icon name="more" />Plus</button>
        </nav>
        {feedback && <div role="status" aria-live="polite" onClick={() => setFeedback(null)} className={`admin-toast ${feedback.type === 'error' ? 'is-error' : ''}`}>{feedback.message} · Fermer</div>}
      </div>
    </AdminCtx.Provider>
  );
}
