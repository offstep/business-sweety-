import { useCallback, useEffect, useState } from 'react';
import { activateStoreTheme, installStoreTheme, listStoreThemes } from '../../lib/themes.js';

const CURRENT_STORE_THEME = {
  schemaVersion: 1,
  slug: 'sweety-original',
  name: 'Sweety — Boutique actuelle',
  version: '1.0.0',
  sections: [],
  templates: {
    home: [], catalog: [], new: [], deals: [], product: [], finder: [],
    favorites: [], compare: [], cart: [], checkout: [], account: [],
    orders: [], gallery: [], about: [], contact: [], faq: [], shipping: [], legal: []
  },
  settings: {
    colors: {
      background: '#fbfaf7',
      text: '#141414',
      muted: '#6d6a65',
      accent: '#3f5a4e',
      surface: '#f0ede7',
      border: '#e6e2da',
      success: '#2f7a4f',
      error: '#b23a3a'
    }
  }
};

export default function ThemeManager() {
  const [themes, setThemes] = useState([]);
  const [manifestFile, setManifestFile] = useState(null);
  const [assetFiles, setAssetFiles] = useState([]);
  const [activateOnInstall, setActivateOnInstall] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try { setThemes(await listStoreThemes()); }
    catch (e) { setError(e.message || 'Impossible de charger les thèmes.'); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function installCurrentStoreTheme() {
    setBusy(true); setError(''); setMessage('');
    try {
      const existing = themes.find(theme => theme.slug === CURRENT_STORE_THEME.slug && theme.version === CURRENT_STORE_THEME.version);
      if (existing) {
        if (existing.status !== 'active') {
          await activateStoreTheme(existing.id);
          setMessage('Le thème actuel Sweety a été activé.');
        } else {
          setMessage('Le thème actuel Sweety est déjà actif.');
        }
      } else {
        await installStoreTheme({ manifest: CURRENT_STORE_THEME, files: [], activate: true });
        setMessage('Le thème actuel Sweety a été ajouté à la bibliothèque et activé.');
      }
      await refresh();
    } catch (e) { setError(e.message || 'Impossible d’ajouter le thème actuel.'); }
    finally { setBusy(false); }
  }

  async function install(event) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      if (!manifestFile) throw new Error('Sélectionne le fichier theme.json du thème.');
      const manifest = JSON.parse(await manifestFile.text());
      const files = assetFiles.map(file => {
        const relative = file.webkitRelativePath || file.name;
        const parts = relative.split('/');
        const path = relative.startsWith('assets/') ? relative : (parts.length > 1 ? parts.slice(1).join('/') : relative);
        return { path, file };
      });
      await installStoreTheme({ manifest, files, activate: activateOnInstall });
      setMessage(activateOnInstall ? 'Thème installé et activé.' : 'Thème installé. Tu peux l’activer quand tu veux.');
      setManifestFile(null); setAssetFiles([]);
      event.target.reset();
      await refresh();
    } catch (e) { setError(e.message || 'Installation du thème impossible.'); }
    finally { setBusy(false); }
  }

  async function activate(id) {
    setBusy(true); setError(''); setMessage('');
    try { await activateStoreTheme(id); setMessage('Le thème est maintenant actif.'); await refresh(); }
    catch (e) { setError(e.message || 'Activation impossible.'); }
    finally { setBusy(false); }
  }

  return <section className="theme-manager" style={{display:'grid',gap:18}}>
    <style>{`
      .tm-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
      .tm-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(260px,.9fr);gap:16px}
      .tm-card{background:var(--card,#fff);border:1px solid var(--line,#e7e2da);border-radius:16px;padding:18px;min-width:0}
      .tm-field{display:grid;gap:7px;margin:14px 0;font-size:13px}
      .tm-field input{max-width:100%}
      .tm-theme{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;border-bottom:1px solid var(--line,#eee)}
      .tm-theme:last-child{border:0}
      .tm-tag{font-size:11px;border-radius:30px;padding:5px 9px;background:#eee8df}
      .tm-help{font-size:12px;color:var(--muted,#777);line-height:1.6}
      @media(max-width:760px){.tm-grid{grid-template-columns:1fr}.tm-theme{align-items:flex-start;flex-direction:column}}
    `}</style>
    <div className="tm-head"><div><span className="media-kicker">BIBLIOTHÈQUE DE THÈMES</span><h1>Thèmes de la boutique</h1><p className="muted">Installe un thème, garde plusieurs versions et active celui qui doit habiller la boutique.</p></div><button className="btn btn--ghost" onClick={refresh} disabled={busy}>Actualiser</button></div>
    {message && <p className="msg msg--ok">{message}</p>}{error && <p className="msg msg--err">{error}</p>}
    <div className="tm-card">
      <h2>Thème natif Sweety</h2>
      <p className="tm-help">Ajoute à la bibliothèque le thème correspondant à l’apparence actuelle de la boutique : palette d’origine, sans sections ajoutées en double. Les fonctions natives de la boutique restent en place.</p>
      <button className="btn" type="button" onClick={installCurrentStoreTheme} disabled={busy}>{busy?'Traitement…':'Ajouter / activer le thème actuel Sweety'}</button>
      <p className="tm-help" style={{marginBottom:0}}>L’export HTML complet est conservé dans le dépôt : <code>examples/themes/sweety-original/source/storefront.html</code>. Il sert de sauvegarde du fichier source ; le moteur de thèmes n’exécute pas du HTML/JavaScript importé.</p>
    </div>
    <div className="tm-grid">
      <form className="tm-card" onSubmit={install}>
        <h2>Installer un thème externe</h2>
        <p className="tm-help">Choisis le manifeste <b>theme.json</b>, puis le dossier contenant ses ressources. Le format accepte uniquement des sections déclaratives : aucun JavaScript ou HTML exécutable n’est chargé.</p>
        <label className="tm-field">1. Fichier theme.json<input type="file" accept="application/json,.json" onChange={e=>setManifestFile(e.target.files?.[0]||null)} /></label>
        <label className="tm-field">2. Dossier des ressources (assets)<input type="file" multiple webkitdirectory="" directory="" onChange={e=>setAssetFiles(Array.from(e.target.files||[]))}/><span className="tm-help">{assetFiles.length} fichier(s) sélectionné(s). Les chemins doivent correspondre à ceux déclarés dans le manifeste.</span></label>
        <label className="tm-field"><span><input type="checkbox" checked={activateOnInstall} onChange={e=>setActivateOnInstall(e.target.checked)}/> Activer dès l’installation</span></label>
        <button className="btn" type="submit" disabled={busy}>{busy?'Installation…':'Installer le thème'}</button>
      </form>
      <div className="tm-card">
        <h2>Thèmes installés</h2>
        {!themes.length ? <p className="tm-help">Aucun thème installé pour le moment. Le thème actuel de la boutique reste inchangé.</p> : themes.map(theme=><div className="tm-theme" key={theme.id}>
          <div><b>{theme.name}</b><div className="tm-help">v{theme.version} · {theme.slug}</div></div>
          <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}><span className="tm-tag">{theme.status==='active'?'Actif':'Installé'}</span>{theme.status!=='active'&&<button className="btn btn--ghost sm" disabled={busy} onClick={()=>activate(theme.id)}>Activer</button>}</div>
        </div>)}
      </div>
    </div>
    <p className="tm-help">Les thèmes installés pilotent les paramètres et sections autorisés. Le catalogue, les comptes, le panier, les commandes et le paiement restent gérés par les composants natifs existants.</p>
  </section>;
}
