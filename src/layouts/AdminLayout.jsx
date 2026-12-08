import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { sb } from '../lib/supabase.js';
import '../styles/admin.css';
import { AdminCtx } from '../pages/admin/common.jsx';

export default function AdminLayout() {
  const [state, setState] = useState('loading');
  const [feedback, setFeedback] = useState(null);
  const navigate = useNavigate();
  const notify = (type, message) => setFeedback({ type, message: String(message || '') });
  const { pathname } = useLocation();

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

  if (state === 'loading') return <div className="admin"><p className="empty">Préparation de votre espace…</p></div>;
  if (state === 'denied') return (
    <div className="admin admin-denied">
      <section className="float-section"><span className="admin-kicker">ESPACE PRIVÉ</span><h1>Accès réservé</h1><p className="muted">Connectez-vous avec un compte autorisé pour gérer la boutique.</p><Link className="btn" to="/compte">Se connecter</Link></section>
    </div>
  );

  const links = [
    ['/admin/dashboard', 'Vue d’ensemble'],
    ['/admin', 'Produits'],
    ['/admin/ventes', 'Commandes'],
    ['/admin/categories', 'Catégories'],
    ['/admin/contenu', 'Contenu'],
    ['/admin/medias', 'Médiathèque'],
    ['/admin/signalements', 'Signaler un problème'],
    ['/admin/popups', 'Popups'],
    ['/admin/notifications', 'Notifications'],
    ['/admin/reglages', 'Réglages'],
    ['/admin/administrateurs', 'Équipe'],
  ];
  return (
    <AdminCtx.Provider value={{ note: (message) => notify('success', message), fail: (error) => notify('error', error?.message || error) }}>
    <div className="admin admin-shell">
      <header className="admin-header">
        <Link to="/" className="admin-brand"><span className="mark-box">S</span><span><b>SWEETY</b><small>ESPACE ADMINISTRATION</small></span></Link>
        <Link className="admin-store-link" to="/">Voir la boutique ↗</Link>
      </header>
      <nav className="float-card admin-nav" aria-label="Navigation administration">
        {links.map(([to, label]) => <Link key={to} to={to} className={pathname === to ? 'active' : ''}>{label}</Link>)}
        <button className="link-danger" onClick={async () => { await sb.auth.signOut(); navigate('/compte'); }}>Déconnexion</button>
      </nav>
      <Outlet />
      {feedback && <div role="status" aria-live="polite" onClick={() => setFeedback(null)} style={{ position: 'fixed', right: 18, bottom: 18, zIndex: 100, maxWidth: 'min(420px, calc(100vw - 36px))', padding: '13px 17px', borderRadius: 14, background: feedback.type === 'error' ? '#8f2929' : '#244d3c', color: '#fff', boxShadow: '0 12px 35px #0003', cursor: 'pointer' }}>{feedback.message} · Fermer</div>}
    </div>
    </AdminCtx.Provider>
  );
}
