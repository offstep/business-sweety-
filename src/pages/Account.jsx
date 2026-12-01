import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { sb } from '../lib/supabase.js';
import { isValidPhone, normalizePhone, phoneEmail } from '../lib/helpers.js';

export default function Account() {
  const [sp, setSp] = useSearchParams();
  const mode = sp.get('mode') === 'inscription' ? 'signup' : 'login';
  const [session, setSession] = useState(undefined);   // undefined = chargement
  const [profile, setProfile] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = sb.auth.onAuthStateChange((_e, sess) => setSession(sess ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setProfile(null); return; }
    let on = true;
    sb.from('profiles').select('full_name, phone, role').eq('id', session.user.id).maybeSingle()
      .then(({ data }) => on && setProfile(data));
    return () => { on = false; };
  }, [session]);

  const setMode = (m) => { setErr(''); setSp(m === 'signup' ? { mode: 'inscription' } : {}); };

  async function google() {
    setErr('');
    try { sessionStorage.setItem('sw_after_login', '/compte'); } catch { /* indisponible */ }
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, queryParams: { prompt: 'select_account' } } });
    if (error) setErr(`Connexion Google impossible : ${error.message}`);
  }

  async function submit(e) {
    e.preventDefault();
    setErr('');
    const f = new FormData(e.currentTarget);
    const phone = normalizePhone(f.get('phone'));
    const password = String(f.get('password') || '');
    if (!isValidPhone(phone)) return setErr('Numéro de téléphone invalide.');
    setBusy(true);
    try {
      if (mode === 'signup') {
        const name = String(f.get('name') || '').trim().slice(0, 120);
        if (name.length < 2) return setErr('Indique ton nom complet.');
        if (password.length < 8) return setErr('Le mot de passe doit faire au moins 8 caractères.');
        if (password !== f.get('confirm')) return setErr('Les mots de passe ne correspondent pas.');
        const { data, error } = await sb.auth.signUp({ email: phoneEmail(phone), password, options: { data: { full_name: name, phone } } });
        if (error) return setErr(/registered|exists/i.test(error.message) ? 'Un compte existe déjà avec ce numéro. Connecte-toi.' : "L'inscription a échoué. Réessaie dans un instant.");
        if (!data.session) return setErr('Inscription enregistrée, mais la confirmation par e-mail est encore activée dans Supabase : désactive « Confirm email ».');
      } else {
        const { error } = await sb.auth.signInWithPassword({ email: phoneEmail(phone), password });
        if (error) return setErr('Numéro ou mot de passe incorrect.');
      }
    } finally { setBusy(false); }
  }

  if (session === undefined) return <p className="empty">Chargement…</p>;

  if (session) {
    return (
      <section className="account-page">
        <Link className="account-back" to="/">← Retour à la boutique</Link>
        <div className="account-brand"><span>S</span><b>SWEETY</b><small>ESPACE CLIENT</small></div>
        <div className="account-card">
          <span className="account-kicker">ESPACE PERSONNEL</span>
          <h1>Ravi de te retrouver.</h1>
          <p>Gère tes informations et retrouve facilement tes commandes et favoris.</p>
          <div className="account-profile"><strong>{profile?.full_name || session.user.user_metadata?.full_name || session.user.user_metadata?.name || 'Client'}</strong><span>{profile?.phone || (/@clients\\.sweety\\.app$/.test(session.user.email || '') ? '' : session.user.email) || ''}</span></div>
          <Link className="account-primary" to="/favoris">Mes favoris</Link>
          {profile?.role === 'admin' && <Link className="account-secondary" to="/admin">Espace administrateur</Link>}
          <button className="account-secondary" onClick={() => sb.auth.signOut()}>Se déconnecter</button>
        </div>
      </section>
    );
  }

  return (
    <section className="account-page">
      <Link className="account-back" to="/">← Retour à la boutique</Link>
      <div className="account-brand"><span>S</span><b>SWEETY</b><small>ESPACE CLIENT</small></div>
      <div className="account-card">
      <span className="account-kicker">BIENVENUE CHEZ SWEETY</span>
      <h1>{mode === 'signup' ? 'Crée ton compte.' : 'Ton style commence ici.'}</h1>
      <p>{mode === 'signup' ? 'Quelques informations pour créer ton espace client.' : 'Connecte-toi pour retrouver ton espace et simplifier tes prochaines commandes.'}</p>
      <div className="account-tabs">
        <a href="#/compte" aria-current={mode === 'login' ? 'page' : undefined} onClick={(e) => { e.preventDefault(); setMode('login'); }}>Connexion</a>
        <a href="#/compte?mode=inscription" aria-current={mode === 'signup' ? 'page' : undefined} onClick={(e) => { e.preventDefault(); setMode('signup'); }}>Inscription</a>
      </div>
      <button type="button" className="btn-google account-google" onClick={google}>
        <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>
        Continuer avec Google
      </button>
      <p className="or"><span>ou avec ton numéro</span></p>
      <form className="account-form" onSubmit={submit} key={mode}>
        {err && <p className="msg msg--err">{err}</p>}
        {mode === 'signup' && <label>Nom complet<input name="name" required autoComplete="name" /></label>}
        <label>Numéro de téléphone<input name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="07 00 00 00 00" /></label>
        <label>Mot de passe<div className="account-password"><input name="password" type={showPassword ? 'text' : 'password'} minLength={mode === 'signup' ? 8 : 1} required autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /><button type="button" onClick={() => setShowPassword(v => !v)}>{showPassword ? 'Masquer' : 'Afficher'}</button></div></label>
        {mode === 'signup' && <label>Confirmer le mot de passe<input name="confirm" type="password" minLength={8} required autoComplete="new-password" /></label>}
        <button className="account-primary" type="submit" disabled={busy}>{busy ? 'Un instant…' : mode === 'signup' ? "Créer mon compte" : 'Me connecter'}</button>
      </form>
      <p className="account-note">Connexion sécurisée · Tes informations restent associées à ton compte SWEETY.</p>
      </div>
    </section>
  );
}
