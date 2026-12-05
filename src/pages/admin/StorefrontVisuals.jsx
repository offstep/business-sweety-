import { useEffect, useMemo, useState } from 'react';
import { sb } from '../../lib/supabase.js';
import { upload } from './common.jsx';

const slug = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const CORE = [
  { key: 'hero', title: 'Bannière principale', hint: 'Image de secours si le carrousel est vide.' },
  { key: 'promo', title: 'Bloc Bons plans', hint: 'Visuel du bloc promotionnel.' },
  { key: 'look', title: 'Look du moment', hint: 'Photo éditoriale à côté des produits associés.' },
  ...Array.from({ length: 6 }, (_, i) => ({ key: `gallery_${i + 1}`, title: `Galerie — photo ${i + 1}`, hint: 'Photo du carrousel d’inspiration.' })),
];
const blankSlide = () => ({ id: `slide_${Date.now()}_${Math.random().toString(36).slice(2,7)}`, image: '', kicker: 'SÉLECTION SWEETY', title: '', subtitle: '', buttonLabel: 'Découvrir', buttonTarget: 'catalogue' });

export default function StorefrontVisuals() {
  const [config, setConfig] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const [visuals, cats] = await Promise.all([
        sb.from('storefront_visuals').select('config').eq('id', 'home').maybeSingle(),
        sb.from('categories').select('id,name').eq('is_active', true).order('position'),
      ]);
      if (!active) return;
      if (visuals.error) setError(visuals.error.message);
      else setConfig(visuals.data?.config || {});
      if (cats.error) setError((v) => v || cats.error.message);
      else setCategories(cats.data || []);
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const slides = Array.isArray(config.hero_slides) ? config.hero_slides : [];

  const extraSections = Array.isArray(config.home_sections) ? config.home_sections : [];
  const drawers = Array.isArray(config.home_drawers) ? config.home_drawers : [];
  const blankDoor = () => ({ id: `door_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, title: 'Nouvelle porte', text: '', category: categories[0]?.name || '', image: '', active: true });
  const blankDrawer = () => ({ id: `drawer_${Date.now()}_${Math.random().toString(36).slice(2,6)}`, title: 'Explorer nos collections', text: 'Choisis une porte pour découvrir nos produits.', cover: '', active: true, doors: [blankDoor(), blankDoor()] });
  const blankSection = (type='video') => ({
    id: `home_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
    type, active: true, title: type === 'video' ? 'La boutique en mouvement' : type === 'products' ? 'Notre sélection du moment' : 'Découvrir notre univers',
    text: '', mediaUrl: '', category: categories[0]?.name || '', pageTitle: 'Bienvenue dans notre sélection',
    pageText: '', pageMediaUrl: '', pageMediaType: 'image',
    buttonLabel: 'Découvrir la collection', buttonTarget: 'catalogue',
  });
  function patchDrawer(index, patch) {
    setConfig((current) => { const next=[...(current.home_drawers||[])]; next[index]={...next[index],...patch}; return {...current,home_drawers:next}; });
  }
  function patchDoor(drawerIndex, doorIndex, patch) {
    setConfig((current) => { const next=[...(current.home_drawers||[])]; const doors=[...(next[drawerIndex]?.doors||[])]; doors[doorIndex]={...doors[doorIndex],...patch}; next[drawerIndex]={...next[drawerIndex],doors}; return {...current,home_drawers:next}; });
  }
  function moveDrawer(index, delta) {
    setConfig((current) => { const next=[...(current.home_drawers||[])]; const target=index+delta; if(target<0||target>=next.length)return current; [next[index],next[target]]=[next[target],next[index]]; return {...current,home_drawers:next}; });
  }
  async function uploadDrawerImage(drawerIndex, doorIndex, file) {
    if(!file)return;
    if(!file.type.startsWith('image/'))return setError('Choisis une image.');
    if(file.size>5*1024*1024)return setError('Image trop lourde (5 Mo maximum).');
    const key=`drawer_${drawerIndex}_${doorIndex===null?'cover':doorIndex}`;
    setBusy(key);setError('');setNotice('');
    try{
      const url=await upload(file,'storefront');
      setConfig(current=>{
        const next=[...(current.home_drawers||[])];
        if(doorIndex===null)next[drawerIndex]={...next[drawerIndex],cover:url};
        else{const doors=[...(next[drawerIndex]?.doors||[])];doors[doorIndex]={...doors[doorIndex],image:url};next[drawerIndex]={...next[drawerIndex],doors};}
        return {...current,home_drawers:next};
      });
      setNotice('Image du tiroir importée. Enregistre pour publier.');
    }catch(e){setError(e.message||'Import impossible.');}
    finally{setBusy('');}
  }
  async function uploadSectionMedia(index, field, file) {
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const wantsVideo = (config.home_sections?.[index]?.type || 'video') === 'video';
    if (wantsVideo && !isVideo) return setError('Choisis un fichier vidéo.');
    if (!wantsVideo && !file.type.startsWith('image/')) return setError('Choisis une image.');
    const limit = isVideo ? 35 : 5;
    if (file.size > limit * 1024 * 1024) return setError(`Fichier trop lourd (${limit} Mo maximum).`);
    const key = `section_${index}_${field}`;
    setBusy(key); setError(''); setNotice('');
    try {
      const ext = (file.name.split('.').pop() || (isVideo ? 'mp4' : 'jpg')).toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = `storefront/${isVideo ? 'videos' : 'sections'}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await sb.storage.from('media').upload(path, file, {
        contentType: file.type, cacheControl: '31536000', upsert: false,
      });
      if (uploadError) throw uploadError;
      const url = sb.storage.from('media').getPublicUrl(path).data.publicUrl;
      setConfig((current) => {
        const next = [...(current.home_sections || [])];
        next[index] = { ...next[index], [field]: url };
        return { ...current, home_sections: next };
      });
      setNotice('Média importé. Enregistre les changements pour le publier.');
    } catch (e) { setError(e.message || 'Import impossible.'); }
    finally { setBusy(''); }
  }
  function patchSection(index, patch) {
    setConfig((current) => {
      const next = [...(current.home_sections || [])];
      next[index] = { ...next[index], ...patch };
      return { ...current, home_sections: next };
    });
  }
  function moveSection(index, delta) {
    setConfig((current) => {
      const next = [...(current.home_sections || [])];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...current, home_sections: next };
    });
  }

  const slots = useMemo(() => [
    ...CORE,
    ...categories.map((category) => ({
      key: `category_${slug(category.name)}`,
      title: `Collection — ${category.name}`,
      hint: 'Photo affichée sur la carte de cette catégorie.',
    })),
  ], [categories]);

  async function handleUpload(key, file) {
    if (!file) return;
    setBusy(key); setError(''); setNotice('');
    try {
      const url = await upload(file, 'storefront');
      setConfig((current) => ({ ...current, [key]: url }));
      setNotice('Image importée. Pense à enregistrer les changements.');
    } catch (e) {
      setError(e.message || 'Impossible d’importer cette image.');
    } finally { setBusy(''); }
  }

  async function handleSlideUpload(index, file) {
    if (!file) return;
    const key = `hero_slide_${index}`;
    setBusy(key); setError(''); setNotice('');
    try {
      const url = await upload(file, 'storefront');
      setConfig((current) => {
        const next = [...(Array.isArray(current.hero_slides) ? current.hero_slides : [])];
        next[index] = { ...next[index], image: url };
        return { ...current, hero_slides: next };
      });
      setNotice('Image importée. Enregistre pour publier le carrousel.');
    } catch (e) { setError(e.message || 'Impossible d’importer cette image.'); }
    finally { setBusy(''); }
  }

  function patchSlide(index, patch) {
    setConfig((current) => {
      const next = [...(Array.isArray(current.hero_slides) ? current.hero_slides : [])];
      next[index] = { ...next[index], ...patch };
      return { ...current, hero_slides: next };
    });
  }
  function moveSlide(index, delta) {
    setConfig((current) => {
      const next = [...(Array.isArray(current.hero_slides) ? current.hero_slides : [])];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...current, hero_slides: next };
    });
  }
  async function save() {
    setSaving(true); setError(''); setNotice('');
    const { error: saveError } = await sb.from('storefront_visuals').upsert({
      id: 'home', config, updated_at: new Date().toISOString(),
    }, { onConflict: 'id' });
    if (saveError) setError(saveError.message);
    else setNotice('Visuels enregistrés. La boutique les affichera au prochain chargement.');
    setSaving(false);
  }

  if (loading) return <p className="empty">Chargement des visuels…</p>;
  return (
    <section className="storefront-visual-manager">
      <div className="media-heading"><div>
        <span className="media-kicker">PERSONNALISATION DE LA BOUTIQUE</span>
        <h1>Visuels de la boutique</h1>
        <p className="muted">Importe tes images et compose la page d’accueil sans modifier le code.</p>
      </div></div>
      {notice && <p className="msg msg--ok" role="status">{notice}</p>}
      {error && <p className="msg msg--err" role="alert">{error}</p>}

      <div className="float-card" style={{ padding: 16, marginBottom: 18 }}>
        <strong>Carrousel de la bannière</strong>
        <p className="muted">Ajoute plusieurs visuels : ils défileront automatiquement. Chaque slide peut avoir son propre titre et son bouton. Glisse les slides avec les flèches pour choisir l’ordre.</p>
        <label style={{display:'grid',gap:6,maxWidth:220,marginTop:12}}>
          <span className="muted">Durée d’affichage (secondes)</span>
          <input type="number" min="3" max="12" value={config.hero_interval || 5}
            onChange={(e)=>setConfig(c=>({...c,hero_interval:Math.max(3,Math.min(12,Number(e.target.value)||5))}))}/>
        </label>
        <div className="media-grid" style={{marginTop:16}}>
          {slides.map((slide,index)=>(
            <article className="float-card media-card" key={slide.id || index}>
              <div className="media-preview" style={{aspectRatio:'16 / 9',background:'#f0eee9'}}>
                {slide.image ? <img src={slide.image} alt={slide.title || `Bannière ${index+1}`} /> : <div className="media-empty"><strong>Visuel #{index+1}</strong><small className="muted">Aucune image</small></div>}
              </div>
              <div className="media-card-body" style={{display:'grid',gap:8}}>
                <strong>Bannière {index+1}</strong>
                <label className="btn btn--ghost sm" style={{display:'inline-flex',justifyContent:'center'}}>
                  {busy===`hero_slide_${index}`?'Importation…':slide.image?'Remplacer l’image':'Importer une image'}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden disabled={!!busy} onChange={e=>{handleSlideUpload(index,e.target.files?.[0]);e.target.value='';}}/>
                </label>
                <input aria-label="Petit titre" placeholder="Petit titre (facultatif)" value={slide.kicker||''} onChange={e=>patchSlide(index,{kicker:e.target.value})}/>
                <input aria-label="Titre de la bannière" placeholder="Titre principal" value={slide.title||''} onChange={e=>patchSlide(index,{title:e.target.value})}/>
                <textarea aria-label="Description de la bannière" placeholder="Description (facultative)" rows={2} value={slide.subtitle||''} onChange={e=>patchSlide(index,{subtitle:e.target.value})}/>
                <input aria-label="Texte du bouton" placeholder="Texte du bouton" value={slide.buttonLabel||''} onChange={e=>patchSlide(index,{buttonLabel:e.target.value})}/>
                <select aria-label="Destination du bouton" value={slide.buttonTarget||'catalogue'} onChange={e=>patchSlide(index,{buttonTarget:e.target.value})}>
                  <option value="catalogue">Catalogue</option><option value="new">Nouveautés</option><option value="deals">Bons plans</option><option value="finder">Guide des pointures</option>
                </select>
                <div style={{display:'flex',gap:8,justifyContent:'space-between'}}>
                  <div style={{display:'flex',gap:6}}>
                    <button className="btn btn--ghost sm" type="button" disabled={index===0} onClick={()=>moveSlide(index,-1)}>↑</button>
                    <button className="btn btn--ghost sm" type="button" disabled={index===slides.length-1} onClick={()=>moveSlide(index,1)}>↓</button>
                  </div>
                  <button className="link-danger" type="button" onClick={()=>setConfig(c=>({...c,hero_slides:(c.hero_slides||[]).filter((_,i)=>i!==index)}))}>Supprimer</button>
                </div>
              </div>
            </article>
          ))}
        </div>
        <button className="btn btn--ghost" type="button" style={{marginTop:12}} onClick={()=>setConfig(c=>({...c,hero_slides:[...(c.hero_slides||[]),blankSlide()]}))}>+ Ajouter une bannière</button>
      </div>

      <div className="float-card" style={{ padding: 16, marginBottom: 20 }}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <div><strong>Sections vidéo et pages immersives</strong><p className="muted">Ajoute des vidéos directement sur l’accueil ou crée des sections qui ouvrent une vraie page de présentation dans la boutique.</p></div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <button className="btn btn--ghost" type="button" onClick={()=>setConfig(c=>({...c,home_sections:[...(c.home_sections||[]),blankSection('video')]}))}>+ Section vidéo</button>
            <button className="btn btn--ghost" type="button" onClick={()=>setConfig(c=>({...c,home_sections:[...(c.home_sections||[]),blankSection('products')]}))}>+ Section produits</button>
            <button className="btn" type="button" onClick={()=>setConfig(c=>({...c,home_sections:[...(c.home_sections||[]),blankSection('page')]}))}>+ Section avec prépage</button>
          </div>
        </div>
        <div style={{display:'grid',gap:14,marginTop:16}}>
          {extraSections.map((section,index)=>(
            <article className="float-card" key={section.id || index} style={{padding:14,border:'1px solid var(--line,#e7e2da)'}}>
              <div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',flexWrap:'wrap'}}>
                <strong>{section.type==='video'?'Section vidéo':'Section qui ouvre une prépage'} · {index+1}</strong>
                <div style={{display:'flex',gap:6,alignItems:'center'}}>
                  <button type="button" className="btn btn--ghost sm" disabled={index===0} onClick={()=>moveSection(index,-1)}>↑</button>
                  <button type="button" className="btn btn--ghost sm" disabled={index===extraSections.length-1} onClick={()=>moveSection(index,1)}>↓</button>
                  <button type="button" className="btn btn--ghost sm" onClick={()=>patchSection(index,{active:section.active===false})}>{section.active===false?'Activer':'Désactiver'}</button>
                  <button type="button" className="link-danger" onClick={()=>setConfig(c=>({...c,home_sections:(c.home_sections||[]).filter((_,i)=>i!==index)}))}>Supprimer</button>
                </div>
              </div>
              <div className="two" style={{marginTop:12}}>
                <label>Type de section
                  <select value={section.type||'video'} onChange={e=>patchSection(index,{type:e.target.value})}>
                    <option value="video">Vidéo sur l’accueil</option><option value="products">Grille de produits</option><option value="page">Carte qui ouvre une prépage</option>
                  </select>
                </label>
                <label>Titre sur l’accueil<input value={section.title||''} onChange={e=>patchSection(index,{title:e.target.value})} placeholder="Titre de la section"/></label>
              </div>
              <label style={{display:'block',marginTop:10}}>Texte sur l’accueil<textarea rows={2} value={section.text||''} onChange={e=>patchSection(index,{text:e.target.value})} placeholder="Petite phrase de présentation"/></label>
              {section.type==='products' ? (
                <label style={{display:'block',marginTop:10}}>Catégorie de produits
                  <select value={section.category||''} onChange={e=>patchSection(index,{category:e.target.value})}>
                    <option value="">Toutes les catégories</option>{categories.map(category=><option key={category.id} value={category.name}>{category.name}</option>)}
                  </select>
                </label>
              ) : section.type==='video' ? (
                <div style={{display:'grid',gap:8,marginTop:10}}>
                  {section.mediaUrl && <video src={section.mediaUrl} controls muted playsInline style={{width:'100%',maxHeight:300,background:'#111',borderRadius:12}}/>}
                  <label className="btn btn--ghost sm" style={{display:'inline-flex',justifyContent:'center'}}>
                    {busy===`section_${index}_mediaUrl`?'Importation…':section.mediaUrl?'Remplacer la vidéo':'Importer une vidéo'}
                    <input hidden type="file" accept="video/mp4,video/webm,video/quicktime" disabled={!!busy} onChange={e=>{uploadSectionMedia(index,'mediaUrl',e.target.files?.[0]);e.target.value='';}}/>
                  </label>
                  <small className="muted">MP4, WebM ou MOV · 35 Mo maximum. La vidéo sera muette et en boucle sur l’accueil, avec contrôles disponibles.</small>
                </div>
              ) : (
                <div style={{display:'grid',gap:8,marginTop:10}}>
                  {section.mediaUrl && <img src={section.mediaUrl} alt="" style={{width:'100%',maxHeight:220,objectFit:'cover',borderRadius:12}}/>}
                  <label className="btn btn--ghost sm" style={{display:'inline-flex',justifyContent:'center'}}>
                    {busy===`section_${index}_mediaUrl`?'Importation…':section.mediaUrl?'Remplacer la photo':'Importer la photo de couverture'}
                    <input hidden type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={!!busy} onChange={e=>{uploadSectionMedia(index,'mediaUrl',e.target.files?.[0]);e.target.value='';}}/>
                  </label>
                  <div className="two">
                    <label>Titre de la prépage<input value={section.pageTitle||''} onChange={e=>patchSection(index,{pageTitle:e.target.value})}/></label>
                    <label>Texte du bouton<input value={section.buttonLabel||''} onChange={e=>patchSection(index,{buttonLabel:e.target.value})}/></label>
                  </div>
                  <label>Contenu de la prépage<textarea rows={4} value={section.pageText||''} onChange={e=>patchSection(index,{pageText:e.target.value})} placeholder="Présente la collection, l’histoire, les produits ou la campagne…"/></label>
                  <label>Destination du bouton de la prépage
                    <select value={section.buttonTarget||'catalogue'} onChange={e=>patchSection(index,{buttonTarget:e.target.value})}>
                      <option value="catalogue">Catalogue</option><option value="new">Nouveautés</option><option value="deals">Bons plans</option><option value="finder">Trouver ma paire</option>
                    </select>
                  </label>
                </div>
              )}
            </article>
          ))}
          {!extraSections.length && <p className="muted">Aucune section personnalisée pour le moment. Ajoute une vidéo ou une prépage ci-dessus.</p>}
        </div>
      </div>


      <div className="float-card" style={{padding:16,marginBottom:20}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}>
          <div><strong>Tiroirs produits et portes de collections</strong><p className="muted">Chaque tiroir s’ouvre sur plusieurs portes. Une porte conduit directement à une catégorie du catalogue.</p></div>
          <button className="btn" type="button" onClick={()=>setConfig(c=>({...c,home_drawers:[...(c.home_drawers||[]),blankDrawer()]}))}>+ Créer un tiroir</button>
        </div>
        <div style={{display:'grid',gap:14,marginTop:16}}>
          {drawers.map((drawer,index)=>(
            <article className="float-card" key={drawer.id||index} style={{padding:14,border:'1px solid var(--line,#e7e2da)'}}>
              <div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',flexWrap:'wrap'}}>
                <strong>Tiroir {index+1} · {drawer.title||'Sans titre'}</strong>
                <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                  <button type="button" className="btn btn--ghost sm" disabled={index===0} onClick={()=>moveDrawer(index,-1)}>↑</button>
                  <button type="button" className="btn btn--ghost sm" disabled={index===drawers.length-1} onClick={()=>moveDrawer(index,1)}>↓</button>
                  <button type="button" className="btn btn--ghost sm" onClick={()=>patchDrawer(index,{active:drawer.active===false})}>{drawer.active===false?'Activer':'Désactiver'}</button>
                  <button type="button" className="link-danger" onClick={()=>setConfig(c=>({...c,home_drawers:(c.home_drawers||[]).filter((_,i)=>i!==index)}))}>Supprimer</button>
                </div>
              </div>
              <div className="two" style={{marginTop:12}}>
                <label>Nom du tiroir<input value={drawer.title||''} onChange={e=>patchDrawer(index,{title:e.target.value})} placeholder="Ex. Les collections Sweety"/></label>
                <label>Phrase d’accroche<input value={drawer.text||''} onChange={e=>patchDrawer(index,{text:e.target.value})} placeholder="Une phrase courte"/></label>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:12,marginTop:10,flexWrap:'wrap'}}>
                {drawer.cover&&<img src={drawer.cover} alt="" style={{width:76,height:76,objectFit:'cover',borderRadius:12}}/>}
                <label className="btn btn--ghost sm">{busy===`drawer_${index}_cover`?'Importation…':drawer.cover?'Changer la couverture':'Ajouter une couverture'}<input hidden type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={!!busy} onChange={e=>{uploadDrawerImage(index,null,e.target.files?.[0]);e.target.value='';}}/></label>
              </div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:16,gap:10}}>
                <b>Portes ({(drawer.doors||[]).length})</b>
                <button className="btn btn--ghost sm" type="button" onClick={()=>patchDrawer(index,{doors:[...(drawer.doors||[]),blankDoor()]})}>+ Ajouter une porte</button>
              </div>
              <div className="media-grid" style={{marginTop:10}}>
                {(drawer.doors||[]).map((door,doorIndex)=>(
                  <article className="float-card media-card" key={door.id||doorIndex}>
                    {door.image&&<div className="media-preview" style={{aspectRatio:'16 / 10'}}><img src={door.image} alt={door.title||''}/></div>}
                    <div className="media-card-body" style={{display:'grid',gap:8}}>
                      <strong>Porte {doorIndex+1}</strong>
                      <input value={door.title||''} placeholder="Nom de la porte" onChange={e=>patchDoor(index,doorIndex,{title:e.target.value})}/>
                      <input value={door.text||''} placeholder="Petite description" onChange={e=>patchDoor(index,doorIndex,{text:e.target.value})}/>
                      <select value={door.category||''} onChange={e=>patchDoor(index,doorIndex,{category:e.target.value})}>
                        <option value="">Tout le catalogue</option>{categories.map(category=><option key={category.id} value={category.name}>{category.name}</option>)}
                      </select>
                      <label className="btn btn--ghost sm">{busy===`drawer_${index}_${doorIndex}`?'Importation…':door.image?'Changer l’image':'Ajouter une image'}<input hidden type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={!!busy} onChange={e=>{uploadDrawerImage(index,doorIndex,e.target.files?.[0]);e.target.value='';}}/></label>
                      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8}}>
                        <button type="button" className="btn btn--ghost sm" onClick={()=>patchDoor(index,doorIndex,{active:door.active===false})}>{door.active===false?'Activer':'Masquer'}</button>
                        <button type="button" className="link-danger" onClick={()=>patchDrawer(index,{doors:(drawer.doors||[]).filter((_,i)=>i!==doorIndex)})}>Supprimer</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </article>
          ))}
          {!drawers.length&&<p className="muted">Aucun tiroir pour le moment. Crée ton premier tiroir et ajoute ses portes.</p>}
        </div>
      </div>

      <h2>Autres images de la boutique</h2>
      <div className="media-grid">
        {slots.map((slot) => (
          <article className="float-card media-card" key={slot.key}>
            <div className="media-preview" style={{ aspectRatio: '16 / 10', background: '#f0eee9' }}>
              {config[slot.key] ? <img src={config[slot.key]} alt={slot.title} loading="lazy" /> : <div className="media-empty"><strong>Visuel par défaut</strong><small className="muted">Aucune image personnalisée</small></div>}
            </div>
            <div className="media-card-body">
              <strong>{slot.title}</strong><small>{slot.hint}</small>
              <label className="btn btn--ghost sm" style={{ display: 'inline-flex', justifyContent: 'center', marginTop: 10 }}>
                {busy === slot.key ? 'Importation…' : config[slot.key] ? 'Remplacer la photo' : 'Ajouter une photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={!!busy} hidden onChange={(e) => { handleUpload(slot.key, e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              {config[slot.key] && <button className="link-danger" type="button" onClick={() => setConfig((current) => { const next = { ...current }; delete next[slot.key]; return next; })}>Revenir au visuel par défaut</button>}
            </div>
          </article>
        ))}
      </div>
      <div style={{ position: 'sticky', bottom: 12, display: 'flex', justifyContent: 'flex-end', padding: 12, background: 'rgba(255,255,255,.92)', borderRadius: 14, marginTop: 20, zIndex: 2 }}>
        <button className="btn" type="button" disabled={saving || !!busy} onClick={save}>{saving ? 'Enregistrement…' : 'Enregistrer les visuels'}</button>
      </div>
    </section>
  );
}
