import { useEffect, useState } from 'react';
import { sb } from '../../lib/supabase.js';
import { useAsync } from '../../hooks/useAsync.js';

const fmt = (d) => { try { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; } };
const MISSING = /admin_list_admins|admin_grant_admin|admin_revoke_admin|schema cache|Could not find/i;

// Administrateurs : liste, ajout par e-mail, retrait. Tout passe par les fonctions SQL de la migration 9
// (elles refusent tout appel qui ne vient pas d'un administrateur).
export default function Admins() {
  const [version, setVersion] = useState(0);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [meId, setMeId] = useState('');
  useEffect(() => { sb.auth.getSession().then(({ data }) => setMeId(data.session?.user.id ?? '')); }, []);

  const { data, error } = useAsync(async () => {
    const { data: rows, error: e } = await sb.rpc('admin_list_admins');
    if (e) throw e;
    return rows ?? [];
  }, [version], true);

  async function grant(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get('email') || '').trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setMsg({ type: 'err', text: 'Adresse e-mail invalide.' }); return; }
    setBusy(true); setMsg({ type: '', text: '' });
    const { error: err } = await sb.rpc('admin_grant_admin', { p_email: email });
    setBusy(false);
    if (err) { setMsg({ type: 'err', text: err.message }); return; }
    form.reset();
    setMsg({ type: 'ok', text: `${email} est maintenant administrateur.` });
    setVersion((v) => v + 1);
  }

  async function revoke(a) {
    if (!window.confirm(`Retirer l'accès administrateur à ${a.full_name || a.email} ?`)) return;
    setMsg({ type: '', text: '' });
    const { error: err } = await sb.rpc('admin_revoke_admin', { p_user: a.id });
    if (err) { setMsg({ type: 'err', text: err.message }); return; }
    setMsg({ type: 'ok', text: 'Accès administrateur retiré.' });
    setVersion((v) => v + 1);
  }

  if (error) {
    return (
      <>
        <h1>Administrateurs</h1>
        <p className="msg msg--err">
          {MISSING.test(error.message)
            ? 'Les fonctions des administrateurs ne sont pas installées : exécute la migration 9 dans Supabase (SQL Editor).'
            : error.message}
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Administrateurs</h1>
      <p className="muted">Les administrateurs gèrent tout le site. La personne doit d'abord se connecter une fois sur la boutique (avec Google de préférence), puis tu l'ajoutes ici par son e-mail.</p>
      {msg.text && <p className={`msg msg--${msg.type}`}>{msg.text}</p>}

      <form className="float-card form-col" onSubmit={grant}>
        <label>Ajouter un administrateur (e-mail)
          <input name="email" type="email" inputMode="email" autoComplete="off" placeholder="prenom@gmail.com" required />
        </label>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Ajout…' : 'Donner l\'accès administrateur'}</button>
      </form>

      <div className="cat-list">
        {!data && <p className="empty">Chargement…</p>}
        {(data ?? []).map((a) => (
          <div key={a.id} className="float-card adm-row">
            <div className="adm-main">
              <strong>{a.full_name || a.email}{a.id === meId && <span className="adm-tag">Toi</span>}</strong>
              <span className="muted">{a.email}{a.created_at ? ` · depuis le ${fmt(a.created_at)}` : ''}</span>
            </div>
            {a.id !== meId && <button className="link-danger" onClick={() => revoke(a)}>Retirer</button>}
          </div>
        ))}
      </div>
    </>
  );
}
