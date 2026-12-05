import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { sb } from '../lib/supabase.js';
import '../styles/admin.css';

export default function AdminLayout() {
  const [state, setState] = useState('loading');
  const navigate = useNavigate();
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
    ['/admin/dashboard', 'Tableau de bord'],
    ['/admin/editeur-live', 'Éditeur visuel live'],
    ['/admin/editeur', 'Éditeur de boutique'],
    ['/admin/themes', 'Thèmes & installation'],
    ['/admin', 'Produits'],
    ['/admin/ventes', 'Commandes'],
    ['/admin/contenu', 'Contenu'],
    ['/admin/medias', 'Médiathèque'],
    ['/admin/visuels', 'Visuels boutique'],
    ['/admin/publicites', 'Monétisation & publicités'],
    ['/admin/categories', 'Catégories'],
    ['/admin/reglages', 'Réglages'],
    ['/admin/administrateurs', 'Équipe'],
  ];
  return (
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
    </div>
  );
}
