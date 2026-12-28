import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { sb } from '../../lib/supabase.js';
import { Loading, useAdmin } from './common.jsx';

const TYPES = [
  ['hero_banner', 'Bannière principale'], ['image_slider', "Slider d'images"], ['carousel', 'Carrousel tactile'],
  ['categories', 'Catégories'], ['popular', 'Produits populaires'], ['new_arrivals', 'Nouveautés'],
  ['promotions', 'Promotions'], ['recommendations', 'Recommandations'], ['partner_ads', 'Publicités partenaires'],
  ['text_image', 'Texte et image'], ['custom_banner', 'Bannière personnalisée'], ['marquee', 'Bandeau défilant'],
  ['countdown', 'Vente flash'], ['features', 'Atouts de la boutique'], ['collage', "Collage d'images"],
  ['spotlight', 'Produit à la une'], ['ad_invite', 'Invitation publicitaire'], ['rich_text', 'Texte éditorial'],
  ['multicolumn', 'Colonnes / avantages'], ['testimonials', 'Témoignages'], ['video', 'Vidéo'],
  ['collection_list', 'Liste de collections'], ['image_with_text', 'Image et texte'], ['featured_collection', 'Collection mise en avant'],
];
const LABELS = Object.fromEntries(TYPES);

function SectionPreview({ section }) {
  const config = section.config || {};
  const title = config.title || section.title || LABELS[section.type] || section.type;
  const image = config.image_url || config.images?.[0]?.url || '';
  const text = config.subtitle || config.text || 'Ajoute un texte pour présenter ce bloc.';
  return <div className="studio-preview">
    {image ? <img src={image} alt="" loading="lazy" /> : <div className="studio-preview-placeholder">✳</div>}
    <div><small>{LABELS[section.type] || section.type}</small><strong>{title}</strong><span>{String(text).slice(0, 110)}</span></div>
  </div>;
}

export default function ContentStudio() {
  const { note } = useAdmin();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [newType, setNewType] = useState('hero_banner');
  const [newTitle, setNewTitle] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { data, error: queryError } = await sb.from('home_sections').select('*').order('position', { ascending: true });
      if (queryError) throw queryError;
      setSections(data || []);
    } catch (e) {
      setError(e.message || 'Impossible de charger les sections.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function addSection(event) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const position = Math.max(0, ...sections.map((item) => Number(item.position) || 0)) + 10;
      const { error: insertError } = await sb.from('home_sections').insert({
        type: newType, title: newTitle.trim() || null, config: {}, position, is_visible: true,
      });
      if (insertError) throw insertError;
      setNewTitle('');
      note('Bloc ajouté au studio.');
      await load();
    } catch (e) { setError(e.message || 'Impossible d’ajouter ce bloc.'); }
    finally { setBusy(false); }
  }

  async function moveSection(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= sections.length || busy) return;
    const next = [...sections];
    [next[index], next[target]] = [next[target], next[index]];
    setBusy(true); setError('');
    try {
      const updates = await Promise.all(next.map((section, i) =>
        sb.from('home_sections').update({ position: (i + 1) * 10 }).eq('id', section.id)
      ));
      const failed = updates.find((result) => result.error);
      if (failed) throw failed.error;
      setSections(next.map((section, i) => ({ ...section, position: (i + 1) * 10 })));
    } catch (e) { setError(e.message || 'Impossible de réorganiser les blocs.'); await load(); }
    finally { setBusy(false); }
  }

  async function toggleSection(section) {
    setBusy(true); setError('');
    try {
      const { error: updateError } = await sb.from('home_sections').update({ is_visible: !section.is_visible }).eq('id', section.id);
      if (updateError) throw updateError;
      setSections((current) => current.map((item) => item.id === section.id ? { ...item, is_visible: !item.is_visible } : item));
      note(section.is_visible ? 'Bloc masqué sur la boutique.' : 'Bloc affiché sur la boutique.');
    } catch (e) { setError(e.message || 'Impossible de modifier la visibilité.'); }
    finally { setBusy(false); }
  }

  async function duplicateSection(section) {
    setBusy(true); setError('');
    try {
      const position = Math.max(0, ...sections.map((item) => Number(item.position) || 0)) + 10;
      const { error: insertError } = await sb.from('home_sections').insert({
        type: section.type,
        title: section.title ? `${section.title} — copie` : null,
        config: JSON.parse(JSON.stringify(section.config || {})),
        position,
        is_visible: false,
      });
      if (insertError) throw insertError;
      note('Bloc dupliqué en mode masqué.');
      await load();
    } catch (e) { setError(e.message || 'Impossible de dupliquer ce bloc.'); }
    finally { setBusy(false); }
  }

  async function deleteSection(section) {
    if (!window.confirm(`Supprimer le bloc « ${section.title || LABELS[section.type] || section.type} » ?`)) return;
    setBusy(true); setError('');
    try {
      const { error: deleteError } = await sb.from('home_sections').delete().eq('id', section.id);
      if (deleteError) throw deleteError;
      setSections((current) => current.filter((item) => item.id !== section.id));
      note('Bloc supprimé.');
    } catch (e) { setError(e.message || 'Impossible de supprimer ce bloc.'); }
    finally { setBusy(false); }
  }

  if (loading) return <Loading />;

  return <div className="admin-studio admin-page-builder">
    <div className="admin-studio-heading">
      <div><span className="admin-studio-kicker">SWEETY / STUDIO</span><h1>Constructeur de page</h1><p>Organise les blocs qui composent la page d’accueil de la boutique.</p></div>
      <a className="admin-studio-preview" href="https://sweetybusiness.com/" target="_blank" rel="noopener noreferrer">Voir la boutique ↗</a>
    </div>
    <section className="admin-studio-intro"><div className="admin-studio-intro-mark">✳</div><div><span>{sections.filter((item) => item.is_visible).length} BLOCS VISIBLES · {sections.length} AU TOTAL</span><h2>La page d’accueil, bloc par bloc.</h2><p>Ajoute une section, modifie son contenu, change son ordre ou masque-la. Les blocs visibles sont chargés sur la boutique publique.</p></div></section>
    {error ? <p className="error" role="alert">{error}</p> : null}
    <section className="studio-add-block">
      <div><span className="admin-studio-card-eyebrow">NOUVEAU CONTENU</span><h2>Ajouter un bloc</h2><p>Choisis un format puis configure son contenu.</p></div>
      <form onSubmit={addSection}>
        <select value={newType} onChange={(e) => setNewType(e.target.value)} aria-label="Type de bloc">{TYPES.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>
        <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Titre du bloc (facultatif)" aria-label="Titre du bloc" />
        <button className="btn" type="submit" disabled={busy}>Ajouter +</button>
      </form>
    </section>
    <div className="studio-list-heading"><div><span>STRUCTURE DE LA PAGE</span><h2>Sections</h2></div><span>{sections.length} blocs</span></div>
    <div className="studio-section-list">
      {sections.map((section, index) => <article className={`studio-section-card ${section.is_visible ? '' : 'is-hidden'}`} key={section.id}>
        <div className="studio-section-order"><span>{String(index + 1).padStart(2, '0')}</span><div><button type="button" disabled={busy || index === 0} onClick={() => moveSection(index, -1)} aria-label="Monter le bloc">↑</button><button type="button" disabled={busy || index === sections.length - 1} onClick={() => moveSection(index, 1)} aria-label="Descendre le bloc">↓</button></div></div>
        <SectionPreview section={section} />
        <div className="studio-section-actions">
          <span className={section.is_visible ? 'studio-visible' : 'studio-hidden'}>{section.is_visible ? 'Publié' : 'Masqué'}</span>
          <Link className="btn btn--ghost sm" to={`/admin/section/${section.id}`}>Modifier</Link>
          <button className="btn btn--ghost sm" type="button" disabled={busy} onClick={() => duplicateSection(section)}>Dupliquer</button>
          <button className="btn btn--ghost sm" type="button" disabled={busy} onClick={() => toggleSection(section)}>{section.is_visible ? 'Masquer' : 'Afficher'}</button>
          <button className="link-danger" type="button" disabled={busy} onClick={() => deleteSection(section)}>Supprimer</button>
        </div>
      </article>)}
      {!sections.length ? <div className="studio-empty">Aucun bloc pour le moment. Ajoute le premier bloc pour commencer.</div> : null}
    </div>
    <p className="studio-footnote">La visibilité contrôle l’affichage public. Le mode brouillon / publication séparé sera ajouté dans une prochaine phase.</p>
  </div>;
}
