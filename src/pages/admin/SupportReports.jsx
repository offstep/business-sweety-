import { useCallback, useEffect, useState } from 'react';
import { sb } from '../../lib/supabase.js';

const BUCKET = 'support-reports';
const MAX_SIZE = 12 * 1024 * 1024;

export default function SupportReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [links, setLinks] = useState({});

  const load = useCallback(async () => {
    setLoading(true); setError('');
    const { data, error: e } = await sb.from('support_reports').select('*').order('created_at', { ascending: false });
    if (e) setError(e.message);
    else setReports(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function chooseFiles(event) {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    const valid = selected.filter(file => /^image\/(jpeg|png|webp|gif)$/.test(file.type) && file.size <= MAX_SIZE);
    if (valid.length !== selected.length) setError('Formats acceptés : JPG, PNG, WEBP ou GIF. Maximum 12 Mo par image.');
    else setError('');
    setFiles(current => [...current, ...valid].slice(0, 5));
  }

  async function submit(event) {
    event.preventDefault();
    if (!title.trim()) return setError('Ajoute un titre au signalement.');
    if (!files.length) return setError('Ajoute au moins une capture d’écran.');
    setSaving(true); setError(''); setNotice('');
    const uploaded = [];
    try {
      const { data: auth } = await sb.auth.getUser();
      if (!auth?.user) throw new Error('Session administrateur introuvable.');
      const reportId = crypto.randomUUID();
      for (const file of files) {
        const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
        const path = `${reportId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await sb.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
        uploaded.push(path);
      }
      const { error: insertError } = await sb.from('support_reports').insert({
        id: reportId, created_by: auth.user.id, title: title.trim(),
        description: description.trim(), image_paths: uploaded
      });
      if (insertError) throw insertError;
      setTitle(''); setDescription(''); setFiles([]);
      setNotice('Signalement enregistré. Ouvre-le ci-dessous pour générer des liens temporaires à partager dans cette conversation.');
      await load();
    } catch (e) {
      if (uploaded.length) await sb.storage.from(BUCKET).remove(uploaded);
      setError(e.message || 'Impossible d’enregistrer le signalement.');
    } finally { setSaving(false); }
  }

  async function shareImage(report, path) {
    const { data, error: e } = await sb.storage.from(BUCKET).createSignedUrl(path, 3600);
    if (e) return setError(e.message);
    setLinks(current => ({ ...current, [path]: data.signedUrl }));
    try {
      await navigator.clipboard.writeText(data.signedUrl);
      setNotice('Lien privé copié. Colle-le dans notre conversation pour que je puisse examiner cette capture. Il expire dans 1 heure.');
    } catch {
      setNotice('Lien temporaire prêt : copie-le pour le partager dans notre conversation.');
    }
  }

  async function deleteReport(report) {
    if (!window.confirm('Supprimer définitivement ce signalement et toutes ses captures ?')) return;
    setSaving(true); setError('');
    const { error: removeError } = await sb.storage.from(BUCKET).remove(report.image_paths || []);
    if (removeError) { setSaving(false); return setError(removeError.message); }
    const { error: rowError } = await sb.from('support_reports').delete().eq('id', report.id);
    if (rowError) { setSaving(false); return setError(rowError.message); }
    setLinks(current => {
      const next = { ...current };
      (report.image_paths || []).forEach(path => delete next[path]);
      return next;
    });
    setNotice('Signalement et captures supprimés du stockage et de la base de données.');
    await load(); setSaving(false);
  }

  return <section className="support-page">
    <div className="support-head">
      <div><span className="support-kicker">OUTIL INTERNE · ADMINISTRATION</span><h1>Signaler un problème</h1>
      <p>Dépose ici une capture de ce qui ne va pas. Je pourrai l’examiner lorsque tu partageras son lien temporaire dans notre conversation.</p></div>
      <span className="support-lock">🔒 Privé</span>
    </div>
    <form className="float-card support-form" onSubmit={submit}>
      <label>Titre du problème<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex. : le bouton Payer ne répond pas" maxLength={120} /></label>
      <label>Explique ce qui ne va pas<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Ce que tu fais, ce qui devrait se passer et ce qui se passe réellement…" rows={4} /></label>
      <label className="support-drop"> <span className="support-plus">＋</span><strong>Ajouter des captures d’écran</strong><small>JPG, PNG, WEBP ou GIF · 12 Mo max par image · 5 images max</small>
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={chooseFiles} />
      </label>
      {files.length > 0 && <div className="support-previews">{files.map((file, i) => <div key={i}><img src={URL.createObjectURL(file)} alt={file.name}/><button type="button" onClick={() => setFiles(current => current.filter((_, n) => n !== i))}>Retirer</button><small>{file.name}</small></div>)}</div>}
      {error && <p className="msg msg--err" role="alert">{error}</p>}
      {notice && <p className="msg msg--ok" role="status">{notice}</p>}
      <button className="btn" disabled={saving}>{saving ? 'Enregistrement…' : 'Envoyer le signalement'}</button>
    </form>
    <div className="support-list-head"><h2>Signalements enregistrés</h2><button className="btn btn--ghost" type="button" onClick={load}>Actualiser</button></div>
    {loading ? <p className="empty">Chargement…</p> : reports.length === 0 ? <p className="empty">Aucun signalement pour le moment.</p> : <div className="support-reports">{reports.map(report => <article className="float-card support-report" key={report.id}>
      <div className="support-report-top"><div><span className="support-date">{new Date(report.created_at).toLocaleString('fr-FR')}</span><h3>{report.title}</h3></div><span className="support-state">{report.status === 'resolved' ? 'Résolu' : 'À examiner'}</span></div>
      {report.description && <p>{report.description}</p>}
      <div className="support-report-images">{(report.image_paths || []).map(path => <div key={path}>
        <button type="button" className="support-thumb" onClick={async () => { const { data } = await sb.storage.from(BUCKET).createSignedUrl(path, 600); if (data?.signedUrl) window.open(data.signedUrl, '_blank', 'noopener,noreferrer'); }}><img src={links[path] || ''} alt="Capture de signalement" onError={e => { e.currentTarget.style.display = 'none'; }}/><span>Ouvrir la capture ↗</span></button>
        <button type="button" className="btn btn--ghost" onClick={() => shareImage(report, path)}>Copier le lien pour ChatGPT</button>
        {links[path] && <a className="support-link" href={links[path]} target="_blank" rel="noreferrer">Lien temporaire (1 h)</a>}
      </div>)}</div>
      <div className="support-report-actions"><button type="button" className="btn btn--ghost" disabled={saving} onClick={() => deleteReport(report)}>Supprimer après analyse</button></div>
    </article>)}</div>}
  </section>;
}
