import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { sb } from '../lib/supabase.js';
import '../styles/admin.css';
import { AdminCtx } from '../pages/admin/common.jsx';

const GROUPS = [
  { title: 'PILOTAGE', links: [['/admin/dashboard', 'Vue d’ensemble', '◫']] },
  { title: 'COMMERCE', links: [['/admin', 'Produits', '◇'], ['/admin/categories', 'Catégories', '▦'], ['/admin/ventes', 'Commandes', '↗']] },
  { title: 'STUDIO DE CRÉATION', links: [['/admin/studio', 'Centre de création', '✳'], ['/admin/vitrine', 'Vitrine & bannières', '▤'], ['/admin/medias', 'Médiathèque', '▧'], ['/admin/contenu', 'Pages & contenu', '▣'], ['/admin/publicites', 'Campagnes', '◉'], ['/admin/popups', 'Popups', '▱'], ['/admin/notifications', 'Notifications', '♧']] },
  { title: 'CONFIGURATION', links: [['/admin/reglages', 'Réglages', '⚙'], ['/admin/administrateurs', 'Équipe', '♙']] },
];

export default function AdminLayout() {
  const [state, setState] = useState('loading');
  const [feedback, setFeedback] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const notify = (type, message) => setFeedback({ type, message: String(message || '') });

  useEffect(() => {
    let on = true;
    (async () => {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) return on && setState('denied');
      const { data: pr } = await sb.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
      if (on) setState(pr?.role === 'admin' ? 'ok' : 'denied');
    })();
    return () => { on = false; };
  }, []);
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  if (state === 'loading') return <div className="admin"><p className="empty">Préparation de votre espace…</p></div>;
  if (state === 'denied') return <div className="admin admin-denied"><section className="float-section"><span className="admin-kicker">ESPACE PRIVÉ</span><h1>Accès réservé</h1><p className="muted">Connectez-vous avec un compte autorisé pour gérer la boutique.</p><Link className="btn" to="/compte">Se connecter</Link></section></div>;

  return (
    <AdminCtx.Provider value={{ note: (message) => notify('success', message), fail: (error) => notify('error', error?.message || error) }}>
      <div className="admin admin-shell admin-shell-v2">
        <aside className={`admin-sidebar ${menuOpen ? 'is-open' : ''}`}>
          <Link to="/" className="admin-brand"><span className="mark-box">S</span><span><b>SWEETY</b><small>BUSINESS CONTROL</small></span></Link>
          <div className="admin-sidebar-scroll">
            {GROUPS.map(group => <section className="admin-nav-group" key={group.title}>
              <p>{group.title}</p>
              {group.links.map(([to, label, icon]) => <Link key={to} to={to} className={pathname === to ? 'active' : ''}><span className="admin-nav-icon" aria-hidden="true">{icon}</span><span>{label}</span></Link>)}
            </section>)}
          </div>
          <div className="admin-sidebar-bottom"><Link to="/" className="admin-store-link">↗ Voir la boutique</Link><button className="admin-logout" onClick={async () => { await sb.auth.signOut(); navigate('/compte'); }}>Déconnexion</button></div>
        </aside>
        {menuOpen && <button className="admin-sidebar-scrim" aria-label="Fermer le menu" onClick={() => setMenuOpen(false)} />}
        <div className="admin-workspace">
          <header className="admin-topbar"><button className="admin-menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label="Ouvrir le menu">☰</button><div><span className="admin-topbar-eyebrow">ESPACE DE GESTION</span><strong>{GROUPS.flatMap(g => g.links).find(([to]) => to === pathname)?.[1] || 'Administration'}</strong></div><Link className="admin-topbar-store" to="/">Boutique ↗</Link></header>
          <main className="admin-main-v2"><Outlet /></main>
        </div>
        {feedback && <div role="status" aria-live="polite" onClick={() => setFeedback(null)} className={`admin-toast ${feedback.type === 'error' ? 'is-error' : ''}`}>{feedback.message} · Fermer</div>}
      </div>
    </AdminCtx.Provider>
  );
}
